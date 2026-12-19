#!/usr/bin/env python3
"""Ejecuta el documento y sus scripts en Chromium sin navegación ni red.
El almacenamiento de origen se simula; no certifica persistencia IndexedDB real.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from bs4 import BeautifulSoup
import os, shutil
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'Mar_de_Vidrio.html').read_text(encoding='utf-8'),'html.parser')
scripts=[]
for s in soup.find_all('script'):
    if s.get('type','') not in ('','text/javascript','application/javascript','module'): continue
    src=s.get('src')
    scripts.append((src or 'inline',(root/src).read_text(encoding='utf-8') if src else (s.string or s.get_text())))
    s.decompose()
with sync_playwright() as p:
    exe=os.environ.get('MDV_CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome')
    kwargs={'executable_path':exe} if exe else {}
    b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],**kwargs)
    page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort())
    page.evaluate('''()=>{for(const n of ['localStorage','sessionStorage']){let m=new Map();Object.defineProperty(window,n,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size}}})}Object.defineProperty(crypto,'randomUUID',{value:undefined,configurable:true})}''')
    page.set_content(str(soup),wait_until='domcontentloaded',timeout=20000)
    for name,code in scripts: page.add_script_tag(content=code)
    page.wait_for_function("typeof mdvMontajeProyectoPortable==='function' && !document.getElementById('mtProyectoImportBtn').disabled")
    assert page.locator('[data-forge-example]').count()==13
    assert not errors,errors
    print('OK inicialización HTML completo y scripts; 13 paneles de ejemplos; compositor sin randomUUID')
    result=page.evaluate('''async()=>{
      const persisted=new Map();galIdbPut=async it=>{persisted.set(it.uid,structuredClone(it))};
      document.getElementById('mfTema').value='Taller de prueba';document.getElementById('mfPublico').value='Creadores';document.getElementById('mfPasos').value='Diseñar\\nConstruir';mfGenerar();
      const motor=await mfGaleria();
      document.getElementById('ofTitulo').value='Documento de prueba';document.getElementById('ofCuerpo').value='Texto de prueba';const oficio=await ofGaleria();
      const c=document.createElement('canvas');c.width=c.height=2;const blob=await new Promise(r=>c.toBlob(r));const foto=await galGuardar({kind:'image',blob,nombre:'prueba.png'});
      await montarDesdeGaleria(foto.uid);const montaje=mdvMontajeProyectoPortable();
      return {ids:[motor.uid,oficio.uid,foto.uid],motor:(await motor.blob.text()).includes('Construir'),oficio:JSON.parse(await oficio.blob.text()).cuerpo==='Texto de prueba',guardados:persisted.size,temporal:[motor,oficio,foto].some(x=>x.temporal),montaje:montaje.lista.some(x=>x.m.origen?.uid===foto.uid)};
    }''')
    import re
    assert len(set(result['ids']))==3 and all(re.fullmatch(r'[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}',i) for i in result['ids']),result
    assert result['motor'] and result['oficio'] and result['guardados']==3 and not result['temporal'] and result['montaje'],result
    assert not errors,errors
    print('OK MotorForge → HTML → Galería; OficioForge → JSON → Galería; PNG → Galería → Montaje; tres UUID válidos; persistencia simulada')
    b.close()
