from pathlib import Path
from playwright.sync_api import sync_playwright
r=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); page=b.new_page(); errs=[];page.on('pageerror',lambda e:errs.append(str(e))); page.set_content('<html><body>'+''.join('<div id="'+i+'"></div>' for i in ['vgRaiz','nfRaiz','tfRaiz','mfRaiz','ofRaiz','mdRaiz','ojosRaiz','fgRaiz','pxRaiz','mzRaiz','pfRaiz','ufRaiz'])+'</body></html>');page.add_script_tag(path=str(r/'estudios/ejemplos-forjas.js'));page.add_script_tag(path=str(r/'estudios/publi-webtoon.js')); assert page.locator('[data-forge-example]').count()==12
 page.evaluate("MDVMediaForge.open('publiforge')"); f=page.locator('.mdv-media-forge[aria-label="PubliForge"]');f.locator('[data-a=example]').click();assert 'bicicletas' in f.locator('[data-b=tema]').input_value().lower();assert f.locator('[data-f=slides] button').count()==10;f.locator('[data-f=originals] summary').click();page.wait_for_function("document.querySelectorAll('[data-f=originals] img').length===10")
 f.locator('[data-f=example]').select_option('1');f.locator('[data-a=example]').click();assert 'café' in f.locator('[data-b=tema]').input_value().lower();assert 'café' in f.locator('[data-f=text]').input_value().lower()
 page.evaluate("MDVMediaForge.open('webtoon')");w=page.locator('.mdv-media-forge[aria-label="Webtoons"]');w.locator('[data-a=example]').click();assert w.locator('[data-f=slides] button').count()==4
 assert not errs,errs;print('OK Chromium aislado: selección bicicleta, café, Webtoon; 13 paneles de ejemplos y 10 referencias PNG.');b.close()
