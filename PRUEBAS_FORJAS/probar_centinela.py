#!/usr/bin/env python3
"""Forja Centinela: ciberseguridad defensiva de la casa. Se abre como las otras Forjas, revisa en solo lectura,
   el simulacro de robo de la llave falla, guarda el informe, las IAs la tienen en el catálogo y, si la pide
   una IA, lo que toca secretos te pregunta. Nada sale a internet. También funciona con doble clic."""
import os, sys, time, socket, subprocess, signal, urllib.request, tempfile, shutil
from playwright.sync_api import sync_playwright
from util import CASA, PF, chk, lanzar, terminar
CASA = str(CASA); PF = str(PF); TOKEN = "0a1b2c3d" * 5
s=socket.socket();s.bind(('127.0.0.1',0));P=s.getsockname()[1];s.close(); raiz=tempfile.mkdtemp()
env=dict(os.environ,NODE_ENV='production',PORT=str(P),MDV_DIR=CASA,MDV_TERMINAL_RAIZ=raiz,MDV_TERMINAL='1',MDV_TERMINAL_TOKEN=TOKEN)
srv=subprocess.Popen(['npx','tsx','server.ts'],cwd=PF,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
try:
    for _ in range(80):
        try:
            if urllib.request.urlopen(f'http://127.0.0.1:{P}/',timeout=1).status==200: break
        except Exception: time.sleep(0.5)
    with sync_playwright() as p:
        b=lanzar(p); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; avisos=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:(avisos.append(d.message),d.dismiss()))
        fuera=[]; pg.on('request',lambda r_:fuera.append(r_.url) if not r_.url.startswith(('file:','data:','blob:','http://127.0.0.1','http://localhost')) else None)
        pg.goto(f'http://127.0.0.1:{P}/mar-de-vidrio/Mar_de_Vidrio_Proyectos.html#terminal={TOKEN}'); pg.wait_for_timeout(2500); pg.keyboard.press('Escape')
        pg.wait_for_function("window.mdvTerminal && mdvTerminal.puedeEjecutar()", timeout=20000)
        pg.evaluate("""s => { const e = document.querySelector(s); const pop = e.closest('.mdv-menu-pop');
          if (pop && !pop.classList.contains('open')) { const b = pop.parentElement && pop.parentElement.querySelector('.mdv-dmenu-btn'); if (b) b.click(); }
          e.scrollIntoView({block: 'nearest'}); }""", '#tabCentinela'); pg.click('#tabCentinela'); pg.wait_for_timeout(400)
        chk('Centinela se abre desde el menú Forjas como las otras', pg.is_visible('#mdv-ce-ventana'))
        pg.click('#mdv-ce-ventana button:has-text("Revisar ahora")'); pg.wait_for_function("document.querySelector('#mdv-ce-ventana').textContent.includes('Guardar informe')",timeout=60000)
        txt=pg.inner_text('#mdv-ce-ventana')
        for t in ['Vistas previas aisladas','El Escudo reconoce lo peligroso','Defensa contra inyección','Cifrado','Simulacro de robo de la llave','Puertos abiertos','Permisos de ~/.ssh','Secretos legibles']:
            chk('Revisa: '+t, t in txt)
        chk('El simulacro NO consigue la llave', '✔ Simulacro de robo de la llave' in txt)
        chk('Lo que pide el usuario no le pregunta (es suyo)', not avisos, avisos)
        with pg.expect_download() as d: pg.click('#mdv-ce-ventana button:has-text("Guardar informe")')
        inf=open(d.value.path()).read(); chk('Guarda el informe en .md', inf.startswith('# Informe Centinela') and 'Cómo arreglarlo' in inf or '✔' in inf)
        cat=pg.evaluate("MDVForjaOro.capability('seguridad.auditar')?.capability?.id")
        chk('Las IAs la tienen en el catálogo (seguridad.auditar)', cat=='seguridad.auditar')
        pg.evaluate("wsMode='ask'")
        res=pg.evaluate("mdvForjaCentinela()")
        chk('Si la pide una IA, lo que toca secretos TE PREGUNTA', any('SECRETOS' in a for a in avisos), avisos[-2:])
        chk('…y si dices que no, no se revisa', 'No autorizado por ti' in res['informe'], res['informe'][-600:])
        chk('Nada sale a internet', not fuera, fuera[:3])
        chk('Sin errores de página', not errs, errs[:2])
        pg.close()
        pg=b.new_page(); errs2=[]; pg.on('pageerror',lambda e:errs2.append(str(e)))
        pg.goto('file://'+os.path.join(CASA,'Mar_de_Vidrio.html')); pg.wait_for_timeout(2500); pg.keyboard.press('Escape')
        res=pg.evaluate("mdvCentinela.auditar().then(x=>x.informe)")
        chk('Con doble clic también funciona (sin servidor)', 'La terminal no está conectada' in res and 'Vistas previas aisladas' in res and not errs2, (res[-400:],errs2[:2]))
        b.close()
finally:
    try: os.killpg(srv.pid,signal.SIGTERM)
    except Exception: pass
    shutil.rmtree(raiz,ignore_errors=True)
terminar()
