#!/usr/bin/env python3
"""Prueba del cargador real de módulos en el worker de Mar de Vidrio, sin red ni proveedor."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil, os
root=Path(__file__).resolve().parents[1]
source=(root/'fuentes/workspace/agente.js').read_text(encoding='utf-8')
source=source[source.index('async function mdvAutonomyTestBundle('):source.index('async function mdvAutonomyApply(')]
worker=(root/'sandbox/ia-worker.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    exe=os.environ.get('MDV_CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome')
    browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],**({'executable_path':exe} if exe else {}))
    page=browser.new_page();page.route('**/*',lambda route:route.abort())
    page.add_script_tag(content=source)
    results=page.evaluate('''async(workerSource)=>{
      globalThis.wsCleanPath=p=>p;
      globalThis.wsRead=async p=>files[p];
      const files={'src/math.cjs':'exports.suma=(a,b)=>a-b;', 'test/math.cjs':'const {suma}=require("../src/math.cjs");if(suma(2,3)!==5)throw Error("incorrecto");console.log("PASS módulos");'};
      const run=async()=>{
        const {code}=await mdvAutonomyTestBundle({lang:'js',files:Object.keys(files),entry:'test/math.cjs'},()=>{});
        return await new Promise((resolve,reject)=>{
          const url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));const w=new Worker(url);const out=[];
          const timer=setTimeout(()=>{w.terminate();URL.revokeObjectURL(url);reject(Error('timeout'));},10000);
          w.onerror=e=>{clearTimeout(timer);w.terminate();URL.revokeObjectURL(url);reject(Error(e.message));};
          w.onmessage=({data})=>{if(data.type==='ready')w.postMessage({type:'run',code});else if(data.type==='print')out.push(...data.args);else if(data.type==='done'){clearTimeout(timer);w.terminate();URL.revokeObjectURL(url);resolve({ok:data.ok,out});}};
        });
      };
      const before=await run();files['src/math.cjs']='exports.suma=(a,b)=>a+b;';const after=await run();return {before,after};
    }''',worker)
    assert results['before']['ok'] is False and 'incorrecto' in str(results['before']['out']),results
    assert results['after']['ok'] is True and 'PASS módulos' in str(results['after']['out']),results
    print('OK worker real Chromium: dependencias relativas, fallo y corrección comprobados sin red')
    browser.close()
