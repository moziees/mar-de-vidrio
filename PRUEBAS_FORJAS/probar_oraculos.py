"""Oráculos en el navegador de verdad: una tirada se pasa a audio (WAV), imagen y vídeo (MP4)
con los motores de la casa, y todo queda en la Galería. La IA de texto se sustituye por respuestas
fijas (aquí no hay claves); voz, imagen y vídeo son los reales de la app."""
import http.server, threading, functools, socket
from playwright.sync_api import sync_playwright
from util import CASA, chk, lanzar, terminar

with socket.socket() as s:
    s.bind(("127.0.0.1", 0)); PUERTO = s.getsockname()[1]
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PUERTO), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(CASA)))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()

with sync_playwright() as p:
    nav = lanzar(p)
    pg = nav.new_page(accept_downloads=True)
    errores = []
    pg.on("pageerror", lambda e: errores.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PUERTO}/Mar_de_Vidrio.html", wait_until="load")
    pg.wait_for_function("typeof oracleLaunch==='function' && typeof DECKS==='object'", timeout=60000)
    print("1) Tirada")
    n = pg.evaluate("""() => {
      window.__guardado = [];
      const g = galGuardar; galGuardar = async it => { window.__guardado.push({kind: it.kind, size: it.blob && it.blob.size, nombre: it.nombre}); return g(it); };
      downloadBlob = () => {};
      generateGlobalInterpretation = async () => { oracle.globalInterp = 'Una lectura de prueba: el camino se abre.'; };
      generateDeckSummaries = async () => { oracle.deckSummaries = {}; };
      oracle.deck = Object.keys(DECKS).find(k => DECKS[k].cards && DECKS[k].cards.length >= 3);
      oracle.type = 3; oracleLaunch(); return oracle.cards.length; }""")
    chk("La tirada saca 3 cartas", n == 3, n)
    print("2) Imagen de una carta (motor de imagen de la casa)")
    img = pg.evaluate("""async () => { const b = await oracleGenImage(cardToImgPrompt(oracle.cards[0]), new AbortController().signal);
      return {tipo: b && b.type, size: b && b.size}; }""")
    chk("Sale una imagen", bool(img and img.get("size", 0) > 1000 and str(img.get("tipo", "")).startswith("image/")), img)
    print("3) Audio completo (WAV) con la voz de la casa")
    pg.evaluate("oracleExportWav()")
    pg.wait_for_function("window.__guardado.some(x => x.kind==='audio')", timeout=240000)
    wav = pg.evaluate("window.__guardado.find(x => x.kind==='audio')")
    chk("WAV guardado en la Galería", wav["size"] > 20000, wav)
    motor = pg.evaluate("globalThis._mdvUltimoMotorVoz || ''")
    print("   voz usada:", motor, "(sin internet aquí: MMS no se puede descargar)")
    print("4) Vídeo (MP4) con imágenes y narración")
    pg.evaluate("oracleExportVideo()")
    pg.wait_for_function("window.__guardado.some(x => x.kind==='video')", timeout=400000)
    mp4 = pg.evaluate("window.__guardado.find(x => x.kind==='video')")
    chk("MP4 guardado en la Galería", mp4["size"] > 20000, mp4)
    chk("Sin errores de página", not errores, errores[:3])
    nav.close()
srv.shutdown()
terminar()
