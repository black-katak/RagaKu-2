"""Panduan RagaKu (knowledge/panduan-latihan-ragaku.md) sebagai bahan rujukan Coach dan pembuat menu.

File dibaca sekali lalu disimpan di memori. Bila file tidak ada (mis. di Docker yang hanya
membawa folder backend), hasilnya kosong dan aplikasi tetap jalan.
"""
from __future__ import annotations

import logging
import os
import re
from dataclasses import dataclass
from pathlib import Path

logger = logging.getLogger(__name__)

_DEFAULT_PATH = Path(__file__).resolve().parents[3] / "knowledge" / "panduan-latihan-ragaku.md"

_HEADING = re.compile(r"^### \[([A-Z]+-\d+)\]\s*(.+?)\s*$")
_TAG_LINE = re.compile(r"^- (?:tag_\w+|sumber):")
_WORD = re.compile(r"[a-z0-9]+")

_STOPWORDS = frozenset(
    "yang dan di ke untuk aku mau dari dengan ini itu atau saya kamu dong ya apa bisa "
    "tolong buatkan buat jadi lebih agar pada adalah juga".split()
)

# Kata niat pengguna mendorong blok tertentu (awalan ID, atau ID lengkap).
_INTENTS: tuple[tuple[frozenset[str], tuple[str, ...]], ...] = (
    (
        frozenset("makan menu hemat murah kantong harga bosan irit".split()),
        ("HARGA-", "GIZI-", "MENU-", "CHAT-01", "CHAT-02"),
    ),
    (
        frozenset("program minggu bulan jadwal latihan".split()),
        ("PROG-", "POLA-", "LVL-07", "LVL-08", "CHAT-03", "CHAT-04"),
    ),
)

_TITLE_WEIGHT = 3
_INTENT_BOOST = 4


@dataclass(frozen=True)
class Block:
    id: str
    title: str
    text: str


_cache: list[Block] | None = None


def _path() -> Path:
    env = os.environ.get("KNOWLEDGE_FILE")
    return Path(env) if env else _DEFAULT_PATH


def _parse(raw: str) -> list[Block]:
    blocks: list[Block] = []
    current: tuple[str, str] | None = None
    lines: list[str] = []

    def close() -> None:
        if current:
            blocks.append(Block(current[0], current[1], "\n".join(lines).strip()))

    for line in raw.splitlines():
        match = _HEADING.match(line)
        if match:
            close()
            current, lines = (match.group(1), match.group(2)), []
        elif line.startswith(("# ", "## ")):
            # Judul bagian (## Sumber, dst.) mengakhiri blok terakhir.
            close()
            current, lines = None, []
        elif current and not _TAG_LINE.match(line):
            lines.append(line)
    close()
    return blocks


def load() -> list[Block]:
    global _cache
    if _cache is None:
        path = _path()
        try:
            _cache = _parse(path.read_text(encoding="utf-8"))
        except OSError:
            logger.warning("Panduan RagaKu tidak ditemukan di %s; Coach jalan tanpa panduan.", path)
            _cache = []
    return _cache


def reset() -> None:
    """Buang cache supaya file dibaca ulang (dipakai test)."""
    global _cache
    _cache = None


def get(ids: list[str]) -> list[Block]:
    by_id = {b.id: b for b in load()}
    return [by_id[i] for i in ids if i in by_id]


def _tokens(text: str) -> set[str]:
    return {w for w in _WORD.findall(text.lower()) if w not in _STOPWORDS}


def search(query: str, k: int = 6, max_chars: int = 6000) -> list[Block]:
    words = _tokens(query)
    if not words:
        return []
    boosted = [prefixes for trigger, prefixes in _INTENTS if words & trigger]

    scored: list[tuple[int, Block]] = []
    for block in load():
        score = _TITLE_WEIGHT * len(words & _tokens(block.title)) + len(words & _tokens(block.text))
        if score and any(block.id.startswith(p) for prefixes in boosted for p in prefixes):
            score += _INTENT_BOOST
        if score:
            scored.append((score, block))
    scored.sort(key=lambda pair: -pair[0])

    picked: list[Block] = []
    used = 0
    for _, block in scored:
        if len(picked) == k:
            break
        if used + len(block.text) > max_chars:
            continue
        picked.append(block)
        used += len(block.text)
    return picked


def as_context(blocks: list[Block]) -> str:
    return "\n\n".join(f"[{b.id}] {b.title}\n{b.text}" for b in blocks)
