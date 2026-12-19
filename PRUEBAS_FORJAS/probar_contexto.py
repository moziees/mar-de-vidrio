#!/usr/bin/env python3
"""Contexto de los modelos locales (llama.cpp / LM Studio / Ollama-compatible) con un servidor simulado.
   La casa se abre SIN modificarla. No gasta nada. Mide qué manda la casa con un simple «HOLA»."""
import http.server, json, re, threading
from playwright.sync_api import sync_playwright
from util import CASA, chk, lanzar, terminar

URL_CASA = (CASA / "Mar_de_Vidrio.html").as_uri()


def servidor(ctx_servidor, ctx_declarado=None):
    ctx_declarado = ctx_declarado or ctx_servidor
    registro = []

    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass

        def _cab(self, code=200, tipo="application/json"):
            self.send_response(code)
            for k, v in (("Content-Type", tipo), ("Access-Control-Allow-Origin", "*"),
                         ("Access-Control-Allow-Headers", "*"), ("Access-Control-Allow-Methods", "*")):
                self.send_header(k, v)
            self.end_headers()

        def do_OPTIONS(self): self._cab(204)

        def do_GET(self):
            self._cab()
            self.wfile.write(json.dumps({"data": [{"id": "qwen4", "context_length": ctx_declarado}]}).encode())

        def do_POST(self):
            cuerpo = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            msgs = cuerpo.get("messages", [])
            chars = sum(len(str(m.get("content", ""))) for m in msgs)
            tokens = int(chars / 3.5)
            registro.append({"roles": [m.get("role") for m in msgs], "chars": chars, "tokens_est": tokens,
                             "max_tokens": cuerpo.get("max_tokens"), "stream": cuerpo.get("stream")})
            if tokens > ctx_servidor:
                self._cab(400)
                self.wfile.write(json.dumps({"error": {"message": f"request ({tokens} tokens) exceeds the available context size ({ctx_servidor} tokens), try increasing it"}}).encode())
                return
            if cuerpo.get("stream"):
                self._cab(200, "text/event-stream")
                self.wfile.write(b'data: {"choices":[{"delta":{"content":"Hola, soy el simulado."}}]}\n\ndata: [DONE]\n\n')
            else:
                self._cab()
                self.wfile.write(json.dumps({"choices": [{"message": {"role": "assistant", "content": "Hola, soy el simulado."}}]}).encode())

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, registro



def enviar_hola(b, real, declarado):
    srv, reg = servidor(real, declarado)
    pg = b.new_page(viewport={"width": 1400, "height": 900})
    pg.goto(URL_CASA); pg.wait_for_timeout(1500); pg.keyboard.press("Escape")
    pg.evaluate("""([url, ctx]) => {
        models.push({id:'mock', name:'Mock local', type:'openai', url:url, model:'qwen', contextWindow:ctx});
        activeId = 'mock';
    }""", [f"http://127.0.0.1:{srv.server_address[1]}/v1", declarado])
    pg.fill("#chatInput", "HOLA"); pg.click("#sendBtn"); pg.wait_for_timeout(6500)
    texto = pg.evaluate("document.body.innerText")
    pg.close(); srv.shutdown()
    return reg, ("Hola, soy el simulado." in texto), texto


with sync_playwright() as p:
    b = lanzar(p)
    print("1) La casa ajusta la petición al contexto cuando conoce el real")
    for ctx in (4096, 8192, 32768):
        reg, ok, _ = enviar_hola(b, ctx, ctx)
        r = reg[0] if reg else {}
        cabe = bool(r) and r["tokens_est"] + (r.get("max_tokens") or 0) <= ctx
        chk(f"Contexto {ctx}: «HOLA» ({r.get('tokens_est')} tokens + {r.get('max_tokens')} de respuesta) cabe y responde", cabe and ok, r)

    print("2) Caso conocido: el motor carga MENOS contexto del que anuncia su lista de modelos")
    for real in (4096, 8192):
        reg, ok, texto = enviar_hola(b, real, 262144)
        r = reg[0] if reg else {}
        info = f"INFO motor con {real} y lista anunciando 262144 -> prompt ~{r.get('tokens_est')} tokens, respuesta pedida {r.get('max_tokens')}: " + ("responde" if ok else "FALLA con «exceeds the available context size» (poner el contexto real en el modelo o cargarlo con más)")
        print("  " + info)
    b.close()
terminar()
