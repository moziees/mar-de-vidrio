/* Videojuegos Pro · empaquetado web distribuible, offline */
(function(g){'use strict';
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function standalone(spec={}){const title=esc(spec.nombre||spec.title||'Juego Mar de Vidrio');const body=String(spec.body||'<canvas id="game"></canvas>');const css=String(spec.css||'html,body{margin:0;height:100%;background:#111;color:#fff}canvas{display:block;width:100%;height:100%}');const js=String(spec.js||'');return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+css+'</style></head><body>'+body+'<script>'+js.replace(/<\/script/gi,'<\\/script')+'<\/script></body></html>'}
function validate(html){const s=String(html||'');const errors=[];if(!/^<!doctype html>/i.test(s.trim()))errors.push('falta doctype');if(!/<meta[^>]+charset/i.test(s))errors.push('falta charset');if(!/<body[\s>]/i.test(s))errors.push('falta body');return {ok:!errors.length,errors,bytes:new TextEncoder().encode(s).length}}
async function zipProject(files,name='juego-mdv.zip'){if(typeof g.JSZip!=='function')throw Error('JSZip local no está cargado');const z=new g.JSZip();for(const [p,v] of Object.entries(files||{}))z.file(p,v);return z.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}})}
g.MDVGamePackager={standalone,validate,zipProject};
})(globalThis);
