"""El chat contesta nada más abrir la app, sin meter claves ni elegir motor: «Automático · gratis»
queda activo y responde. Aquí no hay salida a internet, así que la respuesta del servicio gratis se
simula en la red (la app hace su petición real; solo la contestación es de prueba)."""
import http.server, threading, functools, socket, json
from playwright.sync_api import sync_playwright
from util import CASA, chk, lanzar, terminar

with socket.socket() as s:
    s.bind(("127.0.0.1", 0)); PUERTO = s.getsockname()[1]
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PUERTO), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(CASA)))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()

pedidas = []
def falso(route):
    pedidas.append(route.request.url)
    route.fulfill(status=200, content_type="application/json",
                  body=json.dumps({"choices": [{"message": {"role": "assistant", "content": "Hola, te escucho."}}]}))

with sync_playwright() as p:
    nav = lanzar(p)
    pg = nav.new_page()
    pg.route("https://text.pollinations.ai/**", falso)
    pg.goto(f"http://127.0.0.1:{PUERTO}/Mar_de_Vidrio.html", wait_until="load")
    pg.wait_for_function("typeof getActive==='function'", timeout=60000)
    pg.wait_for_timeout(1500)
    print("1) Motor al arrancar, sin tocar nada")
    act = pg.evaluate("(getActive()||{}).id || ''")
    chk("«Automático · gratis» activo", act == "autofree", act)
    print("2) Escribir y enviar")
    pg.fill("#chatInput", "hola")
    pg.evaluate("sendMessage()")
    try:
        pg.wait_for_function("[...document.querySelectorAll('.msg-content')].some(e => e.innerText.includes('te escucho'))", timeout=90000)
        ok = True
    except Exception:
        ok = False
    chk("La IA contesta en el chat", ok, pg.evaluate("[...document.querySelectorAll('.msg-content')].map(e=>e.innerText).slice(-2)"))
    chk("Pidió al servicio gratis", bool(pedidas), pedidas[:2])
    nav.close()
srv.shutdown()
terminar()
