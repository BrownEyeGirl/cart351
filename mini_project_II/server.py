import json
import os
import shutil
from datetime import datetime, timezone
from ipaddress import ip_address
from pathlib import Path
from urllib.request import urlopen

import psutil
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
from flask_pymongo import PyMongo

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / ".env")

test_ip = os.getenv("TEST_VISITOR_IP", "").strip()
try:
    TEST_VISITOR_IP = ip_address(test_ip) if test_ip else None
except ValueError as exc:
    raise ValueError("TEST_VISITOR_IP must be a valid IPv4 or IPv6 address.") from exc

app = Flask(__name__)
app.config["MONGO_URI"] = (
    f"{os.environ['MONGODB_URI']}/{os.environ['DATABASE_NAME']}?retryWrites=true&w=majority"
)
mongo = PyMongo(app)


def visitor_ip():
    # Apply the test IP only to requests from the local machine.
    address = ip_address(request.remote_addr)
    if address.is_loopback and TEST_VISITOR_IP is not None:
        return str(TEST_VISITOR_IP)
    return str(address)


def update_visitor(ip, **updates):
    # MongoDB's unique _id groups visits by IP. Atomic increments preserve simultaneous events.
    mongo.db.sardines.update_one(
        {"_id": ip},
        {"$setOnInsert": {"first_visit": datetime.now(timezone.utc).isoformat()}, **updates},
        upsert=True,
    )


def read_visitor(ip):
    visitor = mongo.db.sardines.find_one({"_id": ip}) or {}
    # These are live measurements of the Flask host and are never stored.
    ram = psutil.virtual_memory()
    disk = shutil.disk_usage(ROOT)
    return {
        "clicks": visitor.get("clicks", 0),
        "tab_leaves": visitor.get("tab_leaves", 0),
        "first_visit": visitor.get("first_visit"),
        "city": visitor.get("city"),
        "region": visitor.get("region"),
        "org": visitor.get("org"),
        "ram_free_gb": round(ram.available / 1e9, 1),
        "ram_total_gb": round(ram.total / 1e9, 1),
        "disk_free_gb": round(disk.free / 1e9, 1),
        "disk_total_gb": round(disk.total / 1e9, 1),
    }


@app.get("/")
@app.get("/index.html")
def index():
    update_visitor(visitor_ip())
    return send_from_directory(ROOT, "index.html")


@app.get("/<any(head1.glb,head2.glb,head3.glb):filename>")
def model(filename):
    return send_from_directory(ROOT, filename, mimetype="model/gltf-binary")


@app.get("/bristol/Bristol.otf")
def font():
    return send_from_directory(ROOT / "bristol", "Bristol.otf")


@app.post("/log")
def log():
    data = request.get_json(silent=True)
    event = data.get("event") if isinstance(data, dict) else None
    if event not in ("clicks", "tab_leaves"):
        return jsonify(error="Unknown event."), 400

    update_visitor(visitor_ip(), **{"$inc": {event: 1}})
    return "", 204


@app.get("/info")
def info_route():
    response = jsonify(read_visitor(visitor_ip()))
    response.headers["Cache-Control"] = "no-store"
    return response


@app.post("/location")
def location():
    ip = visitor_ip()
    address = ip_address(ip)
    if address.is_global:
        lookup_url = f"https://ipwho.is/{ip}"
    elif address.is_loopback:
        # For local testing, look up the public egress of the local Flask server.
        lookup_url = "https://ipwho.is/"
    else:
        return "", 204

    try:
        with urlopen(lookup_url, timeout=5) as response:
            data = json.load(response)
    except (OSError, ValueError):
        return jsonify(error="Location lookup unavailable."), 502

    if not data.get("success"):
        return jsonify(error="Location lookup unavailable."), 502

    # Resolve these fields on the server so a browser cannot assign them to an IP.
    update_visitor(ip, **{"$set": {
        "city": data.get("city"),
        "region": data.get("region"),
        "org": (data.get("connection") or {}).get("org"),
    }})
    return "", 204


# @app.get("/prompt")
# def prompt():
#     # A short interpretation for the artwork, based on the stored activity.
#     info = read_visitor(visitor_ip())
#     if info["tab_leaves"]:
#         message = "Your attention seems divided. You left this tab and came back."
#     elif info["clicks"] > 1:
#         message = "You seem curious. You keep looking for something to click."
#     else:
#         message = "One click is enough for the shop to start making assumptions."
#     return message, {"Cache-Control": "no-store"}


@app.post("/api/entries")
def create_entry():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(error="Send a JSON object."), 400

    name = data.get("name", "")
    message = data.get("message", "")
    if not isinstance(name, str) or not isinstance(message, str):
        return jsonify(error="Name and message must be text."), 400

    name = name.strip()
    message = message.strip()
    if not name or not message or len(name) > 80 or len(message) > 2000:
        return jsonify(error="Enter a name and a message within the length limits."), 400

    result = mongo.db.entries.insert_one({
        "name": name,
        "message": message,
        "created_at": datetime.now(timezone.utc),
    })
    return jsonify(id=str(result.inserted_id)), 201

if __name__ == "__main__":
    app.run(port=int(os.getenv("PORT", "1111")))
