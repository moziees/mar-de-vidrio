"""Ejecuta el sandbox JS privado en un Chromium real, sin servidor ni proveedor."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,shutil
root=Path(__file__).resolve().parents[1]
s=(root/'fuentes/sandbox/ejecucion.js').read_text();s=s[s.index('function runJsHermetic('):s.index('function runJsSandbox(')]
worker=(root/'sandbox/ia-worker.js').read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page();requests=[];blocked=[];intercepted=[];page.on('request',lambda r:requests.append(r.url));page.on('requestfailed',lambda r:blocked.append((r.url,r.failure)));page.route('**/*',lambda r:(intercepted.append(r.request.url),r.abort()))
    page.add_script_tag(content='let SANDBOX_SRC='+json.dumps(worker)+';let aiSandboxWorker=null,aiSandboxCancel=null;let out=[];function print(x){out.push(String(x))}function fmt(x){return String(x)}function printRich(x){out.push(JSON.stringify(x))}\n'+s)
    code='if(2+3!==5)throw Error("aritmética");print("PASS real");try{await fetch("https://example.invalid/private");throw Error("red permitida")}catch(e){if(e.message==="red permitida")throw e;print("fetch bloqueado")}try{await import("https://example.invalid/private.js");throw Error("import permitido")}catch(e){if(e.message==="import permitido")throw e;print("import bloqueado")}';
    result=page.evaluate('''async code=>Promise.race([runJsHermetic(code).then(ok=>({ok,out:out.slice()})),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout prueba')),8000))])''',code)
    assert result['ok'] and all(x in result['out'] for x in ('PASS real','fetch bloqueado','import bloqueado')),result
    result=page.evaluate('''async()=>{out=[];return await runJsHermetic('p2p.send("test", "private");').then(ok=>({ok,out:out.slice()}));}''')
    assert not result['ok'],result
    assert not [r for r in intercepted if r.startswith(('http:', 'https:'))],intercepted
    assert all((r,'csp') in blocked for r in requests if r.startswith(('http:', 'https:'))),blocked
    print('PASS Chromium real: prueba JS, fetch e import dinámico bloqueados por aislamiento, P2P rechazado, ninguna salida HTTP(S); el import se deniega por CSP.')
    browser.close()
