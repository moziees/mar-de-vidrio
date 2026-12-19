from pathlib import Path
from playwright.sync_api import sync_playwright
from bs4 import BeautifulSoup
from urllib.parse import urlparse,unquote
import json,mimetypes
root=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((root/'Mar_de_Vidrio.html').read_text(),'html.parser'); scripts=[]
for s in soup.find_all('script'):
 src=s.get('src'); typ=s.get('type','')
 if typ not in ('','text/javascript','application/javascript','module'):continue
 scripts.append((src or 'inline',(root/src).read_text() if src else s.string or s.get_text()));s.decompose()
soup.head.insert(0,soup.new_tag('base',href='https://mdv.local/'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); page=b.new_page(); errs=[]; page.on('pageerror',lambda e:errs.append(str(e)))
 def route(r):
  u=urlparse(r.request.url)
  if u.hostname!='mdv.local':return r.abort()
  f=(root/unquote(u.path.lstrip('/'))).resolve()
  if f.is_file() and root.resolve() in f.parents:return r.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
  return r.fulfill(status=404,body='not found')
 page.route('**/*',route)
 page.evaluate('''()=>{for(const n of ['localStorage','sessionStorage']){let m=new Map();Object.defineProperty(window,n,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size}}})}}''')
 page.set_content(str(soup),wait_until='domcontentloaded',timeout=20000)
 for name,code in scripts:
  old=len(errs)
  page.add_script_tag(content=code)
  if len(errs)>old:print('PAGE',name,errs[old:],flush=True)
 page.evaluate('''()=>{globalThis.saved=new Map();globalThis.galGuardar=async x=>{saved.set(x.nombre,x.blob);return {uid:x.nombre,temporal:false}};}''')
 page.evaluate("document.getElementById('engineModal').classList.remove('open');document.getElementById('engineModal').hidden=true")
 for slug in ['decimal','fracciones','javascript','typescript','sintaxis','protobuf','presentaciones','graficos','compilacion','documentos','formulas','resaltado','editor','mapa-fuente','animacion','react','css']:
  page.evaluate('(slug)=>abrirModuloSocial("forja-"+slug)',slug)
  panel=page.locator('#motor-forja-'+slug);assert panel.is_visible(),slug
  if slug=='editor':
   panel.get_by_role('button',name='Editor avanzado',exact=True).evaluate('b=>b.click()');panel.locator('.CodeMirror').wait_for(state='visible',timeout=12000)
   page.evaluate("document.querySelector('#motor-forja-editor .CodeMirror').CodeMirror.setValue('const editable = 42;')")
  panel.get_by_role('button',name='Ejecutar',exact=True).evaluate("b=>b.click()")
  panel.locator('[role=status]').wait_for(state='visible');page.wait_for_function('slug=>document.querySelector("#motor-forja-"+slug+" [role=status]").textContent==="Operación completada"',arg=slug,timeout=15000)
  out=json.loads(panel.locator('pre[aria-label="Resultado de la forja"]').text_content()); print(slug,str(out)[:250],flush=True)
  page.evaluate('(slug)=>ocultarModuloSocial("forja-"+slug,true)',slug);assert not panel.is_visible()
  page.evaluate('(slug)=>abrirModuloSocial("forja-"+slug)',slug);assert panel.is_visible() and json.loads(panel.locator('pre[aria-label="Resultado de la forja"]').text_content())==out
  page.evaluate('(slug)=>ocultarModuloSocial("forja-"+slug,false)',slug)
 assert page.evaluate("async()=>saved.get('programa.js').text()")=='const editable = 42;'
 html=page.evaluate("async()=>saved.get('aplicacion-react.html').text()");app=b.new_page();app.route('**/*',lambda r:r.abort());app.on('pageerror',lambda e:errs.append(str(e)));app.set_content(html);app.get_by_role('button',name='Sumar').click();assert app.get_by_text('Contador: 1').is_visible();print('React multifichero: interacción real sin red',flush=True)
 css=page.evaluate("async()=>saved.get('estilo.css').text()");assert 'color:#147d99' in css and 'margin-inline-start:2px' in css and 'zoom' not in css;print('PostCSS: AST transformado y exportado',flush=True)
 print('errors',errs,flush=True);assert not errs
 b.close()
