/* SER / TIME — arquitectura independiente de modelos y ejecutores.
   Autor del marco: Moises Lozano Ledesma. Implementación operativa local.
   Unidad experimental: un intento observado; S cuenta evidencias útiles, NO calidad,
   energía física, conciencia ni una demostración de fractal matemático. */
(function(root){
  'use strict';
  const version=2, key='mdv_ser_time_telemetria_v2';
  const equation=(S,I,R,D)=>{if(![S,I,R,D].every(Number.isFinite))throw Error('TIME requiere magnitudes numéricas explícitas y comparables');return S+I-R-D;};
  // Los Sellos y Espejos se consultan en los originales, no se asignan por resultados de herramientas.
  const seals=['Inicio','Camino','Prueba','Verdad','Amor','Sabiduría','Perdón','Esperanza','Gratitud','Fe','Justicia','Luz','Unidad'],mirrors=['Miedo','Duda','Apego','Confusión','Claridad','Aceptación'];
  const fresh=()=>({t:0,useful:0,observations:0,resistance:0,loss:0,recoveries:0});
  const copy=x=>JSON.parse(JSON.stringify(x));
  const valid=s=>s&&['t','useful','observations','resistance','loss','recoveries'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.t===s.observations&&s.useful===s.observations-s.resistance-s.loss;
  function classify(o){
    if(o.cancelled)return 'cancelled'; // parar deliberadamente no es pérdida ni fallo
    if(o.kind==='pruebas'&&o.repeated===true&&o.testExecuted===true&&!o.skipped)return 'loss';
    if(o.kind==='pruebas'&&o.testExecuted===true&&!o.skipped&&o.ok===false)return 'resistance';
    if(o.ok===false||o.skipped||o.repeated||o.changed===false)return 'observed';
    return 'useful';
  }
  function transition(previous,o){
    if(!valid(previous))throw Error('TIME: estado previo inválido');
    const kind=classify(o),observations=['cancelled','observed'].includes(kind)?0:1,resistance=kind==='resistance'?1:0,loss=kind==='loss'?1:0;
    const state={t:previous.t+observations,useful:previous.useful+observations-resistance-loss,observations:previous.observations+observations,resistance:previous.resistance+resistance,loss:previous.loss+loss,recoveries:previous.recoveries+(kind==='useful'&&o.recovered?1:0)};
    return {state,delta:{observations,resistance,loss},kind,ser:null,magnitudes:null};
  }
  // El estado de la tarea viaja con ella, no con el modelo. Los recibos conservan el relato.
  function newJob(){return {version,state:fresh(),pending:[],last:null,events:[]};}
  function jobEvent(job,o){
    if(!job)return null;
    if(job.serTime?.version===1&&job.serTime.state?.t!==undefined){job.serTimeLegacy=job.serTime;job.serTime=newJob();}
    const a=job.serTime||(job.serTime=newJob());
    if(a.version!==version||!valid(a.state))throw Error('TIME: versión o estado de tarea incompatible');
    const op=String(o.kind||'operación'),path=String(o.path||''),id=JSON.stringify([op,path]);
    const p=new Set(a.pending||[]),kind=classify(o),recovered=kind==='useful'&&p.has(id);
    if(kind==='resistance')p.add(id);else if(recovered)p.delete(id);
    const next=transition(a.state,{...o,recovered});
    const event={t:next.state.t,at:Date.now(),operation:op,path,kind:next.kind,delta:next.delta,ser:next.ser,recovered,code:String(o.code||''),model:String(job.lastModel||'')};
    a.state=next.state;a.pending=[...p];a.last=event;a.events.push(event);
    return event;
  }
  // Memoria común: solo metadatos de capacidades, sin objetivos, rutas, prompts,
  // documentos, modelos, credenciales ni contenido de herramientas. No se envía a la red.
  // IndexedDB conserva un libro de eventos y actualiza las escalas de forma atómica.
  let cache={group:{},global:fresh()},dbPromise=null,tail=Promise.resolve(),storageError='';
  function open(){
    if(!root.indexedDB)return Promise.reject(Error('IndexedDB no disponible'));
    if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
      const r=root.indexedDB.open(key,1);
      r.onupgradeneeded=()=>{r.result.createObjectStore('events',{autoIncrement:true});r.result.createObjectStore('state');};
      r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();dbPromise=null;};resolve(db);};
      r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Memoria TIME bloqueada por otra sesión'));
    }).catch(e=>{dbPromise=null;throw e;});
    return dbPromise;
  }
  function readState(db){return new Promise((resolve,reject)=>{const r=db.transaction('state').objectStore('state').get('summary');r.onsuccess=()=>resolve(r.result||{group:{},global:fresh()});r.onerror=()=>reject(r.error);});}
  let pendingShared=[];
  function accumulate(s,name,safe){
    const old=Object.prototype.hasOwnProperty.call(s.group,name)?s.group[name]:{individual:fresh(),last:null,pending:false};
    const recovered=classify(safe)==='useful'&&old.pending;
    const next=transition(old.individual,{...safe,recovered});
    const global=transition(s.global,{...safe,recovered});
    const pending=next.kind==='resistance'||(old.pending&&next.kind!=='useful');
    const entry={at:safe.at,group:name,kind:next.kind,delta:next.delta,ser:next.ser,recovered};
    Object.defineProperty(s.group,name,{value:{individual:next.state,last:entry,pending},enumerable:true,writable:true,configurable:true});
    s.global=global.state;
    return entry;
  }
  // Las cuatro escalas conservan estados propios. La comunicación transporta
  // observaciones verificables entre escalas vecinas, nunca copia una magnitud
  // a otra escala ni deduce I, R o D de un contador de operaciones.
  const scales=Object.freeze(['Mente','Individuo','Grupo','Global']);
  function accumulateScale(s,observation){
    const {escala,unidad,S,I,R,D,evidencia,at,id}=observation;
    const i=scales.indexOf(escala);
    const f=s.fractal||(s.fractal=Object.fromEntries(scales.map(k=>[k,{estado:null,entradas:{}}])));
    const here=f[escala];
    const event={id,at,escala,unidad,S_t:S,I_t:I,R_t:R,D_t:D,S_t1:equation(S,I,R,D),evidencia,
      recibe:copy(here.entradas),destinos:[scales[i-1],scales[i+1]].filter(Boolean)};
    here.estado=event;
    for(const to of event.destinos){
      f[to].entradas[escala]={id,at,escala,unidad,S_t:S,I_t:I,R_t:R,D_t:D,S_t1:event.S_t1,evidencia};
    }
    return {tipo:'TIME',...event};
  }
  function applyShared(s,item){return item.observation?accumulateScale(s,item.observation):accumulate(s,item.name,item.safe);}
  function recordScale(o){
    const {escala,unidad,S,I,R,D,evidencia}=o||{};
    if(!scales.includes(escala)||typeof unidad!=='string'||!unidad.trim()||typeof evidencia!=='string'||!evidencia.trim())throw Error('TIME: escala, unidad y evidencia explícitas');
    equation(S,I,R,D);
    if(D!==0&&!(o.testExecuted===true&&o.repeated===true))throw Error('TIME: D requiere una prueba repetida y ejecutada');
    return enqueueShared({observation:{escala,unidad,S,I,R,D,evidencia,at:Date.now(),id:root.crypto.randomUUID()}});
  }
  function fractalContext(){return copy(cache.fractal||Object.fromEntries(scales.map(k=>[k,{estado:null,entradas:{}}])));}
  function recordShared(group,o){
    const name=String(group||'trabajo').replace(/[^a-zA-Z0-9._-]/g,'_');
    const safe={at:Date.now(),kind:String(o.kind||'operación'),ok:o.ok!==false,skipped:!!o.skipped,changed:o.changed===false?false:undefined,repeated:!!o.repeated,testExecuted:o.testExecuted===true,cancelled:!!o.cancelled};
    return enqueueShared({name,safe});
  }
  function enqueueShared(item){
    // La memoria común no impide usar las herramientas. Si el almacenamiento falla,
    // conserva las observaciones en RAM, identifica la falta de persistencia y reintenta.
    tail=tail.then(async()=>{
      pendingShared.push(item);
      try{
        const db=await open();
        await new Promise((resolve,reject)=>{
          const tx=db.transaction(['events','state'],'readwrite'),st=tx.objectStore('state'),r=st.get('summary');let updated;
          r.onsuccess=()=>{try{
            const s=r.result||{group:{},global:fresh()};
            for(const item of pendingShared)tx.objectStore('events').add(applyShared(s,item));
            st.put(s,'summary');updated=s;
          }catch(e){try{tx.abort();}catch(_){}reject(e);}};
          tx.oncomplete=()=>{cache=updated||cache;pendingShared=[];storageError='';resolve();};tx.onabort=tx.onerror=()=>reject(tx.error||Error('No se guardó TIME'));
        });
      }catch(e){storageError=String(e?.message||e);applyShared(cache,item);}
    }).catch(e=>{storageError=String(e?.message||e);});
    return tail;
  }
  function observeJob(job,o){try{const ev=jobEvent(job,o);if(ev&&o.kind!=='forja')recordShared('trabajo.'+String(o.kind||'operacion'),{...o,recovered:ev.recovered});return ev;}catch(e){if(job)job.serTimeError=String(e.message||e);return null;}}
  function guidance(job){
    const a=job?.serTime,last=a?.last;const measured=cache.fractal?fractalContext():null;const common=Object.entries(cache.group).filter(([,v])=>v.last).sort((a,b)=>(Number(b[1].pending)-Number(a[1].pending))||b[1].last.at-a[1].last.at).map(([id,v])=>({id,ultima:v.last.kind,resistance:v.individual.resistance,loss:v.individual.loss,recuperaciones:v.individual.recoveries,pendiente:v.pending}));
    return 'SER/TIME (local): observa el estado, comprende, actúa, comprueba, integra y continúa. R y D se registran según las pruebas del autor; las operaciones genéricas son observaciones técnicas. No confundas el contador de evidencias con calidad ni finalización. '+(last?'Última observación: '+last.kind+'. ':'')+(a?'Telemetría técnica (no magnitudes TIME): '+JSON.stringify(a.state)+'. ':'')+(job?.serTimeError?'Memoria de tarea TIME requiere revisión; no se ha sobrescrito. ':'')+(common.length?'Evidencias de memoria común local (contadores técnicos, no magnitudes TIME): '+JSON.stringify(common)+'. Verifica entradas y salidas de las herramientas antes de repetirlas; prioriza una estrategia alternativa ante un fallo recurrente. ':'')+(measured?'Estados y observaciones TIME explícitos por escala (entradas de vecinas; no sumadas automáticamente): '+JSON.stringify(measured)+'. ':'')+'No repitas una operación sin una razón nueva; si hay un bloqueo real, conserva el estado y busca otra vía autorizada. El cierre depende de las pruebas y del objetivo.';
  }
  async function exportShared(){await tail;const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction(['state','events']),a=tx.objectStore('state').get('summary'),b=tx.objectStore('events').getAll();tx.oncomplete=()=>resolve({version,summary:a.result||{group:{},global:fresh()},events:b.result,unsaved:copy(pendingShared),storageError});tx.onerror=tx.onabort=()=>reject(tx.error||Error('Exportación TIME fallida'));});}
  const ready=root.indexedDB?open().then(readState).then(s=>{cache=s;}).catch(e=>{storageError=String(e.message||e);}):Promise.resolve();
  // Serializar la primera escritura con la lectura de arranque.
  tail=ready;
  const api={version,equation,seals,mirrors,fresh,validState:valid,transition,classify,jobEvent,observeJob,recordShared,recordScale,fractalContext,guidance,exportShared,ready,sync:()=>tail,status:()=>({version,storageError,unsaved:pendingShared.length,summary:copy(cache)}),sessionExport:()=>({version,storageError,unsaved:copy(pendingShared),summary:copy(cache),persistent:false})};
  root.MDVSERTime=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
