/* Forja Narrativa Pro · grafo narrativo verificable */
(function(g){'use strict';
function graph(nodes=[],edges=[]){const ns=new Map(nodes.map(n=>[String(n.id),{...n,id:String(n.id)}]));const es=edges.map(e=>({from:String(e.from),to:String(e.to),label:e.label||''}));return {nodes:[...ns.values()],edges:es}}
function validate(x){const ids=new Set((x.nodes||[]).map(n=>String(n.id))),bad=(x.edges||[]).filter(e=>!ids.has(String(e.from))||!ids.has(String(e.to)));return {ok:ids.size>0&&!bad.length,nodes:ids.size,edges:(x.edges||[]).length,broken:bad}}
function reachable(x,start){const seen=new Set([String(start)]),q=[String(start)];while(q.length){const a=q.shift();for(const e of x.edges||[])if(String(e.from)===a&&!seen.has(String(e.to))){seen.add(String(e.to));q.push(String(e.to))}}return [...seen]}
g.MDVNarrativaPro={graph,validate,reachable};
})(globalThis);
