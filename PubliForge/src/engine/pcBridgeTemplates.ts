export function buildConsolaPcPythonScript(): string {
  return `#!/usr/bin/env python3
"""Consola Bash PC simple para FORJAS y Mar de Vidrio (solo libreria estandar).

Permite que las IAs y tu consola en FORJAS (incluso desde la web o en local)
ejecuten comandos bash reales en tu PC con token de sesion dinamico.

Uso:
  python3 consola_pc_mdv.py
  python3 consola_pc_mdv.py --port 8788 --raiz ~/mis-proyectos
  python3 consola_pc_mdv.py --cinturon
"""
import argparse
import hmac
import json
import os
import platform
import re
import secrets
import shutil
import signal
import subprocess
import sys
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ACTIVE_PROCS = {}
PROCS_LOCK = threading.Lock()

BELT_PATTERNS = [
    re.compile(r"(^|[;&|\\s])sudo(\\s|$)", re.I),
    re.compile(r"(^|[;&|\\s])(shutdown|reboot|poweroff|halt|init\\s+0|telinit\\s+0)(\\s|$)", re.I),
    re.compile(r"(^|[;&|\\s])mkfs(\\.[a-z0-9]+)?(\\s|$)", re.I),
    re.compile(r"\\brm\\s+(-[a-zA-Z]*[rR][a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*[rR]|--recursive\\s+--force|--force\\s+--recursive)\\s+/(\\s|$|\\*)"),
    re.compile(r"(curl|wget)\\b[^|\\n]*\\|\\s*(ba|z|da|k)?sh\\b", re.I),
]


def is_blocked_by_belt(cmd: str) -> bool:
    return any(p.search(cmd) for p in BELT_PATTERNS)


def resolve_shell(cmd: str):
    system = platform.system().lower()
    if system == "windows":
        git_bash = shutil.which("bash")
        if git_bash:
            return [git_bash, "-c", cmd]
        pwsh = shutil.which("powershell")
        if pwsh:
            return [pwsh, "-NoProfile", "-Command", cmd]
        return ["cmd", "/c", cmd]
    bash_bin = shutil.which("bash") or "/bin/bash"
    return [bash_bin, "-c", cmd]


def write_audit_log(root_real: str, origen: str, target_cwd: str, cmd: str):
    try:
        log_dir = os.path.realpath(os.path.join(root_real, "PRUEBAS_FORJAS"))
        if not log_dir.startswith(root_real + os.sep) and log_dir != root_real:
            return
        os.makedirs(log_dir, exist_ok=True)
        log_file = os.path.realpath(os.path.join(log_dir, "registro_terminal.log"))
        if not log_file.startswith(log_dir + os.sep):
            return
        rel = os.path.relpath(target_cwd, root_real)
        ts = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        with open(log_file, "a", encoding="utf-8") as fh:
            fh.write(f"[{ts}] [{origen}] ({rel}) {cmd}\\n")
    except Exception:
        pass


def make_handler(token: str, root_real: str, belt: bool):
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *args):
            pass

        def _cors(self):
            from urllib.parse import urlparse
            origin = (self.headers.get("Origin") or "").strip()
            allowed = "http://127.0.0.1:3000"
            if origin:
                try:
                    p = urlparse(origin)
                    host = (p.hostname or "").lower()
                    if p.scheme in ("http", "https") and (
                        host in ("127.0.0.1", "localhost", "::1")
                        or host.endswith(".run.app")
                        or host == "aistudio.google.com"
                        or host.endswith(".aistudio.google.com")
                    ):
                        allowed = origin
                except Exception:
                    pass
            self.send_header("Access-Control-Allow-Origin", allowed)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, X-MDV-Token")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Expose-Headers", "X-MDV-Proc")

        def _send_json(self, code: int, obj):
            body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self._cors()
            self.end_headers()
            self.wfile.write(body)

        def _check_auth(self) -> bool:
            if self.client_address[0] not in ("127.0.0.1", "::1"):
                self._send_json(403, {"error": "Solo acceso local 127.0.0.1."})
                return False
            provided = (self.headers.get("X-MDV-Token") or "").strip()
            if not provided or not hmac.compare_digest(provided, token):
                self._send_json(401, {"error": "Token X-MDV-Token invalido o ausente."})
                return False
            return True

        def do_OPTIONS(self):
            self.send_response(204)
            self.send_header("Content-Length", "0")
            self._cors()
            self.end_headers()

        def do_GET(self):
            if self.path == "/estado":
                if not self._check_auth():
                    return
                self._send_json(200, {
                    "ok": True,
                    "activa": True,
                    "cinturon": belt,
                    "modo": "cinturon" if belt else "sin trabas",
                    "raiz": root_real,
                    "sistema": platform.system(),
                    "bridge": "pc-local",
                })
                return
            self._send_json(404, {"error": "Usa GET /estado, POST /ejecutar o POST /parar."})

        def do_POST(self):
            if not self._check_auth():
                return
            length = int(self.headers.get("Content-Length", 0) or 0)
            raw = self.rfile.read(length) if length > 0 else b"{}"
            try:
                body = json.loads(raw.decode("utf-8") or "{}")
            except Exception:
                self._send_json(400, {"error": "JSON invalido."})
                return

            if self.path == "/parar":
                pid_key = str(body.get("id") or "").strip()
                with PROCS_LOCK:
                    entry = ACTIVE_PROCS.get(pid_key)
                if not entry:
                    self._send_json(404, {"ok": False, "error": "Proceso no encontrado."})
                    return
                proc, flag = entry
                flag["stopped"] = True
                try:
                    if platform.system().lower() != "windows":
                        os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
                    else:
                        proc.terminate()
                except Exception:
                    pass
                self._send_json(200, {"ok": True, "id": pid_key})
                return

            if self.path != "/ejecutar":
                self._send_json(404, {"error": "Ruta no encontrada."})
                return

            cmd = str(body.get("cmd") or "")
            if not cmd.strip():
                self._send_json(400, {"error": "Comando vacio."})
                return
            if belt and is_blocked_by_belt(cmd):
                self._send_json(403, {"error": "Comando bloqueado por --cinturon."})
                return

            cwd_rel = body.get("cwd")
            target_cwd = root_real
            if cwd_rel is not None and str(cwd_rel).strip():
                candidate = os.path.realpath(os.path.join(root_real, str(cwd_rel)))
                if candidate != root_real and not candidate.startswith(root_real + os.sep):
                    self._send_json(400, {"error": "cwd sale de la raiz permitida."})
                    return
                if not os.path.isdir(candidate):
                    self._send_json(400, {"error": "Carpeta cwd no encontrada."})
                    return
                target_cwd = candidate

            origen = "ia" if body.get("origen") == "ia" else "usuario"
            write_audit_log(root_real, origen, target_cwd, cmd)

            proc_id = str(uuid.uuid4())
            timeout_sec = max(1, min(300, int(body.get("timeoutSec") or 120)))

            popen_kwargs = {
                "cwd": target_cwd,
                "stdout": subprocess.PIPE,
                "stderr": subprocess.STDOUT,
                "text": False,
            }
            if platform.system().lower() != "windows":
                popen_kwargs["start_new_session"] = True

            proc = subprocess.Popen(resolve_shell(cmd), **popen_kwargs)
            state = {"stopped": False, "timed_out": False}
            with PROCS_LOCK:
                ACTIVE_PROCS[proc_id] = (proc, state)

            def on_timeout():
                state["timed_out"] = True
                try:
                    if platform.system().lower() != "windows":
                        os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
                    else:
                        proc.terminate()
                except Exception:
                    pass

            timer = threading.Timer(timeout_sec, on_timeout)
            timer.start()

            chunks = []
            try:
                assert proc.stdout is not None
                while True:
                    data = proc.stdout.read(1024)
                    if not data:
                        break
                    chunks.append(data)
                rc = proc.wait()
            finally:
                timer.cancel()
                with PROCS_LOCK:
                    ACTIVE_PROCS.pop(proc_id, None)

            tag = "timeout" if state["timed_out"] else ("detenido" if state["stopped"] else str(rc))
            chunks.append(f"\\n[[fin:{tag}]]\\n".encode("utf-8"))
            payload = b"".join(chunks)

            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("X-MDV-Proc", proc_id)
            self.send_header("Cache-Control", "no-cache")
            self._cors()
            self.end_headers()
            self.wfile.write(payload)

    return Handler


def main():
    parser = argparse.ArgumentParser(description="Consola Bash PC para FORJAS / Mar de Vidrio")
    parser.add_argument("--port", type=int, default=8788, help="Puerto local (defecto 8788)")
    parser.add_argument("--raiz", default=os.getcwd(), help="Carpeta raiz de trabajo")
    parser.add_argument("--cinturon", action="store_true", help="Bloquear comandos destructivos extremos")
    args = parser.parse_args()

    root_real = os.path.realpath(os.path.abspath(args.raiz))
    token = os.environ.get("MDV_TERMINAL_TOKEN", "").strip()
    if len(token) < 16:
        token = secrets.token_hex(16)

    print("============================================================")
    print("  CONSOLA BASH PC · MAR DE VIDRIO & FORJAS")
    print(f"  URL Local : http://127.0.0.1:{args.port}")
    print(f"  Carpeta   : {root_real}")
    print(f"  Modo      : {'--cinturon (seguridad extra)' if args.cinturon else 'sin trabas'}")
    print(f"  Token PC  : {token}")
    print("============================================================")
    print("Pega ese Token PC en FORJAS -> Consola Bash -> Conectar PC.")
    sys.stdout.flush()

    server = ThreadingHTTPServer(("127.0.0.1", args.port), make_handler(token, root_real, args.cinturon))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\\nConsola PC cerrada.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
`;
}

export function buildIniciarConsolaSh(): string {
  return `#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"
python3 consola_pc_mdv.py --raiz "$DIR"
`;
}

export function buildIniciarConsolaBat(): string {
  return `@echo off
cd /d "%~dp0"
python consola_pc_mdv.py --raiz "%~dp0"
pause
`;
}

export function buildIniciarForjasLocalSh(): string {
  return `#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
TOKEN="$(python3 -c 'import secrets; print(secrets.token_hex(16))')"
export MDV_TERMINAL=1
export MDV_TERMINAL_TOKEN="$TOKEN"
export MDV_TERMINAL_RAIZ="$DIR"
echo "=========================================="
echo "  FORJAS + TERMINAL MAR DE VIDRIO LOCAL"
echo "  Abre en tu navegador:"
echo "  http://127.0.0.1:3000/#terminal=$TOKEN"
echo "=========================================="
npm run dev
`;
}

export function buildPuentePcReadme(): string {
  return [
    "PUENTE BASH PC PARA FORJAS Y MAR DE VIDRIO",
    "",
    "OPCION 1 (Usar desde la web de AI Studio o cualquier navegador hacia tu PC):",
    "  - Linux/Mac: bash iniciar_consola_pc.sh   (o: python3 consola_pc_mdv.py)",
    "  - Windows  : doble clic en iniciar_consola_pc.bat",
    "  - Copia el Token PC que aparece en la ventana y pegalo en FORJAS -> Consola Bash.",
    "  - Desde ese instante todas tus IAs pueden ejecutar comandos bash en tu PC de verdad.",
    "",
    "OPCION 2 (Si ejecutas FORJAS descargado en tu propio PC):",
    "  - Copia 'iniciar_forjas_local.sh' dentro de la carpeta del proyecto FORJAS y ejecutalo.",
    "  - Abre el enlace http://127.0.0.1:3000/#terminal=<token> y la Consola Mar de Vidrio se conecta sola.",
  ].join("\n");
}

