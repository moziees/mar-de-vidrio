// La voz de la casa: Piper si está instalado; si no, MMS local automática; eSpeak solo como último recurso.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'fuentes/voz/voces.js'),'utf8');
const ini=src.indexOf('let mdvPiperNoHay'),fin=src.indexOf('\n}\n',src.indexOf('async function mdvVozNaturalCasa'))+3;
assert(ini>0&&fin>ini,'no encuentro la voz de la casa en voces.js');
const trozo=src.slice(ini,fin);
async function probar(mmsOk,piperOk){
  const usados=[],ls={};
  const ctx={globalThis:null,location:{protocol:'http:',hostname:'127.0.0.1'},
    localStorage:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ls[k]=v;}},
    decodificarBlob:async b=>b,
    mdvVozLocalWav:async t=>{usados.push('mms');if(!mmsOk)throw Error('sin modelo');return 'MMS:'+t;},
    mdvVozPiperWav:async t=>{usados.push('piper');if(!piperOk)throw Error('501');return 'PIPER:'+t;},
    mdvVozCasaWav:async t=>{usados.push('espeak');return 'ESPEAK:'+t;}};
  ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(trozo,ctx);
  const r=await ctx.mdvVozNaturalCasa('hola');
  return {r,usados,ls,motor:ctx._mdvUltimoMotorVoz};
}
(async()=>{
  const a=await probar(true);
  assert.equal(a.r,'MMS:hola');assert.deepEqual(a.usados,['piper','mms'],'sin Piper, MMS; nunca eSpeak');
  assert.equal(a.motor,'local');assert.equal(a.ls.mdv_voz_local_ok,'1','MMS debe quedar marcada como descargada');
  const b=await probar(false);
  assert.equal(b.r,'ESPEAK:hola');assert.deepEqual(b.usados,['piper','mms','espeak'],'eSpeak solo al final');
  const c=await probar(true,true);assert.equal(c.r,'PIPER:hola');assert.deepEqual(c.usados,['piper'],'con Piper instalado habla Piper');
  const est=fs.readFileSync(path.join(root,'fuentes/galeria/estudio.js'),'utf8');
  assert(!/if\(globalThis\.localStorage\?\.getItem\('mdv_voz_local_ok'\)\)\s*motores\.push/.test(est),'MMS no debe esperar a «descarga la voz»');
  console.log('VOZ_MMS_AUTO_OK');
})().catch(e=>{console.error(e);process.exit(1);});
