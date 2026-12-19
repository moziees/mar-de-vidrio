const crypto=require('crypto');
const assert=(x,m)=>{if(!x)throw new Error(m)};
const h=b=>crypto.createHash('sha256').update(b).digest('hex');
const blob=Buffer.alloc(1024*1024+777);for(let i=0;i<blob.length;i++)blob[i]=(i*29+(i>>>7))&255;
const hash=h(blob),assetId='sha256:'+hash;
const gallery=new Map([['g1',{uid:'g1',blob}]]),assets=new Map(),files=new Map(),wall=new Map();
function putAsset(b){const id='sha256:'+h(b);if(!assets.has(id))assets.set(id,Buffer.from(b));return id}
function putFile(id,{sourceRef,bytes}){if(sourceRef)files.set(id,{id,sourceRef});else files.set(id,{id,assetId:putAsset(bytes)})}
function resolve(rec){if(rec.sourceRef?.kind==='gallery')return gallery.get(rec.sourceRef.uid)?.blob||null;if(rec.assetId)return assets.get(rec.assetId)||null;return null}
// Dos comparticiones y una publicación reutilizan un único Blob de Galería: solo metadata/referencias.
putFile('sala:a',{sourceRef:{kind:'gallery',uid:'g1'},bytes:blob});
putFile('sala:b',{sourceRef:{kind:'gallery',uid:'g1'},bytes:blob});
wall.set('post1',{sourceRef:{kind:'gallery',uid:'g1'}});
assert(assets.size===0,'se duplicó el Blob mientras la Galería seguía siendo fuente canónica');
assert(resolve(files.get('sala:a')).equals(blob)&&resolve(files.get('sala:b')).equals(blob),'las referencias P2P no resuelven');
// Borrar Galería materializa UNA copia canónica por hash y migra todas las referencias.
function materializeGallery(uid){const refs=[...files.values()].filter(r=>r.sourceRef?.uid===uid),w=[...wall.values()].filter(r=>r.sourceRef?.uid===uid);if(!refs.length&&!w.length)return;const id=putAsset(gallery.get(uid).blob);for(const r of refs){delete r.sourceRef;r.assetId=id}for(const r of w){delete r.sourceRef;r.assetId=id}}
materializeGallery('g1');gallery.delete('g1');
assert(assets.size===1&&assets.has(assetId),'borrar Galería creó más de una copia canónica');
assert(resolve(files.get('sala:a')).equals(blob)&&resolve(files.get('sala:b')).equals(blob),'historial P2P se rompió al borrar Galería');
assert(assets.get(wall.get('post1').assetId).equals(blob),'publicación se rompió al borrar Galería');
// GC solo elimina cuando ninguna referencia queda.
function gc(){const used=new Set([...files.values(),...wall.values()].map(r=>r.assetId).filter(Boolean));for(const id of [...assets.keys()])if(!used.has(id))assets.delete(id)}
files.clear();wall.clear();gc();assert(assets.size===0,'GC dejó un activo huérfano');
console.log('OK E2E Paso 4: referencias sin duplicar, materialización única al borrar origen y GC sin huérfanos');
