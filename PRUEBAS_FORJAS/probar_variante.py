#!/usr/bin/env python3
"""Mar_de_Vidrio_Proyectos.html (hoy, la puerta a la casa única Mar_de_Vidrio.html): menú limpio, Forjas colaborativas, ventanas, CalcoForge y puente de IA.
   Usa IAs simuladas: no gasta nada ni necesita claves. Abre los HTML con file:// (sin servidor)."""
from playwright.sync_api import sync_playwright
from util import CASA, chk, lanzar, terminar, mostrar, pulsar

VARIANTE = (CASA / "Mar_de_Vidrio_Proyectos.html").as_uri()
ORIGINAL = (CASA / "Mar_de_Vidrio.html").as_uri()

STUBS = """() => {
  models.push({id:'t1',name:'Ollama stub',model:'0.5b',type:'ollama',group:'local'},
              {id:'t2',name:'Gemini stub',model:'flash',type:'openai',url:'https://x'},
              {id:'t3',name:'Claude stub',model:'sonnet',type:'openai',url:'https://y'},
              {id:'t4',name:'Cuarta',model:'m',type:'openai',url:'https://z'},
              {id:'t5',name:'Quinta',model:'m',type:'openai',url:'https://w'});
  window.__prompts = [];
  window.forjaModeloActual = () => models.find(m => m.id === 't1');
  window.chatCall = async (m, msgs) => {
    window.__prompts.push({id: m.id, texto: msgs[0].content});
    if (m.id === 't2') throw new Error('cuota agotada');
    return 'Plan de ' + m.name;
  };
}"""


def abrir(b, url):
    pg = b.new_page(viewport={"width": 1400, "height": 850})
    errores = []
    pg.on("pageerror", lambda e: errores.append(str(e)))
    pg.goto(url)
    pg.wait_for_timeout(1500)
    pg.keyboard.press("Escape")
    return pg, errores


def visible(pg, id):
    return pg.evaluate(f"(()=>{{const e=document.getElementById('{id}');return !!e && !e.hidden && getComputedStyle(e).display!=='none'}})()")


with sync_playwright() as p:
    b = lanzar(p)

    print("1) Mar_de_Vidrio.html (la app buena) trae las mismas forjas que la variante")
    pg, err = abrir(b, ORIGINAL)
    nuevos = pg.evaluate("['tabOdisea','tabIliada','tabNexo','tabCalico'].filter(i=>document.getElementById(i)).length")
    chk("Mar_de_Vidrio.html tiene Odisea, Ilíada, Nexo y CalcoForge", nuevos == 4, nuevos)
    chk("Ya no hay «Forjas anteriores» ni PixelForge viejo aparte", pg.evaluate("!document.getElementById('tabForjasAntiguas') && !document.getElementById('tabPF')"))
    chk("Sin errores de página en la casa", not err, err[:2])
    pg.close()

    print("2) Menú limpio de la variante")
    pg, err = abrir(b, VARIANTE)
    menu = lambda: mostrar(pg, "#forjaBar") or pg.eval_on_selector_all("#forjaBar nav button", "els=>els.filter(e=>e.offsetParent).map(e=>e.innerText.trim())")
    FORJAS_VISIBLES = ["Videojuegos", "NarraForge", "CalcoForge", "PubliForge", "Webtoons", "Terminal", "Proceso"]
    chk("El menú muestra las forjas actualizadas (PubliForge en la misma página)", all(x in menu() for x in FORJAS_VISIBLES), menu())
    chk("Cada forja sale una sola vez en el menú", len(menu()) == len(set(menu())), menu())

    print("3) Forjas colaborativas (IAs simuladas)")
    pg.evaluate(STUBS)
    for tab, win in [("#tabOdisea", "mdv-nf-odisea"), ("#tabIliada", "mdv-nf-iliada")]:
        pg.evaluate("window.__prompts = []")
        pulsar(pg, tab); pg.wait_for_timeout(300)
        chk(f"{win} se abre", visible(pg, win))
        pg.evaluate(f"document.querySelectorAll('#{win} input[data-ia]').forEach(i=>{{if(i.checked)i.click()}})")
        for i in ["t1", "t2", "t3"]:
            pg.click(f"#{win} input[data-ia={i}]")
        pg.fill(f"#{win} textarea", "montar una exposición")
        pg.click(f'#{win} button:text-is("Generar")'); pg.wait_for_timeout(700)
        pr = pg.evaluate("window.__prompts")
        salida = pg.inner_text(f"#{win} [data-nf=salida]")
        chk(f"{win}: 3 IAs = 3 llamadas, en orden", [x["id"] for x in pr] == ["t1", "t2", "t3"], [x["id"] for x in pr])
        chk(f"{win}: la 1ª no ve aportes previos", "ya han aportado" not in pr[0]["texto"])
        chk(f"{win}: la 3ª ve lo que aportó la 1ª", "Plan de Ollama stub" in pr[2]["texto"])
        chk(f"{win}: la última pide el plan final", "plan final" in pr[2]["texto"])
        chk(f"{win}: si una falla lo dice y siguen las demás", "No respondió: cuota agotada" in salida and "Plan de Claude stub" in salida)
        pg.evaluate("window.__prompts = []")
        pg.evaluate(f"document.querySelectorAll('#{win} input[data-ia]:checked').forEach(i=>i.click())")
        pg.click(f'#{win} button:text-is("Generar")'); pg.wait_for_timeout(300)
        chk(f"{win}: sin IAs marcadas no se llama a nadie", len(pg.evaluate("window.__prompts")) == 0)
        pg.click(f"#{win} [aria-label^='Cerrar']")
    pulsar(pg, "#tabOdisea"); pg.wait_for_timeout(200)
    for i in ["t1", "t2", "t3", "t4", "t5"]:
        pg.click(f"#mdv-nf-odisea input[data-ia={i}]")
    marcadas = pg.evaluate("document.querySelectorAll('#mdv-nf-odisea input[data-ia]:checked').length")
    chk("Máximo 4 IAs a la vez", marcadas <= 4, marcadas)
    aviso = pg.inner_text("#mdv-nf-odisea [data-nf=aviso]")
    chk("El aviso dice a quién se envía y si es local o nube", "llamada" in aviso and "nube" in aviso and "local" in aviso, aviso[:80])
    pg.click("#mdv-nf-odisea [aria-label^='Cerrar']")

    print("4) Ventanas: minimizar, ampliar, restaurar, cerrar")
    pulsar(pg, "#tabNexo"); pg.wait_for_timeout(400)
    chk("Nexo abre el Nexo de la Red (como en Mar_de_Vidrio.html)", visible(pg, "sec-red") and visible(pg, "nexoEnRed"))
    pg.keyboard.press("Escape")
    for tab, win in [("#tabOdisea", "mdv-nf-odisea"), ("#tabIliada", "mdv-nf-iliada")]:
        pulsar(pg, tab); pg.wait_for_timeout(500)
        rect = lambda: pg.evaluate(f"(()=>{{const r=document.getElementById('{win}').getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}})()")
        normal = rect()
        pg.click(f"#{win} [aria-label='Ampliar ventana']"); pg.wait_for_timeout(120)
        alto = pg.evaluate("Math.round(document.getElementById('mdvMenuBar')?.getBoundingClientRect().bottom||0)")
        chk(f"{win}: ampliar ocupa toda la pantalla bajo la barra de menús", rect() == [0, alto, 1400, 850 - alto], [rect(), alto])
        pg.click(f"#{win} [aria-label='Restaurar tamaño']"); pg.wait_for_timeout(120)
        chk(f"{win}: restaurar vuelve al tamaño anterior", rect() == normal)
        pg.click(f"#{win} [aria-label='Minimizar']"); pg.wait_for_timeout(120)
        chk(f"{win}: minimizar la oculta y deja botón en el dock", (not visible(pg, win)) and pg.evaluate(f"!!document.getElementById('mini-{win}')"))
        pg.click(f"#mini-{win}"); pg.wait_for_timeout(120)
        chk(f"{win}: el dock la restaura", visible(pg, win) and not pg.evaluate(f"!!document.getElementById('mini-{win}')"))
        pg.click(f"#{win} [aria-label='Minimizar']"); pulsar(pg, tab); pg.wait_for_timeout(120)
        chk(f"{win}: reabrir desde el menú la restaura", visible(pg, win))
        pg.click(f"#{win} [aria-label^='Cerrar']"); pg.wait_for_timeout(100)
        chk(f"{win}: cerrar la oculta", not visible(pg, win))

    print("5) CalcoForge (Calco 2D de PubliForge) dentro de la misma página + puente de IA")
    pg.evaluate("window.__prompts = []")
    pulsar(pg, "#tabCalico"); pg.wait_for_timeout(3500)
    chk("Calico se abre en su ventana de forja, como las demás forjas", visible(pg, "forja-pf-calcoforge"))
    chk("Sin iframes ni pestañas: las forjas se montan en la propia página",
        pg.evaluate("!!document.querySelector('#forja-pf-calcoforge [data-forjas=raiz]')?.shadowRoot && !document.querySelector('#forja-pf-calcoforge iframe')")
        and len(pg.context.pages) == 1)
    motor = pg.evaluate("document.querySelector('#forja-pf-calcoforge [data-forjas=raiz]').shadowRoot.textContent")
    chk("La IA de Calco es tu modelo activo de Mar de Vidrio (sin «Multi-IA» ni «Gemini #1» propios de PubliForge)",
        ("sin modelo activo" in (motor or "") or (pg.evaluate("__MDV_FORJAS__.modeloActivo()") or "@@") in (motor or ""))
        and "Multi-IA" not in (motor or "") and "Gemini #1" not in (motor or ""))
    pg.fill("#forja-pf-calcoforge input[placeholder*='Tema del episodio']", "prueba")
    pg.click("#forja-pf-calcoforge >> text=Nuevo Episodio"); pg.wait_for_timeout(1200)
    chk("La petición de IA de Calico llega al modelo activo de la casa", len(pg.evaluate("window.__prompts")) == 1)
    chk("Calico avisa a qué modelo fue la petición", "Petición enviada a" in pg.inner_text("#forja-pf-calcoforge [data-forjas=estado]"))
    chk("Sin errores de página en la variante", not err, err[:3])
    b.close()
terminar()
