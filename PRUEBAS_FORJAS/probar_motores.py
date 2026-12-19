#!/usr/bin/env python3
"""El motor nuevo no corta al viejo: Gemini por servidor, Ollama/locales y el router Python :8787.
   Arranca el servidor de PubliForge y dos servidores simulados. No usa claves ni gasta nada."""
import http.server, json, os, shutil, signal, socket, subprocess, threading, time, urllib.request
from playwright.sync_api import sync_playwright
from util import CASA, PF, chk, lanzar, terminar

KEY = "forjas_multi_ai_settings_v1"


def puerto_libre():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def puerto_ocupado(p):
    s = socket.socket(); s.settimeout(0.3)
    try:
        return s.connect_ex(("127.0.0.1", p)) == 0
    finally:
        s.close()


def mock(puerto, tipo):
    log = []

    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def _r(self, code=200, cuerpo=None):
            self.send_response(code)
            for k, v in (("Content-Type", "application/json"), ("Access-Control-Allow-Origin", "*"),
                         ("Access-Control-Allow-Headers", "*"), ("Access-Control-Allow-Methods", "*")):
                self.send_header(k, v)
            self.end_headers()
            if cuerpo is not None: self.wfile.write(json.dumps(cuerpo).encode())
        def do_OPTIONS(self): self._r(204)
        def do_GET(self):
            log.append("GET " + self.path)
            self._r(200, {"models": [{"name": "mock"}]} if tipo == "ollama" else [{"name": "router-viejo", "kind": "openai", "model": "m", "clave_ok": True}])
        def do_POST(self):
            self.rfile.read(int(self.headers.get("Content-Length", 0)))
            log.append("POST " + self.path)
            self._r(200, {"message": {"content": "{\"skits\":[]}"}} if tipo == "ollama" else {"provider": "router-viejo", "text": "{\"skits\":[]}"})
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", puerto), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, log


if not (PF / "node_modules").exists():
    print("Falta «npm install» dentro de PubliForge."); raise SystemExit(1)
if not (PF / "dist" / "index.html").exists():
    print("Falta compilar PubliForge: «npx vite build» dentro de PubliForge."); raise SystemExit(1)

PUERTO = puerto_libre()
env = dict(os.environ, NODE_ENV="production", PORT=str(PUERTO), MDV_DIR=str(CASA))
servidor = subprocess.Popen(["npx", "tsx", "server.ts"], cwd=PF, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
mock_ollama = mock_router = None
try:
    for _ in range(60):
        try:
            if urllib.request.urlopen(f"http://localhost:{PUERTO}/", timeout=1).status == 200: break
        except Exception: time.sleep(0.5)
    else:
        print("El servidor de PubliForge no arrancó."); raise SystemExit(1)

    p_ollama = puerto_libre()
    mock_ollama, log_ollama = mock(p_ollama, "ollama")
    router_libre = not puerto_ocupado(8787)
    if router_libre:
        mock_router, log_router = mock(8787, "router")
    else:
        print("  (el puerto 8787 está ocupado —quizá tu router Python real—: se omiten las pruebas del router viejo)")

    # PubliForge suelto (fuera de Mar de Vidrio), forja Calco: aquí se prueban los motores propios de las forjas.
    URL = f"http://localhost:{PUERTO}/?mode=calcoforge"

    with sync_playwright() as p:
        b = lanzar(p)

        def abrir(ajustes=None):
            pg = b.new_page(viewport={"width": 1400, "height": 900}); reqs = []
            pg.on("request", lambda r: reqs.append(r.method + " " + r.url))
            pg.goto(URL); pg.wait_for_timeout(1500)
            if ajustes:
                pg.evaluate("([k,v])=>localStorage.setItem(k,v)", [KEY, ajustes]); pg.reload(); pg.wait_for_timeout(2500)
            return pg, reqs

        def lanzar_ia(pg):
            pg.fill("input[placeholder*='Tema del episodio']", "prueba"); pg.click("text=Nuevo Episodio"); pg.wait_for_timeout(2500)

        print("1) Valor por defecto con servidor")
        pg, _ = abrir()
        motor = pg.evaluate("document.body.innerText.match(/\\bIA:\\s*\\S+(\\s\\S+)?/)?.[0].replace(/\\n/g,' ')")
        chk("Sin ajustes guardados sigue siendo Gemini #1 (Google primero)", "Gemini #1" in (motor or ""), motor); pg.close()

        print("2) IA local (Ollama)")
        pg, reqs = abrir(json.dumps({"provider": "ollama", "model": "mock", "localEndpoint": f"http://127.0.0.1:{p_ollama}"}))
        lanzar_ia(pg)
        chk("La petición va directa a tu Ollama", any(l.startswith("POST") for l in log_ollama), log_ollama[-3:]); pg.close()

        print("3) Gemini por servidor")
        pg, reqs = abrir(json.dumps({"provider": "gemini", "model": "gemini-4-hydrogen", "localEndpoint": ""}))
        lanzar_ia(pg)
        chk("Sigue yendo por /api/ai/ del servidor", any("/api/ai/" in r for r in reqs), reqs[-3:]); pg.close()

        print("4) Router Python viejo (:8787)")
        ajuste_router = json.dumps({"provider": "mdv-router", "model": "x", "localEndpoint": "http://127.0.0.1:8787"})
        if router_libre:
            pg, reqs = abrir(ajuste_router); lanzar_ia(pg)
            chk("Si está encendido se usa ese (POST /chat)", any(l == "POST /chat" for l in log_router), log_router[-3:])
            chk("…y no se desvía al integrado", not any("/api/mdv/chat" in r for r in reqs)); pg.close()
            mock_router.shutdown(); mock_router.server_close(); mock_router = None
            pg, reqs = abrir(ajuste_router); lanzar_ia(pg)
            chk("Si está apagado cae al motor integrado (/api/mdv/chat)", any("/api/mdv/chat" in r for r in reqs), reqs[-3:]); pg.close()
        b.close()
finally:
    for m in (mock_ollama, mock_router):
        if m:
            m.shutdown(); m.server_close()
    try: os.killpg(servidor.pid, signal.SIGTERM)
    except Exception: pass
terminar()
