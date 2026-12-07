"""Daily usage limits, so guests cannot use up the AI quota.

Counters live in memory: they reset at midnight server time and on restart. That
fits a single server process; several processes would need a shared store.
"""
from __future__ import annotations

import datetime as dt
import logging
import os
import time
from collections import Counter
from dataclasses import dataclass
from typing import Literal

from fastapi import Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)

Kind = Literal["plan", "chat", "photo"]

# (guest per device, guests per IP address, account)
_DEFAULTS: dict[str, tuple[int, int, int]] = {
    "plan": (1, 50, 20),
    "chat": (10, 300, 50),
    "photo": (10, 100, 20),
}
_LABELS = {"plan": "rencana baru", "chat": "pesan Coach", "photo": "pengukuran foto"}


@dataclass(frozen=True)
class Caller:
    uid: str | None
    device: str
    ip: str


_day = ""
_counts: Counter[str] = Counter()
_tokens: dict[str, tuple[str, float]] = {}


def reset() -> None:
    _counts.clear()


def _limit(kind: Kind, index: int) -> int:
    name = f"{('GUEST', 'GUEST_IP', 'ACCOUNT')[index]}_{kind.upper()}_LIMIT"
    return int(os.getenv(name) or _DEFAULTS[kind][index])


def _verify(token: str, project_id: str) -> tuple[str, float]:
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token

    claims = id_token.verify_firebase_token(
        token, google_requests.Request(), audience=project_id, clock_skew_in_seconds=10
    )
    if claims.get("iss") != f"https://securetoken.google.com/{project_id}" or not claims.get("sub"):
        raise ValueError("wrong issuer")
    return claims["sub"], float(claims["exp"])


async def get_caller(request: Request) -> Caller:
    """Identify the caller. A missing or invalid token simply means guest."""
    from app.config import get_settings

    ip = request.client.host if request.client else "unknown"
    device = request.headers.get("x-device-id", "")[:100] or f"ip:{ip}"
    scheme, _, token = request.headers.get("authorization", "").partition(" ")
    project_id = get_settings().firebase_project_id
    uid = None
    if scheme.lower() == "bearer" and token and project_id:
        known = _tokens.get(token)
        if known and known[1] > time.time():
            uid = known[0]
        else:
            try:
                verified = await run_in_threadpool(_verify, token, project_id)
                if len(_tokens) > 5000:
                    _tokens.clear()
                _tokens[token] = verified
                uid = verified[0]
            except Exception as exc:  # noqa: BLE001
                logger.warning("ID token rejected: %s", type(exc).__name__)
    return Caller(uid=uid, device=device, ip=ip)


def _keys(kind: Kind, caller: Caller) -> list[tuple[str, int]]:
    if caller.uid:
        return [(f"{kind}:uid:{caller.uid}", _limit(kind, 2))]
    return [
        (f"{kind}:device:{caller.device}", _limit(kind, 0)),
        (f"{kind}:ip:{caller.ip}", _limit(kind, 1)),
    ]


def take(kind: Kind, caller: Caller) -> JSONResponse | None:
    """Use one unit. Returns a 429 response when the limit is reached."""
    global _day
    today = dt.date.today().isoformat()
    if today != _day:
        _day = today
        _counts.clear()
    keys = _keys(kind, caller)
    if any(_counts[key] >= limit for key, limit in keys):
        label = _LABELS[kind]
        guest = caller.uid is None
        return JSONResponse(
            status_code=429,
            content={
                "error": "guest_limit" if guest else "daily_limit",
                "detail": (
                    f"Jatah {label} tanpa akun untuk hari ini sudah habis. "
                    "Daftar untuk menambah jatah, atau coba lagi besok."
                    if guest
                    else f"Jatah {label} untuk hari ini sudah habis. Coba lagi besok."
                ),
            },
        )
    for key, _ in keys:
        _counts[key] += 1
    return None


def refund(kind: Kind, caller: Caller) -> None:
    """Give the unit back: failed calls do not count."""
    for key, _ in _keys(kind, caller):
        if _counts[key] > 0:
            _counts[key] -= 1
