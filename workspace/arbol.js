
async function mdvCrearArbolPropio(){

 try{
  const interno=!window.showDirectoryPicker;
  const raiz=interno?await obtenerProyectoNavegador(true):await (await window.showDirectoryPicker({mode:'readwrite'})).getDirectoryHandle('Mar_de_Vidrio',{create:true});
  const nombres=['proyectos','forjas','nexo','redes','galeria','memoria','tareas','copias','adjuntos','cache'];
  for(const n of nombres) await raiz.getDirectoryHandle(n,{create:true});
  if(interno){localStorage.setItem(browserProjectKey,'1');browserProjectHandle=raiz;}else localStorage.removeItem(browserProjectKey);
  wsHandle=raiz;wsName=raiz.name;wsLastUndo=null;
  if(!interno)await wsIdbPut('handle',raiz);displayWorkspace();renderWsPanel();await refreshWsList();
  toast('Árbol propio creado y activo: '+wsName);
 }catch(e){if(e.name!=='AbortError')toast('No se pudo crear el árbol: '+e.message,'err');}
}
