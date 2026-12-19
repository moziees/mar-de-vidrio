const assert=require('node:assert/strict');const fs=require('node:fs');
require('../estudios/publi-webtoon.js');const a=global.MDVMediaForge;
const p=a.normalize(JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../ejemplos/publiforge/directo-original.json'),'utf8')));
const before=p.carrusel.slides.slice(),memory=JSON.stringify(p.memoria),answers=JSON.stringify(p.audiencia),records=p.audiencia.lista.slice().reverse();
const n=a.audienceMontage(p,records);assert.equal(n,24);assert.equal(p.carrusel.n,before.length+24);assert.deepEqual(p.carrusel.slides.slice(0,before.length),before);assert.equal(JSON.stringify(p.memoria),memory);assert.equal(JSON.stringify(p.audiencia),answers);
assert.equal(p.carrusel.slides[before.length].txt,records[0].pregunta);assert.equal(p.carrusel.slides[before.length+1].subtitulo,records[0].texto);
assert.equal(a.audienceMontage(p,records),0);assert.equal(a.audienceMontage(a.normalize(p),records),0);
const local=a.fresh('publiforge');a.audienceMontage(local,[{pregunta:'¿Pregunta?',texto:'Respuesta <visible>',autor:'Ana',ts:42,sourceRef:{kind:'nexo',key:'test'}}]);assert.equal(local.carrusel.slides[2].mdvAudienceClip.sourceRef.key,'test');assert.match(a.vtt(local.carrusel.slides,2),/Respuesta &lt;visible&gt;/);assert.equal(a.audienceMontage(local,[{pregunta:'vacía',texto:' '}]),0);
console.log('OK montaje: 24 láminas reales, originales y memoria intactos, orden, procedencia, deduplicación persistente y subtítulos');
