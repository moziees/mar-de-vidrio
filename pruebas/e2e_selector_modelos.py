#!/usr/bin/env python3
"""Popup real y CSS de la entrega en Chromium; API del motor simulada.
Comprueba selección del disco, diseño, registro y activación; no inferencia.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from html.parser import HTMLParser
import hashlib, os, shutil, json

root=Path(__file__).resolve().parents[1]
code=(root/'fuentes/core/chat-base.js').read_text()
html=(root/'Mar_de_Vidrio.html').read_text()
class Styles(HTMLParser):
    def __init__(self):super().__init__();self.styles=[];self.on=False
    def handle_starttag(self,tag,attrs):
        if tag=='style':self.on=True;self.styles.append('')
    def handle_endtag(self,tag):
        if tag=='style':self.on=False
    def handle_data(self,data):
        if self.on:self.styles[-1]+=data
styles=Styles();styles.feed(html)
start=html.index('<div class="engine-modal" id="engineModal">')
end=html.index('<script id="srcSH"',start)
fragment=html[start:end]
parts=[code[code.index('function renderEngineList(){'):code.index('function mdvMiniMaxHost(')],code[code.index('function selectEngine('):code.index('function keyProviderMismatch(')],code[code.index('function useSelected(){'):code.index('function openEngineModal(){')],code[code.index('let mdvModelFolder='):code.index('/* Detección de servidores locales')]]
fixture=b'GGUF'+bytes(range(256))*6
expected='sha256:'+hashlib.sha256(fixture).hexdigest()
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    files=Path(tmp)/'IAS KLOCALS';files.mkdir();(files/'sub').mkdir()
    name='SmolLM2-1.7B-Instruct-Q6_K_L.gguf'
    (files/name).write_bytes(fixture);(files/'sub'/'pytorch_model.bin').write_bytes(b'fixture')
    (files/'sub'/'a.onnx').write_bytes(b'fixture');(files/'LFM2.5-350M-Q4_K_M.gguf').write_bytes(b'GGUF2')
    (files/'LFM-V4.gguf').write_bytes(b'GGUF3');(files/'LFM-V5.gguf').write_bytes(b'GGUF4')
    (files/'modelo-muy-largo-con-nombre-largo-para-probar-la-fila-del-selector.gguf').write_bytes(b'GGUF5')
    (files/'no-modelo.txt').write_text('no es un modelo')
    browser=pw.chromium.launch(executable_path=os.environ.get('MDV_CHROMIUM') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1366,'height':648});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(7000)
    page.route('**/*',lambda r:r.abort())
    page.set_content('<style>'+ '\n'.join(styles.styles)+'</style>'+fragment)
    page.add_script_tag(content='''
const LOCAL_ENGINES=[{id:'ollama',name:'Ollama',base:'http://localhost:11434',type:'ollama'},{id:'llamacpp',name:'llama.cpp',base:'http://localhost:8080',type:'openai'}];
let tags=Array.from({length:20},(_,i)=>({name:'modelo:'+i,size:229000000}));
const localScan={ollama:{status:'ok',models:tags.map(x=>({id:x.name,size:x.size}))},llamacpp:{status:'ok',models:[{id:'a.onnx'}]}};
let models=[...tags.map(x=>({id:x.name,engine:'ollama',model:x.name,_st:'ok',auto:true})),{id:'a',engine:'llamacpp',model:'a.onnx',_st:'ok',auto:true}];
let openEngineId='ollama',modalEngine='ollama',modalModel='',scanPromise=null;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),escA=s=>esc(s).replace(/'/g,'&#39;');
const engineCatalog=()=>LOCAL_ENGINES.map(x=>({...x,group:'local'})),statusOf=e=>({cls:'ok',label:'en línea',count:localScan[e.id].models.length});
const engineIcon=s=>s[0],fmtSize=n=>String(n)+' B',toast=s=>window.notice=s,getActive=()=>null;
const mdvEnginePrefsKey=()=>'',maxTokensOf=()=>0,numCtxOf=()=>0;
function renderOllamaCatalog(){} function activate(m){window.selectedModel=m.model;}
async function probeEngine(e){localScan[e.id]={status:'ok',models:tags.map(x=>({id:x.name,size:x.size}))};}
function rebuildLocalEntries(){models.push(...tags.map(x=>({id:x.name,engine:'ollama',model:x.name,_st:'ok',auto:true})));mdvRenderModelInventory();}
Object.defineProperty(window,'showDirectoryPicker',{value:undefined,configurable:true});
window.calls=[];let blobPresent=false,createdDigest='';
window.fetch=async (url,opt={})=>{
  const path=new URL(url).pathname,method=opt.method||'GET';calls.push([path,method]);
  if(new URL(url).origin!=='http://localhost:11434'||opt.redirect!=='error')throw Error('Destino no autorizado');
  if(path==='/api/tags')return Response.json({models:tags});
  if(path==='/api/show')return Response.json({modelfile:'FROM /blobs/'+createdDigest.replace(':','-')});
  if(path.startsWith('/api/blobs/')&&method==='HEAD')return new Response(null,{status:blobPresent?200:404});
  if(path.startsWith('/api/blobs/')&&method==='POST'){
    const data=new Uint8Array(await opt.body.arrayBuffer());if(data.length!==1540||data[0]!==71||data[1]!==71||data[2]!==85||data[3]!==70||data.slice(4).some((b,i)=>b!==i%256))throw Error('El archivo recibido es distinto');window.receivedDigest='sha256:6d7fb9c2969e63d3aa4cbbef1867e09307ad84006100a9c55b09531bf9050a06';
    if(path!=='/api/blobs/'+receivedDigest)throw Error('Hash incorrecto');blobPresent=true;return new Response(null,{status:201});
  }
  if(path==='/api/create'){
    const data=JSON.parse(opt.body);createdDigest=Object.values(data.files)[0];if(createdDigest!==window.receivedDigest||!blobPresent)throw Error('No existe el blob');
    tags.push({name:data.model+':latest',size:1});return Response.json({status:'success'});
  }
  throw Error('Solicitud inesperada: '+path);
};
'''+ '\n'.join(parts)+ '\nrenderEngineList();renderEngineDetail();')
    def bounds():
        return page.evaluate('''()=>{const d=document.querySelector('.engine-dialog'),b=document.querySelector('.engine-body'),f=document.querySelector('.engine-foot'),rect=d.getBoundingClientRect();return {width:d.clientWidth,footWidth:f.scrollWidth,footClient:f.clientWidth,bodyHeight:b.clientHeight,buttons:[...f.querySelectorAll('button')].map(e=>{const r=e.getBoundingClientRect();return r.left>=rect.left-1&&r.right<=rect.right+1&&r.bottom<=rect.bottom+1&&r.width>0})}}''')
    assert page.get_by_role('button',name='Carpeta de modelos',exact=True).count()==1
    with page.expect_file_chooser() as fc:
        page.get_by_role('button',name='Carpeta de modelos',exact=True).click()
    fc.value.set_files(str(files))
    page.wait_for_function("document.querySelector('#engineDetail #mdvModelInventory h3')?.textContent.endsWith('7')")
    assert page.locator('#engineFoot #mdvModelInventory,.engine-foot #mdvModelInventory').count()==0
    assert page.locator('#mdvModelInventory .model-option').count()==7
    assert page.locator('#mdvModelInventory summary').count()==0
    assert page.evaluate('calls.length')==0
    for w,h in [(1366,648),(800,600),(500,700)]:
        page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(200)
        b=bounds();print('DISEÑO',w,h,b);assert b['footWidth']<=b['footClient']+1 and all(b['buttons']) and b['bodyHeight']>=120,b
    page.set_viewport_size({'width':1366,'height':648})
    page.locator('#engineSearch').fill('LFM-V4');assert page.locator('#mdvModelInventory .model-option').count()==1
    page.locator('#engineSearch').fill('')
    page.locator('#mdvModelInventory .model-option').filter(has_text='a.onnx').click();page.get_by_role('button',name='Usar modelo',exact=True).click()
    assert page.evaluate('window.selectedModel')=='a.onnx' and page.evaluate('calls.length')==0
    page.locator('#mdvModelInventory .model-option').filter(has_text=name).click();page.get_by_role('button',name='Usar modelo',exact=True).click()
    page.wait_for_function("window.selectedModel?.startsWith('mdv-smollm2')")
    assert page.evaluate('window.receivedDigest')==expected
    assert page.evaluate("calls.map(x=>x[1]).join(',')")=='GET,HEAD,POST,POST'
    # Reutilizar el mismo archivo no duplica el registro ni sobreescribe otro modelo.
    page.get_by_role('button',name='Usar modelo',exact=True).click()
    page.wait_for_function('calls.length===6');page.wait_for_function('mdvDiskImport===null')
    assert page.evaluate('calls[5][0]')=='/api/show'
    page.evaluate('mdvAcceptModelFolderFiles({files:[]})');assert page.evaluate('mdvModelInventory.length')==7
    assert not errors,errors
    browser.close()
print('PASS: carpeta real, 7 archivos, diseño adaptable, un solo botón de carpeta, filtro, activación anunciada, importación local con hash, registro y reutilización. Motor simulado.')
