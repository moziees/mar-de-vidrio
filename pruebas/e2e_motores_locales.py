from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,zipfile,io,json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); page=b.new_page(); errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 def route(r):
  from urllib.parse import urlparse,unquote
  u=urlparse(r.request.url)
  if u.hostname!='mdv.local':return r.abort()
  f=root/unquote(u.path.lstrip('/'))
  if f.is_file():return r.fulfill(path=str(f),content_type='application/javascript' if f.suffix=='.js' else 'application/octet-stream')
  return r.fulfill(content_type='text/html',body='<html><head></head><body></body></html>')
 page.route('**/*',route)
 page.set_content('<html><head><base href="https://mdv.local/"></head><body></body></html>')
 for name in ['core/motores-catalogo.js','core/motores.js','forjas/contrato-oro.js']:page.add_script_tag(content=(root/name).read_text())
 page.evaluate('''()=>{globalThis.saved=new Map();globalThis.galGuardar=async x=>{saved.set(x.nombre,x.blob);return {uid:x.nombre,temporal:false}};}''')
 def run(id,inp):return json.loads(page.evaluate('''async ([id,input])=>MDVForjaOro.directRun({id,input})''',[id,inp]))
 for i,v in [('motores.calculo',{'engine':'bignumber','op':'add','a':'9007199254740993','b':'0.01'}),('motores.calculo',{'engine':'fraction','op':'add','a':'1/3','b':'1/6'}),('motores.codigo',{'source':'const foo = ;','filename':'test.js'}),('motores.codigo',{'source':'const x: number = 42;','filename':'test.ts'}),('motores.arbol',{'source':'function hello() {return 1;}','query':'(function_declaration name: (identifier) @name)'}),('motores.protobuf',{'schema':'syntax="proto3"; message Demo {string name=1; int32 n=2;}','type':'Demo','data':{'name':'hola','n':4}}),('motores.presentacion',{'slides':[{'title':'Prueba','text':'Texto verificable'}]}),('motores.grafico',{'data':[{'x':[1,2],'y':[3,4],'type':'bar'}]})]:
  out=run(i,v); print(i,str(out)[:400],flush=True)
  if i=='motores.calculo':assert out['result'] in ('9007199254740993.01','1/2')
  if i=='motores.codigo':assert out['ok']==v['filename'].endswith('.ts')
  if i=='motores.arbol':assert out['ok'] and out['captures'][0]['text']=='hello'
  if i=='motores.protobuf':assert out['decoded']==v['data']
 data=page.evaluate('''async()=>Array.from(new Uint8Array(await saved.get('presentacion.pptx').arrayBuffer()))''');z=zipfile.ZipFile(io.BytesIO(bytes(data)));assert 'Texto verificable' in z.read('ppt/slides/slide1.xml').decode();assert z.testzip() is None
 html=page.evaluate('''async()=>saved.get('grafico.html').text()''');assert 'Plotly.newPlot' in html and len(html)>4_000_000
 # The standalone chart must render with all network requests denied.
 chart=b.new_page();chart.route('**/*',lambda r:r.abort());chart.set_content(html,wait_until='load',timeout=20000);chart.wait_for_selector('.barlayer .point',timeout=10000);print('PPTX ZIP real y gráfico Plotly renderizado sin red',flush=True)
 print('Errores de navegador:',errs);assert not errs
 b.close()
