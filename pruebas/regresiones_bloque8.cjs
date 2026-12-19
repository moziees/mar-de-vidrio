const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'fuentes/distribucion/prepublicacion.js'),'utf8');
function storage(init={}){const m=new Map(Object.entries(init));return{get length(){return m.size},key(i){return [...m.keys()][i]??null},getItem(k){return m.has(k)?m.get(k):null},setItem(k,v){m.set(String(k),String(v))},removeItem(k){m.delete(k)},_m:m}}
const ls=storage({mdv_theme:'dark',mdv_apiKey:'sk-'+'THIS_IS_A_FAKE_TEST_VALUE_1234567890',otro:'fuera'});
const ctx={localStorage:ls,console,Date,JSON,Blob:global.Blob,URL:global.URL,setTimeout,clearTimeout,globalThis:null,navigator:{},confirm:()=>true};ctx.globalThis=ctx;
vm.createContext(ctx);vm.runInContext(src,ctx,{filename:'prepublicacion.js'});
let snap=ctx.mdvDistStorageSnapshot(false);assert.equal(snap.values.mdv_theme,'dark');assert(!('mdv_apiKey' in snap.values));assert(!('otro' in snap.values));
let plan=ctx.mdvDistribucionPlanMigracion({values:{mdv_chats:'[]',mdv_theme:'light',mdv_secret:'hf_'+'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456'}},{includeSecrets:false});
assert(plan.values.mdv_chats_v1==='[]');assert(plan.changes.some(x=>x.key==='mdv_chats_v1'));assert(plan.skipped.some(x=>x.key==='mdv_secret'));
(async()=>{const r=await ctx.mdvDistribucionAplicarMigracion({values:{mdv_theme:'light',mdv_profiles:'[]'}},{includeSecrets:false});assert(r.ok);assert.equal(ls.getItem('mdv_theme'),'light');assert.equal(ls.getItem('mdv_profiles_v1'),'[]');
const inicio=fs.readFileSync(path.join(root,'fuentes/core/inicio.js'),'utf8');
const proyecto=fs.readFileSync(path.join(root,'fuentes/workspace/proyecto.js'),'utf8');
const html=fs.readFileSync(path.join(root,'Mar_de_Vidrio.html'),'utf8');
assert(!inicio.includes('i >= 200'),'No debe reaparecer tope de 200 reintentos');
assert(!proyecto.includes(".slice(0,12000)"),'No debe recortarse .mdv.rules a 12000');
assert(!html.includes('id="lnRetries"'),'No debe reaparecer control fijo de reintentos');
assert(html.includes('DISTRIBUCIÓN')||src.includes('DISTRIBUCIÓN / RECUPERACIÓN'));
console.log('BLOQUE8 OK · migración segura, secretos excluidos, sin topes heredados 200/12000/retries');})().catch(e=>{console.error(e);process.exit(1)});
