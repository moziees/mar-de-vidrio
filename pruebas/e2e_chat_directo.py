import http.server, threading, os
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=b.new_page()
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(f'http://127.0.0.1:{server.server_port}/Mar_de_Vidrio_Proyectos.html')
 page.wait_for_timeout(650)
 print(page.evaluate("""async()=>{
 const reg=MDVForjaOro.list(),d=MDVForjaOro.directList(),t=mdvAutonomyCatalog({agent:true,directo:true}).tools;
 return [reg.length,reg.map(x=>x.name),d.length,d.filter(x=>!x.available).map(x=>x.id),t.length,t.filter(x=>!x.available).map(x=>x.id)];
 }"""))
 print(page.evaluate("""async()=>{
 const check=(v,m)=>{if(!v)throw Error(m)};
 const before=activeId;
 models.push({id:'simq',group:'local',name:'Prueba',type:'openai',engine:'llamacpp',model:'Qwen3-0.6B',url:'http://127.0.0.1:8080/v1/chat/completions'});
 selectEngine('qwen-local');
 check(document.querySelector('#engineDetail').textContent.includes('Qwen3-0.6B')&&before===activeId,'Qwen');
 const z=new JSZip();z.file('src/uno.js','A'.repeat(1200000)+'FINAL');z.file('otra/dos.js','hola');z.file('bin/x.dat',new Uint8Array([0,2,4]));z.file('.env','privado');
 const f=new File([await z.generateAsync({type:'blob',compression:'DEFLATE'})],'proyecto.zip');
 await handleAttachFiles([f]);const a=attachments.at(-1);
 check(a.archivo===f,'original ZIP');
 const idx=await mdvZipIndice(f);check(idx.size===3&&!idx.has('.env'),'índice');
 const ctx=await mdvContextoArchivos([{role:'user',attachments:[a],content:'comprueba'}]);
 const rel=a.referencia+'!/src/uno.js';
 const req=extractAgentRequest('```read:'+rel+'```');check(req.path===rel,'ruta');
 const data=await wsArchivoTextoAgente(rel,null,ctx.archivos);
 check((await data.archivo.text()).endsWith('FINAL'),'final');
 check((await mdvZipTexto(f,'bin/x.dat')).size===3,'binario');
 return 'PASS Qwen, actividad, ZIP original, texto completo, binario';
 }"""))
 print(page.evaluate(r"""async()=>{
 const id=attachments.at(-1).referencia;
 activeId='simq';let calls=0;
 window.received=[];
 streamInto=async(th,m,msgs)=>{
  received.push(msgs.map(x=>x.content).join('\n').slice(-2000));
  calls++;if(calls===1){chatInput.value='Comprueba también dos.js';await sendMessage()}
  const answers=['Voy a comprobar el contenido.\n```list:'+id+'```','```list:'+id+'!/otra```','Inspeccionando dos.js\n```read:'+id+'!/otra/dos.js```','Leído dos.js con texto hola.'];
  if(calls>4)throw Error('repetición');
  return {text:answers[calls-1],aborted:false}
 };
 chatInput.value='Revisa el ZIP';await sendMessage();
 for(let i=0;i<60&&jobAutoOn;i++)await new Promise(r=>setTimeout(r,150));
 if(calls!==4||!received.some(x=>x.includes('Comprueba también dos.js'))||!received.some(x=>x.includes('hola')))throw Error('ZIP o mensajes perdidos');
 return [calls,currentJob()?.status,received.some(x=>x.includes('Comprueba también dos.js')),received.some(x=>x.includes('hola')),chatMessages.innerText.slice(-450),currentJob()?.agentRun?.receipts?.map(r=>[r.kind,r.ok,r.detail?.slice(0,100)])]
 }"""))
 print(page.evaluate(r"""async()=>{
 const id=currentChatId;
 const before=chatMessages.innerText;
 if(jobs.length||document.querySelector('#taskBar,#sec-trabajo,[data-sec="trabajo"]'))throw Error('tarea');
 openChat(id,true);
 if(!chatMessages.innerText.includes('Inspeccionando dos.js')||!chatMessages.innerText.includes('Se ha leído un archivo')) throw Error('historial '+chatMessages.innerText.slice(-300));
 mdvAbrirProceso();
 if(!document.getElementById('mdv-pr-ventana').textContent.includes('dos.js'))throw Error('proceso');
 const dir=await navigator.storage.getDirectory();wsHandle=dir;wsName='prueba';wsMode='auto';wsAuto=true;
 let writes=0;
 streamInto=async(th,m,msgs)=>{
  writes++;return {text:writes===1?'Voy a guardar la nota.\n```file:nota.txt\nhola real\n```':'Guardado.',aborted:false}
 };
 chatInput.value='Crea una nota';await sendMessage();
 const file=await (await dir.getFileHandle('nota.txt')).getFile();
 if(await file.text()!=='hola real'||writes!==2)throw Error('Escritura o continuación');
 return [await file.text(),writes,chatMessages.innerText.slice(-350)];
 }"""))
 print(page.evaluate(r"""async()=>{
 models.push({id:'simb',name:'Segundo',type:'openai',model:'Prueba'});
 mesaModels=['simq','simb'];let seen=[],shared=false;
 streamInto=async(th,m,msgs)=>{
   seen.push(m.id);
   if(m.id==='simb')shared=msgs.some(x=>x.content.includes('Resultado inicial'));
   return {text:seen.length===1?'Reviso la nota.\n```read:nota.txt```':seen.length===2?'Resultado inicial':'Revisión completada',aborted:false}
 };
 chatInput.value='Revisa la nota con la Mesa';await sendMessage();
 if(!shared||jobs.length||seen.join(',')!=='simq,simq,simb')throw Error('Relevo de la Mesa');
 return [seen,shared,jobs.length,chatMessages.innerText.slice(-280)]
 }"""))
 print(page.evaluate(r"""async()=>{
 mesaModels=[];let calls=0;
 streamInto=async()=>{
  calls++;return {text:calls===1?'Inspeccionando colisiones.\n```forja:{"id":"videojuegos.fisica.aabb","input":{"a":{"x":0,"y":0,"w":2,"h":2},"b":{"x":1,"y":1,"w":2,"h":2}}}```':'Prueba completada.',aborted:false}
 };
 wsHandle=null;wsName='';
 chatInput.value='Comprueba una colisión';await sendMessage();
 if(jobs.length||calls!==2||!chatMessages.innerText.includes('Se ha usado una Forja'))throw Error(chatMessages.innerText.slice(-450));
 return 'PASS Forja sin carpeta ni tarea';
 }"""))
 assert not errors,errors
 b.close()
server.shutdown()
