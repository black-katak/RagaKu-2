"""Rencana mingguan: 7 hari mulai hari ini (hari 0).

Jadwal hari latihan dihitung di sini dari `days_per_week`, bukan oleh model, supaya
jumlahnya selalu sama dengan pilihan pengguna. Model hanya mengisi isinya.

Supaya tiap panggilan tetap di bawah batas waktu, latihan dan menu diminta
bersamaan dalam tiga panggilan: latihan seminggu, menu hari 0-3, dan menu hari 4-6.
"""
from __future__ import annotations

import asyncio
import datetime as dt
from typing import Any

from app.config import Settings
from app.schemas import (
    CalorieTargets,
    PlanRequest,
    WeekDay,
    WeeklyPlan,
    WeekMeals,
    WeekWorkouts,
)
from app.services import ai_plan

DEFAULT_DAYS_PER_WEEK = 3
DEFAULT_MINUTES = 30

# {cache_key: (tanggal, rencana)}
_WEEK_CACHE: dict[str, tuple[str, WeeklyPlan]] = {}


def training_days(per_week: int) -> list[int]:
    """Hari latihan tersebar rata dalam 7 hari, selalu mulai hari ini.

    1 -> [0], 2 -> [0, 4], 3 -> [0, 2, 5], 5 -> [0, 1, 3, 4, 6], 7 -> semua.
    """
    n = max(1, min(7, per_week))
    return sorted({int(i * 7 / n + 0.5) for i in range(n)})


def clear_cache() -> None:
    _WEEK_CACHE.clear()


def _key(request: PlanRequest, targets: CalorieTargets) -> str:
    return "week:" + ai_plan._request_key(request, targets)


def cached_week(request: PlanRequest, targets: CalorieTargets) -> WeeklyPlan | None:
    hit = _WEEK_CACHE.get(_key(request, targets))
    return hit[1] if hit and hit[0] == dt.date.today().isoformat() else None


_WORKOUT_SCHEMA = (
    '{\n'
    '  "summary": string (ringkasan program minggu ini, maks 300 char),\n'
    '  "days": [ { "day": int, "focus": string (maks 3 kata, mis. "Tubuh atas", "Kaki", "Kardio"),\n'
    '    "exercises": [ { "name": string, "type": "pemanasan"|"kekuatan"|"kardio"|"mobilitas"|"pendinginan",\n'
    '      "duration_min": int (1-60), "intensity": "ringan"|"sedang"|"tinggi",\n'
    '      "sets": int|null, "reps": int|null } ] } ]\n'
    '}'
)

_MEAL_SCHEMA = (
    '{\n'
    '  "days": [ { "day": int, "meals": [ { "slot": string (mis. "Sarapan"),\n'
    '    "items": [ { "name": string, "calories": int, "protein_g": int, "price_idr": int|null } ] } ] } ]\n'
    '}'
)


def _person(request: PlanRequest, targets: CalorieTargets) -> str:
    p = request.profile
    return (
        f"Tujuan: {ai_plan.goal_label(p)}.\n"
        f"Jenis kelamin: {p.gender.value}. Usia: {p.age}. Tinggi: {p.height_cm} cm. Berat: {p.weight_kg} kg.\n"
        f"Target kalori harian: {targets.target_calories} kkal. Target protein harian: {targets.protein_g} g.\n\n"
    )


def _data(request: PlanRequest) -> str:
    return ai_plan.user_data_block(
        request.profile,
        request.preferences,
        request.measurements,
        request.fitness_preferences,
        request.chat_note,
    )


def build_workout_prompt(request: PlanRequest, targets: CalorieTargets, days: list[int]) -> str:
    prefs = request.fitness_preferences
    minutes = (prefs.session_duration_min if prefs else None) or DEFAULT_MINUTES
    listed = ", ".join(str(d) for d in days)
    return (
        "Buat program latihan untuk 7 hari ke depan. Hari 0 adalah hari ini, hari 6 adalah hari terakhir.\n"
        f"Hari latihan: {listed} ({len(days)} hari). Hari lain adalah hari istirahat: JANGAN dimasukkan.\n"
        + _person(request, targets)
        + "PANDUAN:\n"
        f"1. Buat tepat satu entri untuk setiap hari latihan ({listed}), tidak lebih dan tidak kurang.\n"
        "2. Tiap hari 4-6 gerakan: mulai dengan pemanasan, akhiri dengan pendinginan.\n"
        f"3. Total durasi tiap hari sekitar {minutes} menit.\n"
        "4. Bagi fokus antar hari supaya otot sempat pulih, dan variasikan gerakannya.\n"
        "5. Untuk gerakan kekuatan isi sets dan reps (mis. 3 dan 12). Untuk pemanasan, kardio, "
        "mobilitas, dan pendinginan isi sets dan reps dengan null.\n"
        "6. PATUHI CEDERA & ALAT: jangan beri gerakan yang membebani area cedera; gunakan HANYA alat yang dimiliki.\n"
        "7. Sesuaikan dengan hasil scan badan, olahraga yang disukai, dan tujuan pengguna.\n\n"
        + _data(request)
        + f"\n\nBalas HANYA dengan JSON yang sesuai skema berikut:\n{_WORKOUT_SCHEMA}"
    )


def build_meal_prompt(request: PlanRequest, targets: CalorieTargets, days: list[int]) -> str:
    listed = ", ".join(str(d) for d in days)
    return (
        f"Buat menu makan untuk hari {listed} (hari 0 adalah hari ini).\n"
        + _person(request, targets)
        + "PANDUAN:\n"
        f"1. Buat tepat satu entri untuk setiap hari: {listed}.\n"
        "2. Tiap hari 3-4 slot makan (Sarapan, Makan siang, Makan malam, dan boleh Camilan), 1-2 item per slot.\n"
        f"3. Total kalori tiap hari mendekati {targets.target_calories} kkal dan protein mendekati {targets.protein_g} g. "
        "Porsi di panduan harga hanya contoh satu kali makan, jadi perbesar porsi atau tambah item sampai total hari mencapai target kalori.\n"
        "4. Variasikan menu antar hari. Pilih makanan Indonesia yang mudah didapat.\n"
        "5. Patuhi catatan pola makan, diet, dan alergi pengguna.\n\n"
        + ai_plan.price_guide()
        + _data(request)
        + f"\n\nBalas HANYA dengan JSON yang sesuai skema berikut:\n{_MEAL_SCHEMA}"
    )


def _workout_validator(days: list[int]):
    def validate(raw: dict[str, Any]) -> WeekWorkouts:
        result = WeekWorkouts.model_validate(raw)
        got = sorted(d.day for d in result.days)
        if got != days:
            raise ValueError(f"Hari latihan {got} tidak sama dengan {days}.")
        return result

    return validate


def _meal_validator(days: list[int], target_calories: int):
    def validate(raw: dict[str, Any]) -> WeekMeals:
        result = WeekMeals.model_validate(raw)
        got = sorted(d.day for d in result.days)
        if got != days:
            raise ValueError(f"Hari menu {got} tidak sama dengan {days}.")
        for d in result.days:
            total = sum(i.calories for slot in d.meals for i in slot.items)
            if abs(total - target_calories) > target_calories * 0.15:
                raise ValueError(f"Kalori hari {d.day}: {total}, target {target_calories} (±15%).")
        return result

    return validate


async def generate_week(
    settings: Settings, request: PlanRequest, targets: CalorieTargets
) -> tuple[WeeklyPlan, bool]:
    """Return (rencana, dari_cache). Raises ai_plan.AIPlanError bila gagal."""
    hit = cached_week(request, targets)
    if hit:
        return hit, True

    prefs = request.fitness_preferences
    days = training_days((prefs.days_per_week if prefs else None) or DEFAULT_DAYS_PER_WEEK)
    first, second = [0, 1, 2, 3], [4, 5, 6]

    workouts, meals_a, meals_b = await asyncio.gather(
        ai_plan.ask_json(settings, build_workout_prompt(request, targets, days), _workout_validator(days)),
        ai_plan.ask_json(settings, build_meal_prompt(request, targets, first), _meal_validator(first, targets.target_calories)),
        ai_plan.ask_json(
            settings, build_meal_prompt(request, targets, second), _meal_validator(second, targets.target_calories)
        ),
    )

    by_day = {w.day: w for w in workouts.days}
    meals = {m.day: m.meals for m in [*meals_a.days, *meals_b.days]}
    plan = WeeklyPlan(
        summary=workouts.summary,
        days=[
            WeekDay(
                day=i,
                rest=i not in by_day,
                focus=by_day[i].focus if i in by_day else "Istirahat",
                exercises=by_day[i].exercises if i in by_day else [],
                meals=meals[i],
            )
            for i in range(7)
        ],
    )
    _WEEK_CACHE[_key(request, targets)] = (dt.date.today().isoformat(), plan)
    return plan, False
