from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
# In a genuine browser origin: no mocked IndexedDB and no provider calls.
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page()
    page.route('https://ser-time.local/**',lambda route:route.fulfill(status=200,content_type='text/html',body='<html><body></body></html>'))
    page.goto('https://ser-time.local/')
    page.add_script_tag(path=str(root/'core/ser-time.js'))
    assert page.evaluate('''async()=>{const t=MDVSERTime;await t.ready;await t.recordShared('motores.codigo',{kind:'forja',ok:false});await t.recordShared('motores.codigo',{kind:'forja',ok:true});await t.recordShared('motores.codigo',{kind:'forja',ok:true,changed:false});const e=await t.exportShared();return e.events.length===3&&e.summary.global.resistance===0&&e.summary.global.loss===0&&e.summary.global.useful===1&&e.summary.global.recoveries===0}''')
    assert page.evaluate('''async()=>{const t=MDVSERTime;const r=(escala,S,I,R)=>t.recordScale({escala,unidad:'unidad explícita de prueba',S,I,R,D:0,evidencia:'prueba de comunicación '+escala});await r('Mente',10,4,2);await r('Individuo',30,5,1);await r('Grupo',100,20,5);await r('Global',500,50,20);await r('Grupo',115,10,2);await r('Individuo',34,3,1);await r('Mente',12,4,1);const f=t.fractalContext();return f.Mente.estado.S_t1===15&&f.Mente.estado.recibe.Individuo.S_t1===36&&f.Grupo.estado.recibe.Global.S_t1===530}''')
    page.reload()
    page.add_script_tag(path=str(root/'core/ser-time.js'))
    assert page.evaluate('''async()=>{await MDVSERTime.ready;const e=await MDVSERTime.exportShared();return e.events.length===10&&MDVSERTime.status().summary.global.t===1&&MDVSERTime.fractalContext().Mente.estado.S_t1===15&&MDVSERTime.fractalContext().Mente.estado.recibe.Individuo.S_t1===36}''')
    print('SER/TIME: IndexedDB real, transacciones, exportación y reapertura de sesión OK')
    browser.close()
