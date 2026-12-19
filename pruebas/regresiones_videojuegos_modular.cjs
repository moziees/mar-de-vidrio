const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
function text(p){return fs.readFileSync(path.join(root,p),'utf8')}
function sha(v){const s=typeof v==='string'?v:JSON.stringify(v);return crypto.createHash('sha256').update(s).digest('hex')}
const expected={
 tallerRecursos:['729f8eeb9a7e0ef5c8570e0122d3f3d954e9db141d513f46c7e7fc713f8b175f',13851],
 tallerLib:['d2ca1457758e928e882f433e353e02582b0a681da5574024df138c2d28eb70b7',84573],
 tallerBase:['907fb9a3507653095e8c351547c4493bbbdd2720046269f48af7d5dbe80b0469',1217],
 catAtlas:['37b788ebc5d5bedc82a7f65e3921f9e5e3a039b541d86f1c90e0fa5bca3a5711',93083],
 copaBase:['acdcdea1a9db40419c32757d4af5f8b62fe98873bb3506d38e26eda68c197172',759],
 partyBase:['e6ab053f9cea83d73389e5ee3b47b760d62b6bc1d7af2d26b3cb95f3c05d32e0',12568],
 partyMotor:['c6ed2fef923bab8a1fe43fb2263adbac2c1e2785a4860bd3a6eb8e21dda60c11',202967]
};
const ctx={};vm.createContext(ctx);vm.runInContext(text('forjas/videojuegos/recursos-embebidos.js'),ctx,{timeout:1500});
const pack=ctx.MDV_VIDEOJUEGOS_EMBEBIDOS;if(!pack)throw Error('pack de recursos no expuesto');
for(const [k,[hash,len]] of Object.entries(expected)){
 const s=typeof pack[k]==='string'?pack[k]:JSON.stringify(pack[k]);
 if(Buffer.byteLength(s)!==len)throw Error(k+' longitud cambió');
 if(sha(pack[k])!==hash)throw Error(k+' hash cambió');
}
const html=text('Mar_de_Vidrio.html');
const a=html.indexOf('forjas/videojuegos/recursos-embebidos.js'), b=html.indexOf('forjas/videojuegos.js');
if(a<0||b<0||a>b)throw Error('recursos deben cargar antes de videojuegos.js');
const vg=text('forjas/videojuegos.js');
if(vg.includes('The MIT License (MIT)\n\nCopyright (c) Liam Brummitt'))throw Error('Matter.js sigue incrustado en la fachada');
if(vg.includes('const partyMotor="function partyValue'))throw Error('partyMotor sigue incrustado en la fachada');
if(Buffer.byteLength(vg)>=250000)throw Error('videojuegos.js sigue siendo monolito de recursos: '+Buffer.byteLength(vg));
if(!vg.includes('MDV_VIDEOJUEGOS_EMBEBIDOS'))throw Error('fachada no enlaza recursos');
console.log('VIDEOJUEGOS_MODULAR_OK',JSON.stringify({facadeBytes:Buffer.byteLength(vg),resourcesBytes:Buffer.byteLength(text('forjas/videojuegos/recursos-embebidos.js'))}));
