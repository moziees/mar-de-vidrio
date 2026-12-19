/* MundoForge y Ojos entregan algo completo: la biblia del mundo (Markdown ordenado por tipo y web con índice,
   buscador y fichas enlazadas) y el informe de calidad de Ojos (comparación A/B y contraste WCAG).
   Se abren sin Internet, no dejan colar código en los textos y dicen las cosas bien (singular/plural, veredictos). */
const path=require('path'),fs=require('fs'),{execFileSync}=require('child_process'),assert=require('assert/strict');
const pf=path.resolve(__dirname,'..','PubliForge');
if(!fs.existsSync(path.join(pf,'node_modules','tsx'))){console.log('OMITIDA: faltan las dependencias de PubliForge (npm install)');process.exit(0);}
const r=JSON.parse(execFileSync(process.execPath,['--import','tsx',path.join(__dirname,'entregas_casa.mts')],{cwd:pf,encoding:'utf8',timeout:120000}).trim().split('\n').pop());
// Markdown
assert.match(r.md,/^# Mar <Roto>\n/,'la biblia .md no empieza por el nombre del mundo');
assert.match(r.md,/4 fichas · 1 personaje · 1 lugar · 1 facción · 1 artefacto/,'el recuento de la biblia está mal escrito: '+r.md.split('\n')[4]);
assert.ok(r.md.indexOf('## Personajes')<r.md.indexOf('## Lugares')&&r.md.indexOf('## Lugares')<r.md.indexOf('## Facciones'),'la biblia .md no va ordenada por tipo');
assert.match(r.md,/## Índice/,'la biblia .md no tiene índice');
// Web
for(const h of [r.html,r.htmlVacio,r.informe]){
  assert.ok(h.startsWith('<!DOCTYPE html>')&&h.trim().endsWith('</html>'),'html incompleto');
  assert.ok(!/(src|href)=["']https?:/i.test(h)&&!/@import|url\(https?:/i.test(h),'un entregable pide algo a Internet');
}
assert.ok(!r.html.includes('<script>alert(1)</script>'),'la biblia web deja colar código escrito en una ficha');
assert.ok(!r.html.includes('<Roto>'),'la biblia web no escapa el nombre del mundo');
const enlaces=[...r.html.matchAll(/<a href="#(f-[^"]+)">([^<]+)<\/a>/g)].filter(m=>!/<li>/.test(r.html.slice(m.index-4,m.index)));
const textos=enlaces.map(m=>m[2]);
assert.ok(textos.includes('Gremio de Sal')&&textos.includes('Lola Brisa'),'la biblia web no enlaza los nombres de otras fichas: '+textos);
assert.ok(!textos.includes('Faro'),'«Faro» enlazó dentro de «Faro Norte»: parte nombres largos');
for(const m of enlaces)assert.ok(r.html.includes('id="'+m[1]+'"'),'enlace a una ficha que no existe: '+m[1]);
assert.ok(/class="tipo">facción</.test(r.html)&&!/>(Lugare|Faccione|Regla del mund)</.test(r.html),'las etiquetas de tipo están mal escritas');
assert.match(r.html,/id="busca"/,'la biblia web no tiene buscador');
assert.match(r.htmlVacio,/aún no tiene fichas/,'la biblia vacía no lo dice');
// Informe de Ojos: 4,48 no llega a AA normal (4,5) pero sí a AA grande (3)
assert.match(r.informe,/AA texto normal \(4,5:1\)<\/th><td><b class="no">NO CUMPLE/,'el informe da por bueno un contraste de 4,48 para texto normal');
assert.match(r.informe,/AA texto grande \(3:1\)<\/th><td><b class="si">CUMPLE/,'el informe suspende un contraste que sí vale para texto grande');
assert.match(r.informe,/7.5%/,'el informe no lleva las cifras de la comparación');
console.log('OK MundoForge y Ojos entregan: biblia .md ordenada, biblia web con índice, buscador y fichas enlazadas, informe de calidad con veredictos WCAG; sin Internet y sin código colado');
