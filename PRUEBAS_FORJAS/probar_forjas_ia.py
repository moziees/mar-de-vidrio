#!/usr/bin/env python3
"""Lo importante de Mar de Vidrio: que las IAs del chat usen SOLAS la Terminal y las Forjas nuevas.
   Un modelo simulado contesta con el bloque  ```forja:{...}```  y se comprueba que la casa lo ejecuta de verdad,
   devuelve el resultado al modelo y el modelo contesta. Sin claves, sin gasto, sin tocar la casa."""
import http.server, json, os, shutil, signal, socket, subprocess, tempfile, threading, time, urllib.request
from playwright.sync_api import sync_playwright
from util import PF, CASA, chk, lanzar, terminar, mostrar, pulsar

TOKEN = "0a1b2c3d" * 5
ESCENARIO = {"bloque": ""}
VISTO = {"sistema": "", "plan_odisea": 0, "resultados": []}


def libre():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


class Modelo(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def _cab(self, code=200, tipo="application/json"):
        self.send_response(code)
        for k, v in (("Content-Type", tipo), ("Access-Control-Allow-Origin", "*"), ("Access-Control-Allow-Headers", "*"), ("Access-Control-Allow-Methods", "*")):
            self.send_header(k, v)
        self.end_headers()

    def do_OPTIONS(self): self._cab(204)

    def do_GET(self):
        self._cab(); self.wfile.write(json.dumps({"data": [{"id": "simulado", "context_length": 65536}]}).encode())

    def do_POST(self):
        cuerpo = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        msgs = cuerpo.get("messages", [])
        texto = lambda m: str(m.get("content", ""))
        VISTO["sistema"] += " ".join(texto(m) for m in msgs if m.get("role") == "system")
        ultimo = texto(msgs[-1]) if msgs else ""
        if "Forja Odisea: trabajo en conjunto" in ultimo:
            VISTO["plan_odisea"] += 1
            respuesta = "PLAN-ODISEA-OK"
        elif "[Resultado real de Forja]" in ultimo:
            VISTO["resultados"].append(ultimo)
            tras = ultimo.split("[Resultado real de Forja]", 1)[1][:400].replace("\n", " ")
            respuesta = "Listo. Resultado: " + tras
        else:
            respuesta = ESCENARIO["bloque"] or "hola"
        if cuerpo.get("stream"):
            self._cab(200, "text/event-stream")
            self.wfile.write(("data: " + json.dumps({"choices": [{"delta": {"content": respuesta}}]}) + "\n\ndata: [DONE]\n\n").encode())
        else:
            self._cab(); self.wfile.write(json.dumps({"choices": [{"message": {"role": "assistant", "content": respuesta}}]}).encode())


raiz = tempfile.mkdtemp(prefix="mdv_ia_")
open(os.path.join(raiz, "hola_archivo.txt"), "w").write("contenido normal")
open(os.path.join(raiz, ".env"), "w").write("CLAVE_SECRETA=NO_DEBE_SALIR")
puerto = libre()
env = dict(os.environ, NODE_ENV="production", PORT=str(puerto), MDV_DIR=str(CASA), MDV_TERMINAL="1", MDV_TERMINAL_TOKEN=TOKEN, MDV_TERMINAL_RAIZ=raiz)
servidor = subprocess.Popen(["npx", "tsx", "server.ts"], cwd=PF, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
modelo = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Modelo)
threading.Thread(target=modelo.serve_forever, daemon=True).start()
try:
    for _ in range(60):
        try:
            if urllib.request.urlopen(f"http://127.0.0.1:{puerto}/", timeout=1).status == 200: break
        except Exception: time.sleep(0.5)
    else:
        raise SystemExit("El servidor no arrancó")

    with sync_playwright() as p:
        b = lanzar(p)
        pg = b.new_page(viewport={"width": 1400, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        avisos = []; politica = {"accion": "dismiss"}
        pg.on("dialog", lambda d: (avisos.append(d.message), d.dismiss() if politica["accion"] == "dismiss" else d.accept()))
        pg.goto(f"http://127.0.0.1:{puerto}/mar-de-vidrio/Mar_de_Vidrio_Proyectos.html#terminal={TOKEN}")
        pg.wait_for_timeout(2000); pg.keyboard.press("Escape")
        pg.evaluate("""(url) => { models.push({id:'sim', name:'Modelo simulado', type:'openai', url:url, model:'simulado', contextWindow:65536}); activeId = 'sim'; }""",
                    f"http://127.0.0.1:{modelo.server_address[1]}/v1")

        def preguntar(bloque, esperar, texto="hola"):
            ESCENARIO["bloque"] = bloque
            VISTO["resultados"].clear()
            pg.fill("#chatInput", texto); pg.evaluate("document.getElementById('sendBtn').click()")
            n0 = pg.evaluate("t => document.body.innerText.split(t).length - 1", esperar)
            try:
                pg.wait_for_function("([t, n]) => document.body.innerText.split(t).length - 1 > n", arg=[esperar, n0], timeout=20000)
                return True
            except Exception:
                return False

        print("1) Las IAs saben que existen estas capacidades (sin que se lo digas)")
        ok = preguntar('```forja:{"id":"terminal.ejecutar","input":{"cmd":"ls"}}```', "Listo. Resultado:")
        chk("El catálogo que recibe el modelo incluye terminal.ejecutar", "terminal.ejecutar" in VISTO["sistema"])
        chk("…y odisea.planificar, iliada.planificar y odisea.ejecutar", all(k in VISTO["sistema"] for k in ("odisea.planificar", "iliada.planificar", "odisea.ejecutar")))

        print("2) Escudo «Control total»: la IA trabaja sola (menos borrar o sobrescribir lo tuyo, salir fuera o tocar secretos)")
        chk("La IA ejecuta «ls» y la casa le devuelve el resultado real", ok and any("hola_archivo.txt" in r for r in VISTO["resultados"]), VISTO["resultados"][-1:])
        pg.evaluate("wsMode='auto'")
        ok = preguntar('```forja:{"id":"terminal.ejecutar","input":{"cmd":"echo cambio-algo && echo otra"}}```', "Listo. Resultado:")
        chk("Ejecuta órdenes que encadenan, sin avisos", ok and any("cambio-algo" in r and "otra" in r for r in VISTO["resultados"]) and not avisos, avisos[-1:])
        ok = preguntar('```forja:{"id":"terminal.ejecutar","input":{"cmd":"cat .env"}}```', "Listo. Resultado:")
        chk("Secretos (.env): PREGUNTA aunque sea Control total; si dices que no, la clave no llega a la IA", len(avisos) == 1 and "cat .env" in avisos[-1] and not any("NO_DEBE_SALIR" in r for r in VISTO["resultados"]), avisos[-1:])
        ok = preguntar('```forja:{"id":"terminal.ejecutar","input":{"cmd":"cat hola_archivo.txt"}}```', "Listo. Resultado:")
        chk("Leer lo normal va solo en Control total", ok and len(avisos) == 1, avisos[-1:])
        ok = preguntar('```forja:{"id":"terminal.ejecutar","input":{"cmd":"rm -f hola_archivo.txt"}}```', "Listo. Resultado:")
        chk("Borrar lo tuyo PREGUNTA aunque sea Control total; si dices que no, sigue ahí", len(avisos) == 2 and "rm -f hola_archivo.txt" in avisos[-1] and os.path.exists(os.path.join(raiz, "hola_archivo.txt")), avisos[-1:])
        chk("…y la IA recibe «NO ejecutado» (no se queda colgada)", ok and any("NO ejecutado" in r for r in VISTO["resultados"]), VISTO["resultados"][-1:])
        chk("La pestaña Terminal avisa de que una IA ha ejecutado cosas", "●" in pg.inner_text("#tabTerminal"))
        pulsar(pg, "#tabTerminal"); pg.wait_for_timeout(500)
        chk("Todo queda a la vista en la Terminal, marcado como IA", "[IA] $ echo cambio-algo" in pg.inner_text("#mdv-tm-ventana pre"))
        chk("…y el aviso desaparece al abrirla", "●" not in pg.inner_text("#tabTerminal"))
        chk("La Terminal dice qué permisos tienen las IAs (Escudo)", "Control total" in pg.inner_text("#mdv-tm-ventana"))

        print("3) Escudo «Bajo confirmación»: las IAs preguntan antes de cambiar nada")
        pg.evaluate("wsMode='ask'"); antes = len(avisos)
        ok = preguntar('```forja:{"id":"terminal.ejecutar","input":{"cmd":"echo cambio-algo2"}}```', "Listo. Resultado:")
        chk("Sale el aviso con el comando exacto", len(avisos) == antes + 1 and "echo cambio-algo2" in avisos[-1], avisos[-1:])
        chk("Si denegas, la IA recibe el aviso y no se ejecuta", ok and any("NO ejecutado" in r for r in VISTO["resultados"]) and not any("cambio-algo2\n" in r for r in VISTO["resultados"]))
        antes = len(avisos)
        ok = preguntar('```forja:{"id":"terminal.ejecutar","input":{"cmd":"ls"}}```', "Listo. Resultado:")
        chk("Lo de solo lectura sigue yendo solo", ok and len(avisos) == antes)

        print("4) Escudo «Solo leer»: las IAs solo consultan")
        pg.evaluate("wsMode='read'"); antes = len(avisos)
        ok = preguntar('```forja:{"id":"terminal.ejecutar","input":{"cmd":"touch nuevo.txt"}}```', "Listo. Resultado:")
        chk("No se ejecuta, ni siquiera pregunta", ok and len(avisos) == antes and not os.path.exists(os.path.join(raiz, "nuevo.txt")))
        pg.evaluate("wsMode='ask'")

        print("5) Odisea usada por una IA")
        VISTO["plan_odisea"] = 0
        ok = preguntar('```forja:{"id":"odisea.planificar","input":{"peticion":"montar una exposición"}}```', "Listo. Resultado:")
        chk("La IA llama a Odisea y recibe un plan", ok and any("PLAN-ODISEA-OK" in r for r in VISTO["resultados"]))
        chk("Por defecto es UNA sola llamada de IA (sin gasto oculto)", VISTO["plan_odisea"] == 1, VISTO["plan_odisea"])

        chk("Sin errores de página", not errs, errs[:2])
        b.close()
finally:
    modelo.shutdown()
    try: os.killpg(servidor.pid, signal.SIGTERM)
    except Exception: pass
    shutil.rmtree(raiz, ignore_errors=True)
terminar()
