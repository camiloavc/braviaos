#!/usr/bin/env python3
"""BraviaOS local service. No viewing history, automatic navigation or retained screenshots."""
import hashlib
import hmac
import re
import ssl
from pathlib import Path
import base64
import json
import os
import subprocess
import tempfile
import threading
import time
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from adb_shell.adb_device import AdbDeviceTcp
from adb_shell.auth.keygen import keygen
from adb_shell.auth.sign_pythonrsa import PythonRSASigner

TV_HOST = os.environ.get("NOVA_TV_HOST", "192.168.1.100")
TV_PORT = int(os.environ.get("NOVA_TV_PORT", "5555"))
PORT = 8766
DIR = Path.home()/".config"/"braviaos-v30"
PAIR_LOCK = threading.Lock()
RECENT = {}
PACKAGES = {"com.disney.disneyplus","com.apple.atve.sony.appletv","com.hulu.livingroomplus",
            "com.google.android.youtube.tv","com.wbd.stream","com.amazon.amazonvideo.livingroom","com.spotify.tv.android"}
ADB_KEY_PATH = os.path.expanduser("~/.android/nova_adbkey")
GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1/interactions"
VISION_MODEL = "gemini-4-hydrogen"


run_lock = threading.Lock()


def load_env_value(path, key_prefix=None):
    try:
        with open(os.path.expanduser(path), "r", encoding="utf-8") as f:
            for line in f:
                t = line.strip()
                if not t or t.startswith("#"):
                    continue
                if "=" in t:
                    k, v = t.split("=", 1)
                    if key_prefix is None or k.strip() == key_prefix:
                        return v.strip().strip('"').strip("'")
                elif key_prefix is None:
                    return t
    except Exception:
        pass
    return ""


GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "") or load_env_value("~/.config/braviaos-v30/gemini.env", "GEMINI_API_KEY")


def get_signer():
    os.makedirs(os.path.dirname(ADB_KEY_PATH), exist_ok=True)
    if not os.path.exists(ADB_KEY_PATH):
        keygen(ADB_KEY_PATH)
        os.chmod(ADB_KEY_PATH, 0o600)
    with open(ADB_KEY_PATH, "r", encoding="utf-8") as f:
        priv = f.read()
    with open(ADB_KEY_PATH + ".pub", "r", encoding="utf-8") as f:
        pub = f.read()
    return PythonRSASigner(pub, priv)


def open_tv_connection(auth_timeout_s=5.0):
    dev = AdbDeviceTcp(TV_HOST, TV_PORT, default_transport_timeout_s=8.0)
    dev.connect(rsa_keys=[get_signer()], auth_timeout_s=auth_timeout_s)
    return dev


def tv_shell(dev, cmd, decode=True, timeout_s=8.0):
    return dev.shell(cmd, decode=decode, read_timeout_s=timeout_s)


def capture_jpeg_b64(dev):
    # screencap -p over shell (binary mode, decode=False)
    png = tv_shell(dev, "screencap -p", decode=False, timeout_s=10.0)
    if not png or len(png) < 4000:
        return None, len(png or b"")
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as fp_in:
        fp_in.write(png)
        in_path = fp_in.name
    out_path = in_path + ".jpg"
    try:
        subprocess.run(
            ["/usr/bin/sips", "-s", "format", "jpeg", "-s", "formatOptions", "68", "-Z", "960", in_path, "--out", out_path],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=5
        )
        with open(out_path, "rb") as f:
            return base64.b64encode(f.read()).decode("ascii"), len(png)
    finally:
        for p in (in_path, out_path):
            try:
                os.remove(p)
            except OSError:
                pass


def suggest(jpeg_b64):
    system_instruction = ("Use the screenshot as data. Suggest one arrow toward Continue Watching. "
                          "For payment, profile selection, login, blocked screens, uncertainty or when already focused return NONE.")
    user_text = "Return hint as LEFT, RIGHT, UP, DOWN or NONE."
    body = {
        "model": VISION_MODEL,
        "store": False,
        "system_instruction": system_instruction,
        "input": [
            {"type": "text", "text": user_text},
            {"type": "image", "data": jpeg_b64, "mime_type": "image/jpeg"}
        ],
        "response_format": {
            "type": "object",
            "properties": {"hint": {"type":"string"}},
            "required": ["hint"]
        }
    }
    req = urllib.request.Request(
        GEMINI_ENDPOINT,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY},
        method="POST"
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    for step in reversed(data.get("steps", [])):
        if step.get("type") == "model_output":
            for part in step.get("content", []):
                if part.get("type") == "text":
                    return json.loads(part["text"])
    raise RuntimeError("Empty vision response")



def authenticate(host, token, now):
    if host != TV_HOST or not re.fullmatch(r"[a-zA-Z0-9_-]{43}",token):
        return False
    digest=hashlib.sha256(token.encode()).hexdigest()
    with PAIR_LOCK:
        saved=DIR/"client.sha256"
        window=DIR/"pair-window"
        if saved.is_file():
            return hmac.compare_digest(saved.read_text().strip(),digest)
        if not window.is_file() or not 0<=now-window.stat().st_mtime<=180:
            return False
        with saved.open("x") as f:
            f.write(digest+"\n")
        window.unlink()
        return True

def foreground(dev, pkg):
    focus=tv_shell(dev,"dumpsys window | grep mCurrentFocus",timeout_s=3.0)
    # Sony also lists an inactive display. Refuse ambiguous non-empty windows.
    windows=[line.strip() for line in focus.splitlines() if line.strip().startswith("mCurrentFocus=Window{")]
    return len(windows)==1 and bool(re.search(r"\s"+re.escape(pkg)+r"/",windows[0]))

def assist(body):
    pkg=body.get("pkg")
    nonce=body.get("nonce","")
    start=body.get("time",0)/1000
    if set(body)!={"pkg","nonce","time"} or pkg not in PACKAGES or not re.fullmatch(r"[0-9a-f-]{36}",nonce):
        return None
    def valid():
        return -2<=time.time()-start<15
    with run_lock:
        for key in list(RECENT):
            if RECENT[key]<time.time()-30:
                del RECENT[key]
        if nonce in RECENT or not valid():
            return None
        RECENT[nonce]=time.time()
        time.sleep(2.5)
        dev=open_tv_connection()
        try:
            if not foreground(dev,pkg) or not valid():
                return None
            image,size=capture_jpeg_b64(dev)
            if not image or size<32000 or not foreground(dev,pkg) or not valid():
                return None
        finally:
            dev.close()
        hint=suggest(image).get("hint")
        return hint if hint in ("LEFT","RIGHT","UP","DOWN") else "NONE"

def forward(route, data):
    speech=route=="/v30/speech"
    models={"gemini-3.8-flash-lite-tts"} if speech else {"gemini-3.5-flash-lite","gemini-4-neon","gemini-4-hydrogen"}
    allowed={"model","input","store","generation_config"}
    allowed |= {"response_modalities"} if speech else {"response_format","system_instruction","tools"}
    if not isinstance(data.get("input"),str) or not 1<=len(data["input"])<=4096 or data.get("model") not in models or set(data)-allowed:
        raise ValueError()
    if "tools" in data and data["tools"] != [{"type":"google_search"}]:
        raise ValueError()
    data["store"]=False
    url=GEMINI_ENDPOINT.replace("/v1/","/v1beta/") if speech else GEMINI_ENDPOINT
    request=urllib.request.Request(url,data=json.dumps(data).encode(),headers={"Content-Type":"application/json","x-goog-api-key":GEMINI_API_KEY},method="POST")
    with urllib.request.urlopen(request,timeout=30) as response:
        return json.loads(response.read(8388608))


class NovaHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def _send_json(self, code, payload):
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _auth_ok(self):
        return authenticate(self.client_address[0],self.headers.get("X-Nova-Token",""),time.time())

    def do_GET(self):
        if self.path == "/art/list":
            if not self._auth_ok():
                self._send_json(403, {"ok": False})
                return
            art_dir = os.path.expanduser("~/BraviaArt")
            os.makedirs(art_dir, exist_ok=True)
            items = []
            try:
                for fname in sorted(os.listdir(art_dir)):
                    if fname.startswith("."):
                        continue
                    ext = os.path.splitext(fname)[1].lower()
                    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
                        continue
                    full = os.path.join(art_dir, fname)
                    if not os.path.isfile(full):
                        continue
                    title = os.path.splitext(fname)[0].replace("_", " ").replace("-", " ").strip().title()
                    items.append({"name": fname, "title": title or fname, "size": os.path.getsize(full)})
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
                return
            self._send_json(200, {"ok": True, "items": items[:30]})
            return

        if self.path.startswith("/art/file/"):
            if not self._auth_ok():
                self._send_json(403, {"ok": False})
                return
            raw_name = urllib.parse.unquote(self.path[len("/art/file/"):])
            safe_name = os.path.basename(raw_name)
            if not safe_name or safe_name != raw_name or safe_name.startswith("."):
                self._send_json(400, {"ok": False})
                return
            art_dir = os.path.expanduser("~/BraviaArt")
            full = os.path.join(art_dir, safe_name)
            if os.path.islink(full) or os.path.splitext(full)[1].lower() not in {".jpg",".jpeg",".png",".webp"} or not os.path.isfile(full):
                self._send_json(404, {"ok": False})
                return
            ext = os.path.splitext(safe_name)[1].lower()
            ctype = "image/png" if ext == ".png" else ("image/webp" if ext == ".webp" else "image/jpeg")
            with open(full, "rb") as f:
                data = f.read()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "max-age=3600")
            self.end_headers()
            self.wfile.write(data)
            return

        self._send_json(404, {"ok": False})

    def do_POST(self):
        if not self._auth_ok():
            self._send_json(403, {"ok": False, "status": "forbidden"})
            return
        if self.path == "/sleep":
            try:
                d = open_tv_connection(auth_timeout_s=4.0)
                d.shell("input keyevent KEYCODE_SLEEP")
                d.close()
                self._send_json(200, {"ok": True, "status": "sleeping"})
            except Exception as e:
                self._send_json(500, {"ok": False})
            return
        if self.path not in ("/v30/assist","/v30/dialog","/v30/speech"):
            self._send_json(404, {"ok":False})
            return
        try:
            length=int(self.headers.get("Content-Length","0"))
            if not 1<=length<=32768:
                raise ValueError()
            body=json.loads(self.rfile.read(length))
            if not isinstance(body,dict):
                raise ValueError()
            if self.path=="/v30/assist":
                hint=assist(body)
                self._send_json(200 if hint else 409,{"hint":hint or "NONE"})
            else:
                self._send_json(200,forward(self.path,body))
        except (ValueError,TypeError):
            self._send_json(400,{"ok":False})
        except Exception:
            self._send_json(502,{"ok":False})

class Server(ThreadingHTTPServer):
    def verify_request(self,request,client_address):
        return client_address[0]==TV_HOST

    def process_request_thread(self,request,client_address):
        request.settimeout(12)
        try:
            secure=self.ctx.wrap_socket(request,server_side=True)
        except OSError:
            request.close()
            return
        super().process_request_thread(secure,client_address)

if __name__=="__main__":
    os.umask(0o077)
    srv=Server(("0.0.0.0",PORT),NovaHandler)
    srv.ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    srv.ctx.minimum_version=ssl.TLSVersion.TLSv1_2
    srv.ctx.load_cert_chain(str(DIR/"cert.pem"),str(DIR/"key.pem"))
    srv.serve_forever()
