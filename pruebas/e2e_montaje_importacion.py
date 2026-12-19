from pathlib import Path
from playwright.sync_api import sync_playwright
from bs4 import BeautifulSoup
import base64, json
r=Path(__file__).resolve().parents[1]
html=str(BeautifulSoup((r/'Mar_de_Vidrio.html').read_text(),'html.parser').find(id='montaje'))
assert html.startswith('<details')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); page=b.new_page(); errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 # Página aislada: almacenamiento simulado, descodificación de imagen real.
 page.evaluate("""()=>{const ls=new Map(), stores={estado:new Map(),medios:new Map()};Object.defineProperty(window,'localStorage',{value:{getItem:k=>ls.get(k)||null,setItem:(k,v)=>ls.set(k,String(v)),removeItem:k=>ls.delete(k)}});if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random()).slice(2);const req=v=>{const r={};setTimeout(()=>{r.result=v;r.onsuccess?.()},0);return r};const db={transaction:()=>{const tx={objectStore:n=>({get:k=>req(stores[n].get(k)),put:(v,k)=>stores[n].set(k,v),delete:k=>stores[n].delete(k)})};setTimeout(()=>tx.oncomplete?.(),30);return tx}};Object.defineProperty(window,'indexedDB',{value:{open:()=>req(db)}})}""")
 def boot():
  page.set_content('<html><body>'+html+'</body></html>');page.evaluate('window.galeriaItems=[];window.toast=()=>{};window.openPanel=()=>{};');page.add_script_tag(path=str(r/'estudios/montaje.js'));page.wait_for_function("!document.getElementById('mtProyectoImportBtn').disabled")
 boot()
 page.evaluate('''window.importarPrueba=async (id,color,missing=false,p2p=false)=>{const c=document.createElement('canvas');c.width=2;c.height=2;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,2,2);const blob=await new Promise(r=>c.toBlob(r));const p={schema:'mdv-montaje-v1',id,nombre:'Prueba '+id,creado:'2026-01-01',escenas:[{id:'mismo',archivo:'media/001-foto.png',nombre:'foto.png',dur:5}],pistas:[]};const manifest=new File([JSON.stringify(p)],'proyecto.mdvmontaje.json',{type:'application/json'});const f=new File([blob],(p2p?id+'-':'')+'001-foto.png',{type:'image/png'});return mdvMontajeImportarArchivos(missing?[manifest]:[manifest,f])};''')
 page.evaluate("importarPrueba('primero','red')"); assert page.evaluate('mdvMontajeProyectoPortable().proyecto.id')=='primero'
 assert page.evaluate("importarPrueba('fallido','blue',true).then(()=>false,()=>true)")
 assert page.evaluate('mdvMontajeProyectoPortable().proyecto.id')=='primero'
 assert page.locator('#mtProyectoNombre').input_value()=='Prueba primero'
 page.evaluate("importarPrueba('primero','blue',false,true)")
 assert page.evaluate('''async()=>{const {lista}=mdvMontajeProyectoPortable();const b=await createImageBitmap(lista[0].m.blob);const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.drawImage(b,0,0);return x.getImageData(0,0,1,1).data[2]}''')==255
 boot();page.wait_for_function("mdvMontajeProyectoPortable().lista.length===1")
 assert page.evaluate('''async()=>{const {lista}=mdvMontajeProyectoPortable();const b=await createImageBitmap(lista[0].m.blob);const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.drawImage(b,0,0);return x.getImageData(0,0,1,1).data[2]}''')==255
 assert not errs,errs
 print('OK importación fallida conserva identidad; importación P2P; reemplazo de bytes con ID idéntico; recuperación tras reinicializar con adaptador IndexedDB simulado')
 b.close()
