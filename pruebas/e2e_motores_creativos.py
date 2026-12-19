from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse,unquote
import json,mimetypes,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); page=b.new_page(); errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 def route(r):
  u=urlparse(r.request.url)
  if u.hostname!='mdv.local':return r.abort()
  f=(root/unquote(u.path.lstrip('/'))).resolve()
  if f.is_file() and root.resolve() in f.parents:return r.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
  return r.fulfill(status=404,body='not found')
 page.route('**/*',route);page.set_content('<html><head><base href="https://mdv.local/"></head><body></body></html>')
 for name in ['core/motores-catalogo.js','core/motores.js','forjas/contrato-oro.js']:page.add_script_tag(content=(root/name).read_text())
 page.evaluate('''()=>{globalThis.saved=new Map();globalThis.galGuardar=async x=>{saved.set(x.nombre,x.blob);return {uid:x.nombre,temporal:false}};}''')
 def run(id,inp):return json.loads(page.evaluate('''async ([id,input])=>MDVForjaOro.directRun({id,input})''',[id,inp]))
 def content(name):return page.evaluate('''async n=>saved.get(n).text()''',name)
 out=run('motores.markdown',{'source':'# Manual\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n<script>alert(1)</script>\n\n[mal](javascript:alert(1))','title':'Manual'});assert out['nombre']=='documento.html';doc=content('documento.html');assert '<table>' in doc and '<script>' not in doc and 'href="javascript:' not in doc;print('Markdown HTML tabla, escape de HTML y vínculos activos',flush=True)
 out=run('motores.formula',{'tex':r'\int_0^1 x^2\,dx=\frac{1}{3}'});svg=content('formula.svg');root_svg=ET.fromstring(svg);assert root_svg.tag.endswith('svg') and len(list(root_svg.iter()))>10;print('MathJax SVG vectorial real',len(svg),flush=True)
 for lang in ['javascript','python','typescript','json','sql','markdown','yaml','bash','c','cpp','java','rust','go']:
  run('motores.resaltar',{'source':'print("x") // <script>','language':lang});code=content('codigo.html');assert 'class="language-'+lang+'"' in code and '<script>' not in code
 print('Prism: 13 gramáticas cargadas localmente',flush=True)
 run('motores.editar',{'source':'const editable=42;','filename':'test.js'});assert content('test.js')=='const editable=42;'
 out=run('motores.mapa_fuente',{'filename':'bundle.js','mappings':[{'generated':{'line':1,'column':0},'original':{'line':4,'column':2},'source':'src/main.js','name':'suma'}]});mapped=run('motores.mapa_fuente',{'map':out['map'],'positions':[{'line':1,'column':0}]});assert mapped['positions'][0]['original']=={'source':'src/main.js','line':4,'column':2,'name':'suma'};print('Source-map: generación y consulta inversa exactas',flush=True)
 out=run('motores.animacion',{'scene':{'width':400,'height':240,'layers':[{'text':'motor','keyframes':{'x':[0,120]},'duration':0.8}]}});doc=content('animacion.html');anim=b.new_page();anim.route('**/*',lambda r:r.abort());anim.on('pageerror',lambda e:errs.append(str(e)));anim.set_content(doc);anim.click('#play');anim.wait_for_timeout(250);before=anim.locator('#stage div').evaluate('el=>el.getBoundingClientRect().x');anim.wait_for_timeout(300);after=anim.locator('#stage div').evaluate('el=>el.getBoundingClientRect().x');assert after>before+5,(before,after);anim.click('#pause');anim.wait_for_timeout(100);paused=anim.locator('#stage div').evaluate('el=>el.getBoundingClientRect().x');anim.wait_for_timeout(150);assert abs(anim.locator('#stage div').evaluate('el=>el.getBoundingClientRect().x')-paused)<1;anim.click('#resume');anim.wait_for_timeout(350);assert anim.locator('#stage div').evaluate('el=>el.getBoundingClientRect().x')>paused;print('Motion: animación HTML real sin red y pausa/reanudación',flush=True)
 print('Errores de navegador',errs,flush=True);assert not errs;b.close()
