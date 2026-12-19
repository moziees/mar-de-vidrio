/* Forja OCR Pro · validación y estructura de texto */
(function(g){'use strict';
function normalize(text){return String(text||'').replace(/\r/g,'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
function validate(text){const t=normalize(text),words=t.match(/[\p{L}\p{N}]+/gu)||[],printable=(t.match(/[\p{L}\p{N}\p{P}\p{Z}\n]/gu)||[]).length/Math.max(1,t.length);return {ok:t.length>0&&words.length>0,chars:t.length,words:words.length,printableRatio:printable,evidence:t.length?words.length+' palabras; '+Math.round(printable*100)+'% caracteres esperables':'texto vacío'}}
function detectTable(text){const lines=normalize(text).split('\n').filter(Boolean),rows=lines.map(l=>l.trim().split(/\s{2,}|\t|\s*\|\s*/).filter(Boolean)),cols=rows.map(r=>r.length),mode=cols.sort((a,b)=>cols.filter(x=>x===b).length-cols.filter(x=>x===a).length)[0]||0;return {rows,columns:mode,tabular:mode>=2&&rows.filter(r=>r.length===mode).length>=Math.max(2,Math.floor(rows.length*.5))}}
g.MDVOCRPro={normalize,validate,detectTable};
})(globalThis);
