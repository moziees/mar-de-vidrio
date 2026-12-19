/* Sandbox de la consola de la IA.
   Un worker dedicado por ejecución: otro hilo, sin DOM, sin las claves ni los
   datos de la app. Solo puede imprimir y pedir fetch (que el hilo principal
   autoriza según el interruptor de internet). «Parar» termina este worker de verdad; la duración la gobierna la tarea y la cancelación. */
const __pending = new Map();
let __seq = 0;
function __send(m){ self.postMessage(m); }
function __safe(v){
  if(v === null || typeof v !== 'object') return typeof v === 'function' ? '[función]' : v;
  const seen = new WeakSet();
  try{
    return JSON.parse(JSON.stringify(v, (k, val) => {
      if(typeof val === 'function') return '[función]';
      if(val && typeof val === 'object'){ if(seen.has(val)) return '[circular]'; seen.add(val); }
      return val;
    }));
  }catch(_){ return String(v); }
}
function __out(cls, prefix, args){ __send({type:'print', cls:cls, prefix:prefix, args:args.map(__safe)}); }
self.print = (...a) => __out('', '', a);
console.log = (...a) => __out('', '', a);
console.info = (...a) => __out('', '', a);
console.debug = (...a) => __out('dim', '', a);
console.warn = (...a) => __out('warn', '[WARN] ', a);
console.error = (...a) => __out('err', '[ERROR] ', a);
/* Almacenamiento temporal y aislado: no toca el localStorage real ni las claves. */
function __memStorage(){
  const m = new Map();
  return {
    getItem(k){ k = String(k); return m.has(k) ? m.get(k) : null; },
    setItem(k, v){ m.set(String(k), String(v)); },
    removeItem(k){ m.delete(String(k)); },
    clear(){ m.clear(); },
    key(i){ const ks = Array.from(m.keys()); return i < ks.length ? ks[i] : null; },
    get length(){ return m.size; }
  };
}
self.localStorage = __memStorage();
self.sessionStorage = __memStorage();
/* Puente P2P seguro: el worker nunca recibe la frase ni las claves E2E.
   Solo manda datos serializables al hilo principal, que cifra y transporta. */
const __p2pListeners = new Map();
self.p2p = {
  send(channel, data){ __send({type:'p2p-send', channel:String(channel || 'game'), data:__safe(data)}); },
  on(channel, fn){
    channel=String(channel || '*'); if(typeof fn!=='function') return ()=>{};
    let set=__p2pListeners.get(channel); if(!set)__p2pListeners.set(channel,set=new Set());
    set.add(fn); return ()=>set.delete(fn);
  }
};
function __p2pEmit(channel,data,meta){
  for(const key of [channel,'*']){ const set=__p2pListeners.get(key); if(set) for(const fn of [...set]) try{fn(data,meta||{})}catch(e){console.error(e)} }
}
/* Vías que no deben saltarse el permiso de internet ni abrir otros hilos. */
self.importScripts = () => { throw new Error('importScripts está bloqueado en el sandbox de la IA'); };
self.Worker = function(){ throw new Error('Crear workers está bloqueado en el sandbox de la IA'); };
self.SharedWorker = function(){ throw new Error('SharedWorker está bloqueado en el sandbox de la IA'); };
self.WebSocket = function(){ throw new Error('WebSocket está bloqueado en el sandbox de la IA: usa fetch con permiso'); };
self.XMLHttpRequest = function(){ throw new Error('XMLHttpRequest está bloqueado en el sandbox de la IA: usa fetch con permiso'); };
if(self.navigator && self.navigator.sendBeacon){ self.navigator.sendBeacon = () => { throw new Error('sendBeacon está bloqueado en el sandbox de la IA: usa fetch con permiso'); }; }
Object.defineProperty(self, 'indexedDB', {get(){ throw new Error('indexedDB está bloqueado en el sandbox de la IA'); }});
Object.defineProperty(self, 'caches', {get(){ throw new Error('caches está bloqueado en el sandbox de la IA'); }});
/* fetch: pide al hilo principal, que aplica el interruptor de internet. */
self.fetch = (resource, init) => {
  const id = ++__seq;
  let url = '', method = 'GET', headers = {}, body = null;
  try{
    if(typeof resource === 'string') url = resource;
    else if(resource && typeof resource === 'object'){ url = resource.url || ''; method = resource.method || method; headers = resource.headers || headers; }
    if(init){
      method = init.method || method;
      if(init.headers) headers = init.headers;
      if(init.body !== undefined && init.body !== null){
        if(typeof init.body !== 'string') throw new Error('fetch: en el sandbox el cuerpo debe ser texto');
        body = init.body;
      }
    }
    if(headers && typeof headers.forEach === 'function' && !Array.isArray(headers)){
      const h = {}; headers.forEach((v, k) => { h[k] = v; }); headers = h;
    }
  }catch(e){ return Promise.reject(e); }
  return new Promise((resolve, reject) => {
    __pending.set(id, {resolve, reject});
    __send({type:'fetch', id, url, method, headers, body});
  });
};
self.onmessage = async (ev) => {
  const d = ev.data || {};
  if(d.type === 'run'){
    const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
    let ok = true;
    try{
      const f = new AsyncFunction('print', 'fetch', 'localStorage', 'sessionStorage', 'p2p', d.code);
      await f(self.print, self.fetch, self.localStorage, self.sessionStorage, self.p2p);
    }catch(e){
      ok = false;
      __out('err', '', ['[ERROR] ' + (e && e.stack ? e.stack : String(e))]);
    }
    __send({type:'done', ok});
  }else if(d.type === 'p2p-event'){
    __p2pEmit(String(d.channel || 'game'), d.data, d.meta || {});
  }else if(d.type === 'fetch-res'){
    const p = __pending.get(d.id);
    if(!p) return;
    __pending.delete(d.id);
    if(!d.ok){ p.reject(new Error(d.error || 'fetch bloqueado')); return; }
    let body = d.body;
    if(d.status === 204 || d.status === 205 || d.status === 304) body = null;
    try{ p.resolve(new Response(body, {status:d.status, statusText:d.statusText, headers:d.headers})); }
    catch(e){ p.reject(e); }
  }
};
__send({type:'ready'});
