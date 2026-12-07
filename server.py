"""Приём минутных отчётов меток и раздача локальной карты.

Живых ESP32 ещё нет. Карта и симуляция на этой же странице шлют такие же
отчёты, какие потом будет слать плата: комната, ID метки, RSSI.
Для каждого ID остаётся комната, где сигнал сильнее.

Проверка на двух комнатах: C101 и C102. Порт 8766 не используется.

Одна плата:
  POST /api/report
  {"room": "C101", "minute": 3, "tags": [{"id": "A-001", "rssi": -64}]}

Обе комнаты одним пакетом (так пишет симуляция):
  POST /api/reports
  {"minute": 3, "reports": [ {room, minute, tags}, ... ]}

Карта читает:
  GET /api/locations
"""

from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

HOST = "127.0.0.1"
PORT = 8765
ROOMS = ("C101", "C102")
ROOT = Path(__file__).resolve().parent
FILES = {
    "/": "index.html",
    "/index.html": "index.html",
    "/app.js": "app.js",
    "/styles.css": "styles.css",
}
TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
}
MAX_BODY = 262144

lock = threading.Lock()
state = {
    "session": 0,
    "seq": 0,
    "latest": {},
}


def fail(message):
    raise ValueError(message)


def as_room(value):
    if not isinstance(value, str) or value not in ROOMS:
        fail("нужна комната C101 или C102")
    return value


def as_minute(value):
    if isinstance(value, bool) or not isinstance(value, int) or value < 0 or value > 100000:
        fail("нужна минута отчёта")
    return value


def as_rssi(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        fail("нужен RSSI")
    if isinstance(value, float) and not value.is_integer():
        fail("нужен RSSI")
    number = int(value)
    if number < -120 or number > 0:
        fail("RSSI вне диапазона")
    return number


def as_tag_id(value):
    if not isinstance(value, str):
        fail("нужен ID метки")
    text = value.strip()
    if not text or len(text) > 64 or any(ord(ch) < 32 for ch in text):
        fail("нужен ID метки")
    return text


def parse_report(obj, minute=None):
    if not isinstance(obj, dict):
        fail("отчёт должен быть объектом")
    room = as_room(obj.get("room"))
    if "minute" in obj:
        minute = as_minute(obj.get("minute"))
    elif minute is None:
        fail("нужна минута отчёта")
    tags = obj.get("tags")
    if not isinstance(tags, list) or len(tags) > 400:
        fail("нужен список меток")
    heard = {}
    for tag in tags:
        if not isinstance(tag, dict):
            fail("метка должна быть объектом")
        tag_id = as_tag_id(tag.get("id"))
        rssi = as_rssi(tag.get("rssi"))
        if tag_id not in heard or rssi > heard[tag_id]:
            heard[tag_id] = rssi
    return room, minute, heard


def store_report(room, minute, heard):
    prev = state["latest"].get(room)
    if prev is not None and minute < prev["minute"]:
        return False
    state["latest"][room] = {"minute": minute, "tags": heard}
    return True


def resolve():
    latest = state["latest"]
    if not latest:
        return None, []
    minute = max(item["minute"] for item in latest.values())
    heard = {}
    for room, pack in latest.items():
        if pack["minute"] != minute:
            continue
        for tag_id, rssi in pack["tags"].items():
            heard.setdefault(tag_id, []).append({"room": room, "rssi": rssi})
    people = []
    for tag_id in sorted(heard):
        readings = sorted(
            heard[tag_id],
            key=lambda item: (-item["rssi"], ROOMS.index(item["room"])),
        )
        best = readings[0]
        people.append({
            "id": tag_id,
            "room": best["room"],
            "rssi": best["rssi"],
            "heard": readings,
        })
    return minute, people


def snapshot():
    minute, people = resolve()
    return {
        "session": state["session"],
        "seq": state["seq"],
        "minute": minute,
        "rooms": list(ROOMS),
        "people": people,
    }


def accept_reports(reports):
    changed = False
    for room, minute, heard in reports:
        changed = store_report(room, minute, heard) or changed
    if changed:
        state["seq"] += 1
    return snapshot()


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        return

    def do_GET(self):
        try:
            path = urlparse(self.path).path
            if path == "/api/locations":
                with lock:
                    payload = snapshot()
                self.respond(200, payload)
                return
            name = FILES.get(path)
            if name is None:
                self.respond(404, {"error": "нет такого адреса"})
                return
            self.respond_file(ROOT / name)
        except Exception:
            self.respond(500, {"error": "сбой сервера"})

    def do_POST(self):
        try:
            path = urlparse(self.path).path
            if path == "/api/reset":
                with lock:
                    state["session"] += 1
                    state["seq"] = 0
                    state["latest"] = {}
                    payload = snapshot()
                print(f"session {payload['session']} reset", flush=True)
                self.respond(200, payload)
                return
            body = self.read_json()
            if path == "/api/report":
                reports = [parse_report(body)]
            elif path == "/api/reports":
                if not isinstance(body, dict):
                    fail("нужен пакет отчётов")
                minute = as_minute(body.get("minute")) if "minute" in body else None
                raw = body.get("reports")
                if not isinstance(raw, list) or not raw or len(raw) > 8:
                    fail("нужен список отчётов")
                reports = [parse_report(item, minute) for item in raw]
                minutes = {item[1] for item in reports}
                if len(minutes) != 1:
                    fail("отчёты пакета должны быть одной минуты")
            else:
                self.respond(404, {"error": "нет такого адреса"})
                return
            with lock:
                payload = accept_reports(reports)
            parts = []
            for room, minute, heard in reports:
                parts.append(f"{room} {len(heard)}")
            print(
                f"minute {reports[0][1]}: {', '.join(parts)} -> {len(payload['people'])}",
                flush=True,
            )
            self.respond(200, payload)
        except ValueError as exc:
            self.respond(400, {"error": str(exc)})
        except json.JSONDecodeError:
            self.respond(400, {"error": "нужен JSON"})
        except Exception:
            self.respond(500, {"error": "сбой сервера"})

    def read_json(self):
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length < 0 or length > MAX_BODY:
            fail("слишком большой отчёт")
        raw = self.rfile.read(length) if length else b""
        if not raw:
            fail("пустое тело")
        return json.loads(raw.decode("utf-8"))

    def respond(self, code, payload):
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def respond_file(self, path):
        data = path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", TYPES[path.suffix])
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)


def main():
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"http://{HOST}:{PORT}/  rooms {' '.join(ROOMS)}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
