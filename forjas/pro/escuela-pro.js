/* Forja Escuela Pro · evaluación determinista exportable */
(function(g){'use strict';
function grade(questions,answers){let score=0,max=0;const detail=[];for(const q of questions||[]){const pts=Number(q.points??1);max+=pts;const given=answers?.[q.id],ok=Array.isArray(q.answer)?q.answer.includes(given):String(given??'').trim().toLowerCase()===String(q.answer??'').trim().toLowerCase();if(ok)score+=pts;detail.push({id:q.id,ok,points:ok?pts:0,max:pts})}return {score,max,ratio:max?score/max:0,detail}}
function certificate(result,meta={}){return {schema:'mdv.school.result/1',at:new Date().toISOString(),...meta,result}}
g.MDVEscuelaPro={grade,certificate};
})(globalThis);
