"""AI Chat service with OpenRouter (nvidia/nemotron-3-super-120b-a12b) and Gemini fallback.

Generates conversational replies and extracts a concise 'note' summarizing
user preferences/injuries/dietary constraints to be used as parameters when generating plans.
Also persists chat history in a simple JSON file.
"""
from __future__ import annotations

import datetime as dt
import json
import logging
from pathlib import Path
import re
from typing import Any

import httpx

from app.config import Settings
from app.schemas import (
    ChatMessageWire,
    ChatRequest,
    ChatResponse,
    FitnessPreferences,
    MeasurementInput,
    Profile,
)

logger = logging.getLogger(__name__)

# Simple JSON storage file for chat history
_DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
_CHAT_HISTORY_FILE = _DATA_DIR / "chat_history.json"


def _ensure_data_dir() -> None:
    _DATA_DIR.mkdir(parents=True, exist_ok=True)


def load_chat_history() -> list[dict[str, Any]]:
    """Load chat history from the simple JSON file."""
    _ensure_data_dir()
    if not _CHAT_HISTORY_FILE.exists():
        return []
    try:
        with open(_CHAT_HISTORY_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception as exc:
        logger.warning("Gagal membaca riwayat chat JSON: %s", exc)
        return []


def save_chat_turn(
    user_message: str,
    assistant_reply: str,
    note: str | None = None,
) -> None:
    """Append a chat turn into the simple JSON file."""
    _ensure_data_dir()
    history = load_chat_history()
    entry = {
        "timestamp": dt.datetime.now().isoformat(),
        "user_message": user_message,
        "assistant_reply": assistant_reply,
        "note": note,
    }
    history.append(entry)
    try:
        with open(_CHAT_HISTORY_FILE, "w", encoding="utf-8") as f:
            json.dump(history, f, ensure_ascii=False, indent=2)
    except Exception as exc:
        logger.warning("Gagal menyimpan riwayat chat ke JSON: %s", exc)


def clear_chat_history() -> None:
    """Clear the simple JSON chat history."""
    _ensure_data_dir()
    try:
        with open(_CHAT_HISTORY_FILE, "w", encoding="utf-8") as f:
            json.dump([], f, indent=2)
    except Exception as exc:
        logger.warning("Gagal mengosongkan riwayat chat JSON: %s", exc)


_CHAT_SYSTEM_PROMPT = (
    "Anda adalah asisten AI kebugaran dan nutrisi RagaKu (didukung OpenRouter Nemotron). "
    "Tugas Anda:\n"
    "1. Berikan jawaban yang ramah, ringkas, solutif, dan mendukung dalam Bahasa Indonesia seputar kebugaran, rencana olahraga, dan menu makanan sehat.\n"
    "2. CATATAN PARAMETER RENCANA (NOTE):\n"
    "   - Analisis pesan pengguna untuk menemukan preferensi, batasan fisik, cedera, pantangan makanan, durasi, atau fokus khusus (misal: sakit lutut/bahu, alergi seafood, tidak makan pedas, fokus perut/core, puasa intermittent, waktu terbatas 20 menit, dll).\n"
    "   - Rangkum informasi tersebut menjadi parameter ringkas ('note') yang akan digunakan oleh AI saat membuat workout plan dan meal plan nanti.\n"
    "   - Jika pengguna menyebut preferensi baru, gabungkan dengan catatan sebelumnya agar informasi penting tidak hilang.\n"
    "   - Jika obrolan biasa/sapaan tanpa parameter baru, pertahankan catatan yang sudah ada.\n"
    "3. Format balasan WAJIB selalu JSON murni tanpa markdown/teks lain:\n"
    "{\n"
    '  "reply": string (tanggapan percakapan hangat dan jelas untuk pengguna),\n'
    '  "note": string (catatan parameter rencana yang akan dipakai saat generate plan, atau null jika belum ada parameter)\n'
    "}"
)


def _extract_json(content: str) -> dict[str, Any]:
    content = content.strip()
    fence = re.match(r"^```(?:json)?\s*(.*?)\s*```$", content, re.DOTALL)
    if fence:
        content = fence.group(1).strip()
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        pass
    start = content.find("{")
    end = content.rfind("}")
    if start != -1 and end != -1 and end > start:
        return json.loads(content[start : end + 1])
    # Fallback if model didn't return valid JSON
    return {"reply": content, "note": None}


def _build_context_summary(
    profile: Profile | None,
    measurements: MeasurementInput | None,
    fitness_preferences: FitnessPreferences | None,
    current_note: str | None,
) -> str:
    parts: list[str] = []
    if profile:
        parts.append(
            f"Profil Pengguna: Usia {profile.age} thn, {profile.gender.value}, "
            f"Tinggi {profile.height_cm} cm, Berat {profile.weight_kg} kg, "
            f"Aktivitas: {profile.activity_level.value}, Tujuan: {profile.goal.value}"
        )
        if profile.diet_notes:
            parts.append(f"Catatan diet saat ini: {profile.diet_notes}")
    if measurements and measurements.waist_cm:
        src = "Scan Gemini" if measurements.source == "photo" else "Manual"
        parts.append(
            f"Ukuran Tubuh [{src}]: Pinggang {measurements.waist_cm} cm"
            + (f", Pinggul {measurements.hip_cm} cm" if measurements.hip_cm else "")
            + (f", Body Fat {measurements.body_fat_percent}%" if measurements.body_fat_percent else "")
        )
    if fitness_preferences:
        if fitness_preferences.injuries:
            parts.append(f"Cedera/Kondisi: {', '.join(fitness_preferences.injuries)}")
        if fitness_preferences.equipment:
            parts.append(f"Peralatan: {', '.join(fitness_preferences.equipment)}")
        if fitness_preferences.session_duration_min:
            parts.append(f"Durasi latihan: {fitness_preferences.session_duration_min} menit")
    if current_note:
        parts.append(f"Catatan parameter sebelumnya: {current_note}")

    return "\n".join(parts) if parts else "Belum ada data profil khusus."


async def _call_openrouter_chat(
    settings: Settings,
    messages: list[dict[str, str]],
) -> str:
    headers = {
        "Authorization": f"Bearer {settings.openrouter_api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": settings.openrouter_referer,
        "X-Title": settings.openrouter_title,
    }
    # Prefer nemotron-3-super-120b-a12b or settings.openrouter_model
    model = settings.openrouter_model or "nvidia/nemotron-3-super-120b-a12b"
    body = {
        "model": model,
        "messages": messages,
        "temperature": 0.5,
        "response_format": {"type": "json_object"},
    }
    url = f"{settings.openrouter_base_url}/chat/completions"
    async with httpx.AsyncClient(timeout=settings.openrouter_timeout_seconds) as client:
        resp = await client.post(url, headers=headers, json=body)

    if resp.status_code >= 400:
        raise RuntimeError(f"OpenRouter error HTTP {resp.status_code}: {resp.text}")

    data = resp.json()
    return data["choices"][0]["message"]["content"]


async def _call_gemini_chat(
    settings: Settings,
    messages: list[dict[str, str]],
) -> str:
    from google import genai
    from google.genai import types

    if not settings.gemini_api_key:
        raise RuntimeError("Kunci API Gemini belum dikonfigurasi.")

    client = genai.Client(api_key=settings.gemini_api_key)
    # Combine messages into conversation prompt
    conv = "\n".join(f"{m['role'].upper()}: {m['content']}" for m in messages if m["role"] != "system")
    response = await client.aio.models.generate_content(
        model=settings.gemini_model,
        contents=conv,
        config=types.GenerateContentConfig(
            system_instruction=_CHAT_SYSTEM_PROMPT,
            response_mime_type="application/json",
            temperature=0.4,
        ),
    )
    if not response.text:
        raise RuntimeError("Gemini tidak mengembalikan teks.")
    return response.text


async def chat(
    settings: Settings,
    request: ChatRequest,
) -> ChatResponse:
    """Generate conversational reply and extract parameter note for plans."""
    context_str = _build_context_summary(
        request.profile,
        request.measurements,
        request.fitness_preferences,
        request.current_note,
    )

    system_content = f"{_CHAT_SYSTEM_PROMPT}\n\n[KONTEKS DATA PENGGUNA SAAT INI]:\n{context_str}"

    messages: list[dict[str, str]] = [{"role": "system", "content": system_content}]

    # Include recent history (up to last 10 turns)
    for h in request.history[-10:]:
        role = "assistant" if h.role == "assistant" else "user"
        messages.append({"role": role, "content": h.content})

    messages.append({"role": "user", "content": request.message})

    raw_content = ""
    # 1. Try OpenRouter
    if settings.openrouter_configured:
        try:
            raw_content = await _call_openrouter_chat(settings, messages)
        except Exception as exc:
            logger.warning("OpenRouter chat gagal (%s), mencoba Gemini...", exc)

    # 2. Fallback to Gemini if OpenRouter didn't produce content
    if not raw_content and settings.gemini_api_key:
        try:
            raw_content = await _call_gemini_chat(settings, messages)
        except Exception as exc:
            logger.error("Gemini chat juga gagal: %s", exc)

    if not raw_content:
        # Fallback response
        reply = (
            "Terima kasih atas pesannya! Saya sudah mencatat preferensi latihan dan makan Anda. "
            "Gunakan tombol 'Susun latihan' atau 'Susun menu makan' saat Anda siap membuat rencana."
        )
        note = request.current_note or request.message
        save_chat_turn(request.message, reply, note)
        return ChatResponse(reply=reply, note=note)

    parsed = _extract_json(raw_content)
    reply = parsed.get("reply") or raw_content
    note = parsed.get("note") or request.current_note

    # Save to simple JSON chat history
    save_chat_turn(request.message, reply, note)

    return ChatResponse(reply=reply, note=note)
