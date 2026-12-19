#!/usr/bin/env python3
"""Ejecuta el compilador real del paquete y su salida en el sandbox, sin red."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil, os, hashlib, base64, json
r=Path(__file__).resolve().parents[1]
carrier=(r/'vendor/esbuild/esbuild-wasm-bytes.js').read_text()
chunks=json.loads(carrier[carrier.index('['):carrier.rindex(']')+1].replace(',\n]', '\n]'))
wasm=b''.join(base64.b64decode(c) for c in chunks)
assert len(wasm)==13940120 and wasm[:4]==b'\0asm'
source=(r/'fuentes/workspace/agente.js').read_text()
source=source[source.index('async function mdvAutonomyTestBundle('):source.index('async function mdvAutonomyApply(')]
worker=(r/'sandbox/ia-worker.js').read_text()
with sync_playwright() as p:
    exe=os.environ.get('MDV_CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome')
    browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],**({'executable_path':exe} if exe else {}))
    page=browser.new_page();page.route('**/*',lambda route:route.abort())
    for path in ['vendor/esbuild/browser.min.js','vendor/esbuild/esbuild-wasm-bytes.js','fuentes/sandbox/compilador.js']:
        page.add_script_tag(path=str(r/path))
    page.add_script_tag(content=source)
    results=page.evaluate('''async(workerSource)=>{
      globalThis.wsCleanPath=p=>p;
      globalThis.wsRead=async p=>files[p];
      const files={'src/math.ts':'export const suma=(a:number,b:number):number=>a-b;', 'test/main.ts':'import {suma} from "../src/math"; import data from "../data.json"; import {doble} from "util-local"; if(doble(suma(2,3))!==data.expected)throw Error("resultado incorrecto"); console.log("PASS TS/ESM/JSON/paquete");', 'data.json':'{"expected":10}', 'sin-usar.ts':'throw Error("no se importa");', 'node_modules/util-local/package.json':'{"main":"index.js"}', 'node_modules/util-local/index.js':'exports.doble=x=>x*2;'};
      const run=async()=>{
        const {code,testedFiles}=await mdvAutonomyTestBundle({lang:'ts',files:Object.keys(files),entry:'test/main.ts'},()=>{});
        if(testedFiles.length!==5||testedFiles.includes('sin-usar.ts'))throw Error('Inventario incompleto');
        return await new Promise((resolve,reject)=>{
          const url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));const w=new Worker(url);const out=[];
          const timer=setTimeout(()=>{w.terminate();URL.revokeObjectURL(url);reject(Error('timeout de prueba'));},30000);
          w.onerror=e=>{clearTimeout(timer);w.terminate();URL.revokeObjectURL(url);reject(Error(e.message));};
          w.onmessage=({data})=>{if(data.type==='ready')w.postMessage({type:'run',code});else if(data.type==='print')out.push(...data.args);else if(data.type==='done'){clearTimeout(timer);w.terminate();URL.revokeObjectURL(url);resolve({ok:data.ok,out});}};
        });
      };
      const before=await run();files['src/math.ts']='export const suma=(a:number,b:number):number=>a+b;';const after=await run();
      let missing=false;delete files['node_modules/util-local/index.js'];try{await run()}catch(e){missing=String(e).includes('Dependencia no incluida')}
      let invalid=false;try{await mdvCompileTs('const x: =','x.ts')}catch(e){invalid=true}
      return {before,after,missing,invalid,version:esbuild.version};
    }''',worker)
    assert results['before']['ok'] is False and 'resultado incorrecto' in str(results['before']['out']),results
    assert results['after']['ok'] is True and 'PASS TS/ESM/JSON/paquete' in str(results['after']['out']),results
    assert results['missing'] and results['invalid'] and results['version']=='0.28.1',results
    print('OK esbuild WASM real; compilación TS/ESM/JSON/CommonJS, paquete local, fallo, corrección y dependencias ausentes; SHA256 '+hashlib.sha256(wasm).hexdigest())
    browser.close()
