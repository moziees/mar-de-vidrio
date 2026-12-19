#!/usr/bin/env python3
"""Panel Proceso: enseña lo que hacen DE VERDAD los trabajos de las IAs (recibos reales de la casa),
   incluidos los rechazos con su texto exacto, y avisa de pasos dados por hechos sin evidencia."""
from playwright.sync_api import sync_playwright
from util import CASA, chk, lanzar, terminar, mostrar, pulsar

VARIANTE = (CASA / "Mar_de_Vidrio_Proyectos.html").as_uri()
TRABAJOS = """() => {
  const t = Date.now();
  jobs.unshift({id:'jA', goal:'Arreglar subtítulos del webtoon', status:'activo', turns:3, updatedAt:t,
    plan:[{text:'Leer el archivo', st:'hecho'},{text:'Parchear', st:'pendiente'}],
    agentRun:{receipts:[
      {kind:'patch', path:'publi-webtoon.js', ok:true, detail:'Parche aplicado', at:t-5000},
      {kind:'patch', path:'publi-webtoon.js', ok:false, detail:'El bloque aparece más de una vez; amplía el contexto del parche', at:t-3000},
      {kind:'pruebas', path:'proyecto', ok:true, detail:'12 pruebas superadas', at:t-1000}]}});
  jobs.unshift({id:'jB', goal:'Trabajo sin evidencia', status:'activo', turns:1, updatedAt:t,
    plan:[{text:'Todo listo', st:'hecho'}], agentRun:{receipts:[]}});
}"""

with sync_playwright() as p:
    b = lanzar(p)
    pg = b.new_page(viewport={"width": 1400, "height": 850}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(VARIANTE); pg.wait_for_timeout(1500); pg.keyboard.press("Escape")

    print("1) Sin trabajos")
    pulsar(pg, "#tabProceso"); pg.wait_for_timeout(400)
    chk("Explica qué hacer si aún no hay trabajos", "Aún no hay trabajos" in pg.inner_text("#mdv-pr-ventana"))
    pg.click("#mdv-pr-ventana [aria-label^='Cerrar']")

    print("2) Un trabajo con pasos dados por hechos y ninguna operación real")
    pg.evaluate(TRABAJOS)
    pulsar(pg, "#tabProceso"); pg.wait_for_timeout(500)
    txt = pg.inner_text("#mdv-pr-ventana")
    chk("Muestra el trabajo más reciente", "Trabajo sin evidencia" in txt)
    chk("Avisa de que hay pasos «hechos» sin operación real que lo respalde", "dados por hechos" in txt and "no consta ninguna operación real" in txt, txt[:200])

    print("3) Un trabajo con operaciones reales")
    pg.select_option("#mdv-pr-ventana select", "jA"); pg.wait_for_timeout(400)
    txt = pg.inner_text("#mdv-pr-ventana")
    chk("Cuenta lo que salió bien y lo que falló", "✔ 2 bien" in txt and "✘ 1 fallidas" in txt, txt[:160])
    chk("Enseña el rechazo REAL con su texto exacto, sin depender de lo que cuente la IA", "El bloque aparece más de una vez" in txt)
    chk("Enseña las pruebas superadas", "12 pruebas superadas" in pg.evaluate("document.querySelector('#mdv-pr-ventana').textContent"))
    chk("Este trabajo NO lleva el aviso de falta de evidencia", "dados por hechos" not in txt)

    print("4) En vivo")
    pg.evaluate("""() => { const j = jobs.find(x => x.id === 'jA'); j.agentRun.receipts.push({kind:'file', path:'nuevo.js', ok:true, detail:'Escrito', at:Date.now()}); j.updatedAt = Date.now(); }""")
    pg.wait_for_timeout(1600)
    chk("Se actualiza solo cuando llega una operación nueva", "✔ 3 bien" in pg.inner_text("#mdv-pr-ventana"))

    print("5) Ventana")
    chk("Tiene minimizar, ampliar y cerrar como las demás", all(pg.locator(f"#mdv-pr-ventana [aria-label='{a}']").count() == 1 for a in ("Minimizar", "Ampliar ventana", "Cerrar Proceso")))
    chk("Sin errores de página", not errs, errs[:2])
    b.close()
terminar()
