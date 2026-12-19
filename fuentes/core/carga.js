/* Gestor adaptativo de carga · Mar de Vidrio
   Objetivo: permitir trabajo real en equipos modestos sin quitar capacidades.
   Regla por defecto: hasta 3 tareas concurrentes; dos tareas pesadas no compiten entre sí. */
(function(g){
  'use strict';
  const PESOS=Object.freeze({interactiva:.25,ligera:.5,media:.75,pesada:1.75});
  const estado={activos:new Map(),actividades:new Map(),cola:[],seq:0};
  function hw(){
    const h=Math.max(1,Number(navigator.hardwareConcurrency)||2);
    const m=Math.max(0,Number(navigator.deviceMemory)||0);
    const autoTareas=h>=3?3:(h>=2?2:1);
    const autoUnidades=(m>=6&&h>=3)?3:(m>=4&&h>=2?2.5:2);
    const mt=Number(localStorage.getItem('mdv_carga_max_tareas'));
    const mu=Number(localStorage.getItem('mdv_carga_max_unidades'));
    return {hilos:h,ramGB:m||null,maxTareas:Number.isFinite(mt)&&mt>0?Math.min(6,Math.max(1,Math.floor(mt))):autoTareas,maxUnidades:Number.isFinite(mu)&&mu>0?Math.min(6,Math.max(.5,mu)):autoUnidades};
  }
  function pesoDe(clase){return PESOS[clase]||PESOS.media}
  function unidades(){let n=0;for(const t of estado.activos.values())n+=t.peso;for(const t of estado.actividades.values())n+=t.peso;return Math.round(n*100)/100}
  function snapshot(){const c=hw();return {perfil:c,unidades:unidades(),activos:[...estado.activos.values()].map(t=>({id:t.id,nombre:t.nombre,clase:t.clase,peso:t.peso,desde:t.desde})),actividades:[...estado.actividades.values()].map(t=>({id:t.id,nombre:t.nombre,clase:t.clase,peso:t.peso,desde:t.desde})),cola:estado.cola.map(t=>({id:t.id,nombre:t.nombre,clase:t.clase,peso:t.peso,desde:t.desde}))}}
  function status(){
    let el=document.getElementById('mdvCargaEstado');
    if(!el){
      el=document.createElement('button');el.id='mdvCargaEstado';el.type='button';el.className='icon-btn';
      el.style.cssText='width:auto;min-width:32px;padding:0 8px;font-size:11px;gap:4px';
      el.onclick=()=>{const s=snapshot(),p=s.perfil;alert('Carga adaptativa de Mar de Vidrio\n\nHilos detectados: '+p.hilos+'\nRAM declarada por navegador: '+(p.ramGB||'no disponible')+' GB\nMáx. tareas: '+p.maxTareas+'\nPresupuesto: '+p.maxUnidades+' unidades\n\nActivas:\n'+(s.activos.map(x=>'• '+x.nombre+' ['+x.clase+']').join('\n')||'ninguna')+'\n\nEn cola:\n'+(s.cola.map(x=>'• '+x.nombre+' ['+x.clase+']').join('\n')||'ninguna'));};
      const top=document.querySelector('.topbar');if(top)top.appendChild(el);
    }
    const s=snapshot();if(!el)return;
    el.textContent='CPU '+s.activos.length+(s.cola.length?' · +'+s.cola.length:'');
    el.title='Carga adaptativa: '+s.activos.length+' activas, '+s.cola.length+' en cola · '+s.unidades+'/'+s.perfil.maxUnidades+' unidades';
    el.setAttribute('aria-label',el.title);
  }
  function puede(t){const c=hw();const tareas=estado.activos.size+estado.actividades.size;if(t.prioridad===0&&t.peso<=PESOS.interactiva)return tareas<Math.max(3,c.maxTareas+1);if(tareas===0)return true;return tareas<c.maxTareas && unidades()+t.peso<=c.maxUnidades+.0001}
  function aviso(t,txt){try{if(typeof toast==='function')toast(txt||('«'+t.nombre+'» queda en cola hasta liberar CPU/RAM.'))}catch(_){}}
  function drenar(){
    let cambio=true;
    while(cambio){
      cambio=false;
      for(let i=0;i<estado.cola.length;i++){
        const t=estado.cola[i];
        if(t.cancelado||t.signal.aborted){estado.cola.splice(i--,1);t.desvincular();t.reject(t.signal.reason||new DOMException('Cancelado','AbortError'));cambio=true;continue}
        if(!puede(t))continue;
        estado.cola.splice(i,1);arrancar(t);cambio=true;break;
      }
    }
    status();
  }
  async function limpiar(t){
    const f=[...(t.limpieza||[])].reverse();
    for(const fn of f)try{await fn()}catch(e){console.warn('mdvCarga limpieza',e)}
  }
  function arrancar(t){
    t.desde=Date.now();estado.activos.set(t.id,t);status();
    const ctx={id:t.id,signal:t.signal,registrarLimpieza(fn){if(typeof fn==='function')t.limpieza.push(fn)},snapshot};
    Promise.resolve().then(()=>{if(t.signal.aborted)throw t.signal.reason;return t.fn(ctx)}).then(t.resolve,t.reject).finally(async()=>{t.desvincular();await limpiar(t);estado.activos.delete(t.id);status();drenar()});
  }
  function ejecutar(nombre,clase,fn,opt={}){
    if(typeof clase==='function'){opt=fn||{};fn=clase;clase='media'}
    const id='carga_'+Date.now().toString(36)+'_'+(++estado.seq);
    const ctl=new AbortController();
    const externa=opt.signal;
    let cancel;
    const prom=new Promise((resolve,reject)=>{
      const onAbort=()=>cancel(externa?.reason);
      const desvincular=()=>externa?.removeEventListener('abort',onAbort);
      const t={id,nombre:String(nombre||'Tarea'),clase:PESOS[clase]?clase:'media',peso:pesoDe(clase),fn,resolve,reject,signal:ctl.signal,limpieza:[],cancelado:false,desde:0,prioridad:opt.prioridad==='interactiva'?0:1,desvincular};
      cancel=(reason)=>{if(t.signal.aborted)return;t.cancelado=true;ctl.abort(reason||new DOMException('Cancelado','AbortError'));const ix=estado.cola.indexOf(t);if(ix>=0){estado.cola.splice(ix,1);desvincular();reject(ctl.signal.reason);drenar();}};
      if(externa?.aborted){cancel(externa.reason);reject(ctl.signal.reason);return;}
      externa?.addEventListener('abort',onAbort,{once:true});
      if(puede(t))arrancar(t);else{if(t.prioridad===0){const ix=estado.cola.findIndex(x=>x.prioridad>0);if(ix<0)estado.cola.push(t);else estado.cola.splice(ix,0,t)}else estado.cola.push(t);aviso(t);status()}
    });
    prom.cancel=cancel;prom.id=id;return prom;
  }
  function actividad(nombre,clase='interactiva'){
    const id='actividad_'+Date.now().toString(36)+'_'+(++estado.seq),t={id,nombre:String(nombre||'Actividad'),clase:PESOS[clase]?clase:'interactiva',peso:pesoDe(clase),desde:Date.now()};
    estado.actividades.set(id,t);status();let vivo=true;return ()=>{if(!vivo)return;vivo=false;estado.actividades.delete(id);status();drenar()};
  }
  function claseIA(modelo){return modelo&&modelo.group==='local'?'pesada':'interactiva'}
  function configurar(v={}){if(v.maxTareas==null)localStorage.removeItem('mdv_carga_max_tareas');else localStorage.setItem('mdv_carga_max_tareas',String(v.maxTareas));if(v.maxUnidades==null)localStorage.removeItem('mdv_carga_max_unidades');else localStorage.setItem('mdv_carga_max_unidades',String(v.maxUnidades));drenar();return snapshot()}
  g.mdvCarga=Object.freeze({ejecutar,actividad,snapshot,configurar,claseIA,pesos:PESOS});
  g.mdvConCarga=(nombre,clase,fn,opt)=>ejecutar(nombre,clase,fn,opt);
  g.addEventListener?.('DOMContentLoaded',()=>{status();setTimeout(status,100)});
})(window);
