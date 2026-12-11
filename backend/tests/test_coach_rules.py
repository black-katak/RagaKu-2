"""Tests for Coach menu rules and program checks. Run with: python tests/test_coach_rules.py (from backend/)."""
from __future__ import annotations

import asyncio
import json
import os
import sys
from types import SimpleNamespace

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.schemas import ChatRequest  # noqa: E402
from app.services import ai_chat, ai_week  # noqa: E402


def _plan(items: list[tuple[int, int, int | None]]) -> dict:
    """Satu slot makan; item = (kalori, protein, harga)."""
    return {
        "summary": "Ringan",
        "exercises": [{"name": "Jalan", "type": "kardio", "duration_min": 20, "intensity": "ringan"}],
        "meals": [
            {
                "slot": "Makan Siang",
                "items": [
                    {"name": f"Item {i}", "calories": c, "protein_g": p, "price_idr": price}
                    for i, (c, p, price) in enumerate(items)
                ],
            }
        ],
        "tips": [],
    }


OLD = _plan([(300, 20, 6000), (300, 10, 4000)])  # 600 kkal, 30 g, Rp10.000


def _accepts(message: str, new_items, old=OLD) -> bool:
    request = ChatRequest(message=message, current_plan=old)
    return ai_chat.check_proposal(request, _plan(new_items)) is not None


def test_saving_must_be_cheaper():
    assert _accepts("menunya yang hemat dong", [(300, 20, 5000), (300, 10, 3000)])
    assert not _accepts("menunya yang hemat dong", [(300, 20, 6000), (300, 10, 5000)])
    assert not _accepts("menunya yang hemat dong", [(300, 20, 6000), (300, 10, 4000)])


def test_variety_stays_within_80_to_120_percent():
    assert _accepts("bosan, ganti menu", [(300, 20, 5000), (300, 10, 5500)])
    assert not _accepts("bosan, ganti menu", [(300, 20, 4000), (300, 10, 3000)])
    assert not _accepts("bosan, ganti menu", [(300, 20, 8000), (300, 10, 5000)])


def test_protein_floor_and_no_ceiling():
    assert _accepts("ganti menu lain", [(300, 24, 6000), (300, 12, 4000)])
    assert not _accepts("ganti menu lain", [(300, 14, 6000), (300, 10, 4000)])
    assert _accepts("ganti menu lain", [(300, 28, 6000), (300, 14, 4000)])


def test_old_plan_without_prices_skips_price_check():
    old = _plan([(300, 20, None), (300, 10, None)])
    assert _accepts("yang hemat", [(300, 25, 9000), (300, 10, 9000)], old=old)


def test_price_rejection_has_specific_reply():
    import json

    request = ChatRequest(message="yang hemat", current_plan=OLD)
    raw = {"reply": "Ini usulanku", "plan": _plan([(300, 20, 9000), (300, 10, 9000)])}
    assert ai_chat.build_response(request, json.dumps(raw)).reply == ai_chat._PRICE_FAILED


BIG = _plan([(1000, 60, 13000), (1150, 59, 13255)])  # 2150 kkal, 119 g, Rp26.255


def test_context_states_menu_limits_in_numbers():
    context = ai_chat._build_context(ChatRequest(message="hemat", current_plan=BIG))
    assert (
        "Batas usulan menu: total kalori 1828 sampai 2472 kkal, protein minimal 102 g, "
        "harga di bawah Rp26.255 (bila minta hemat) atau Rp21.004 sampai Rp31.506 (bila bosan atau variasi)."
    ) in context


def test_context_omits_price_limit_when_an_item_has_no_price():
    old = _plan([(300, 20, None), (300, 10, 4000)])
    assert "harga" not in ai_chat._menu_limits(ai_chat.DailyPlan.model_validate(old))


def test_menu_exactly_at_the_stated_limits_is_accepted():
    assert _accepts("yang hemat", [(1828, 102, 26254)], old=BIG)
    assert _accepts("yang hemat", [(2472, 102, 26254)], old=BIG)
    assert _accepts("bosan, ganti menu", [(2000, 102, 21004)], old=BIG)
    assert _accepts("bosan, ganti menu", [(2000, 102, 31506)], old=BIG)
    assert not _accepts("yang hemat", [(1827, 102, 26254)], old=BIG)
    assert not _accepts("yang hemat", [(2473, 102, 26254)], old=BIG)
    assert not _accepts("yang hemat", [(2000, 101, 26254)], old=BIG)
    assert not _accepts("bosan, ganti menu", [(2000, 102, 21003)], old=BIG)
    assert not _accepts("bosan, ganti menu", [(2000, 102, 31507)], old=BIG)


class _FakeProvider:
    def __init__(self, *plans: dict):
        self.answers = [json.dumps({"reply": "Ini usulanku", "plan": p}) for p in plans]
        self.calls: list[list[dict]] = []

    async def __call__(self, settings, messages):
        self.calls.append(list(messages))
        return self.answers[len(self.calls) - 1]


def _chat_with(provider: _FakeProvider):
    settings = SimpleNamespace(openrouter_configured=True, gemini_api_key="")
    request = ChatRequest(message="Ganti menu yang lebih hemat", current_plan=BIG)
    original = ai_chat._call_openrouter_chat
    ai_chat._call_openrouter_chat = provider
    try:
        return asyncio.run(ai_chat.chat(settings, request))
    finally:
        ai_chat._call_openrouter_chat = original


def test_rejected_plan_is_retried_once_with_the_missed_numbers():
    provider = _FakeProvider(_plan([(1821, 93, 20000)]), _plan([(2000, 110, 20000)]))
    response = _chat_with(provider)
    assert response.proposed_plan is not None and len(provider.calls) == 2
    retry = provider.calls[1]
    assert retry[-2]["role"] == "assistant"
    assert "kalori 1821 (batas 1828 sampai 2472)" in retry[-1]["content"]
    assert "protein 93 g (minimal 102 g)" in retry[-1]["content"]


def test_second_bad_plan_gives_the_refusal_after_exactly_two_calls():
    provider = _FakeProvider(_plan([(1821, 93, 20000)]), _plan([(1500, 90, 20000)]))
    response = _chat_with(provider)
    assert response.proposed_plan is None and response.reply == ai_chat._PLAN_FAILED
    assert len(provider.calls) == 2


def test_valid_plan_or_no_plan_is_not_retried():
    provider = _FakeProvider(_plan([(2000, 110, 20000)]))
    assert _chat_with(provider).proposed_plan is not None and len(provider.calls) == 1
    provider = _FakeProvider(None)
    assert _chat_with(provider).proposed_plan is None and len(provider.calls) == 1


def _program(weeks: int, per_week: int = 3) -> dict:
    move = {"name": "Squat", "type": "kekuatan", "duration_min": 10, "intensity": "sedang", "sets": 3, "reps": 12}
    return {
        "summary": "Program",
        "weeks": [
            {"week": w, "focus": "Dasar", "days": [{"day": d, "focus": "Kaki", "exercises": [move]} for d in range(per_week)]}
            for w in range(1, weeks + 1)
        ],
    }


def test_four_week_program_is_accepted_and_days_normalised():
    request = ChatRequest(message="program 1 bulan", fitness_preferences={"days_per_week": 3})
    program = ai_chat.check_program(request, _program(4, per_week=5))
    assert program is not None and len(program.weeks) == 4
    assert all([d.day for d in w.days] == [0, 2, 5] for w in program.weeks)


def test_program_with_three_weeks_or_bad_numbering_is_rejected():
    request = ChatRequest(message="program")
    assert ai_chat.check_program(request, _program(3)) is None
    skipped = _program(4)
    skipped["weeks"][1]["week"] = 3
    assert ai_chat.check_program(request, skipped) is None


def test_program_is_refused_in_monitor_mode():
    import json

    request = ChatRequest(message="program 1 minggu", screening={"is_pregnant": True})
    assert ai_chat.check_program(request, _program(1)) is None
    reply = ai_chat.build_response(request, json.dumps({"reply": "Yuk tanya dokter.", "program": _program(1)}))
    assert reply.proposed_program is None


def test_invalid_program_gets_specific_reply():
    import json

    request = ChatRequest(message="program 1 bulan")
    reply = ai_chat.build_response(request, json.dumps({"reply": "Ini usulanku", "program": _program(2)}))
    assert reply.proposed_program is None and reply.reply == ai_chat._PROGRAM_FAILED


def test_long_day_focus_is_clipped_not_rejected():
    raw = _program(4)
    raw["weeks"][0]["days"][0]["focus"] = "Kaki " * 9  # 45 chars
    program = ai_chat.check_program(ChatRequest(message="program 1 bulan"), raw)
    assert program is not None and len(program.weeks[0].days[0].focus) <= 30


def test_invalid_move_is_dropped_but_others_stay():
    raw = _program(1)
    bad = {"name": "Angkat", "type": "kekuatan", "duration_min": 10, "intensity": "berat"}
    raw["weeks"][0]["days"][0]["exercises"].append(bad)
    program = ai_chat.check_program(ChatRequest(message="program 1 minggu"), raw)
    assert program is not None and len(program.weeks[0].days[0].exercises) == 1


def test_day_with_only_invalid_moves_is_dropped_and_empty_week_rejects():
    bad = {"name": "Angkat", "type": "kekuatan", "duration_min": 10, "intensity": "berat"}
    raw = _program(1)
    raw["weeks"][0]["days"][0]["exercises"] = [bad]
    program = ai_chat.check_program(ChatRequest(message="program 1 minggu"), raw)
    assert program is not None and len(program.weeks[0].days) == 2
    for day in raw["weeks"][0]["days"]:
        day["exercises"] = [bad]
    assert ai_chat.check_program(ChatRequest(message="program 1 minggu"), raw) is None


def _week_meals(kcal: int) -> dict:
    return {"days": [{"day": 0, "meals": [{"slot": "Makan", "items": [
        {"name": "Nasi ayam", "calories": kcal, "protein_g": 40}]}]}]}


def test_week_meal_calories_within_15_percent_accepted():
    ai_week._meal_validator([0], 2061)(_week_meals(1900))


def test_week_meal_calories_far_below_target_rejected():
    try:
        ai_week._meal_validator([0], 2061)(_week_meals(939))
    except ValueError:
        return
    raise AssertionError("menu 939 kkal seharusnya ditolak")


if __name__ == "__main__":
    failures = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            try:
                fn()
                print(f"PASS {name}")
            except Exception as exc:  # noqa: BLE001
                failures += 1
                print(f"FAIL {name}: {exc}")
    print(f"\n{'OK' if failures == 0 else 'FAILURES: ' + str(failures)}")
    sys.exit(1 if failures else 0)
