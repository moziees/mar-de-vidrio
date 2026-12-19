/* Ejecutar desde Mar de Vidrio en un navegador real. No modifica datos. */
(async()=>{
 if(typeof mdvDistribucionPreflightCompleto!=='function') throw new Error('Bloque 8 no cargado');
 const r=await mdvDistribucionPreflightCompleto();
 console.log('MDV PREFLIGHT',r);
 if(!r.caps.indexedDB||!r.caps.worker||!r.caps.webAssembly||!r.caps.crypto) throw new Error('Falta una capacidad base del navegador');
 return r;
})();
