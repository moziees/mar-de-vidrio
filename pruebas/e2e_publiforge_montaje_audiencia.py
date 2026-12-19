from pathlib import Path
from playwright.sync_api import sync_playwright
r=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content('<html><body></body></html>');page.add_script_tag(path=str(r/'estudios/ejemplos-forjas.js'));page.add_script_tag(path=str(r/'estudios/publi-webtoon.js'));page.evaluate("MDVMediaForge.open('publiforge')")
 f=page.locator('.mdv-media-forge[aria-label="PubliForge"]');f.locator('[data-f=example]').select_option('2');f.locator('[data-a=example]').click();assert f.locator('[data-f=scene]').input_value()=='presentador';assert f.locator('[data-f=font]').input_value()=='grotesca';before=f.locator('[data-f=slides] button').count();assert before==4
 # Compare actual rendered pixels of the new scene and original static mode.
 canvas=f.locator('canvas');with_avatar=canvas.evaluate('(c)=>c.toDataURL()');f.locator('[data-f=scene]').select_option('none');assert canvas.evaluate('(c)=>c.toDataURL()')!=with_avatar;f.locator('[data-f=scene]').select_option('presentador')
 f.locator('.mf-audience > summary').click();f.locator('[data-q=history] > details > summary').first.click();f.get_by_role('button',name='Añadir pregunta y respuesta al montaje').first.click();assert f.locator('[data-f=slides] button').count()==before+2
 f.locator('[data-q=montageAll]').click();assert f.locator('[data-f=slides] button').count()==before+24;f.locator('[data-q=montageAll]').click();assert f.locator('[data-f=slides] button').count()==before+24;assert '12 respuestas' in f.locator('[data-q=count]').inner_text();assert '58 entradas' in f.locator('[data-q=count]').inner_text()
 # Original controls remain usable.
 f.locator('[data-f=scene]').select_option('3d');f.locator('[data-f=scene]').select_option('2d');f.locator('[data-f=scene]').select_option('none');assert not errs,errs
 print('OK Chromium: avatar renderizado, montaje individual y completo, sin duplicados, memoria y modos anteriores conservados');b.close()
