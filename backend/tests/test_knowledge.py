"""Tests for the RagaKu guide loader. Run with: python tests/test_knowledge.py (from backend/)."""
from __future__ import annotations

import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services import knowledge  # noqa: E402


def _ids(blocks) -> set[str]:
    return {b.id for b in blocks}


def test_guide_parses_key_blocks():
    knowledge.reset()
    assert {"HARGA-02", "MENU-04", "PROG-02"} <= _ids(knowledge.get(["HARGA-02", "MENU-04", "PROG-02"]))
    block = knowledge.get(["MENU-04"])[0]
    assert "tag_usia" not in block.text and "sumber:" not in block.text
    assert knowledge.as_context([block]).startswith("[MENU-04] ")


def test_search_finds_menu_and_price_blocks():
    found = _ids(knowledge.search("mau ganti menu yang lebih hemat"))
    assert any(i.startswith(("MENU-", "HARGA-")) for i in found)


def test_search_finds_program_block():
    assert "PROG-02" in _ids(knowledge.search("buatkan program 1 bulan"))


def test_search_respects_char_budget():
    blocks = knowledge.search("menu hemat harga program latihan", max_chars=3000)
    assert sum(len(b.text) for b in blocks) <= 3000


def test_missing_file_gives_empty_list():
    old = os.environ.get("KNOWLEDGE_FILE")
    os.environ["KNOWLEDGE_FILE"] = os.path.join(tempfile.gettempdir(), "tidak-ada-panduan.md")
    knowledge.reset()
    try:
        assert knowledge.load() == []
        assert knowledge.search("menu hemat") == []
        assert knowledge.get(["MENU-04"]) == []
    finally:
        if old is None:
            os.environ.pop("KNOWLEDGE_FILE")
        else:
            os.environ["KNOWLEDGE_FILE"] = old
        knowledge.reset()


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
