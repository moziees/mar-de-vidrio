// Odisea, Ilíada y Nexo siguen dentro de las forjas de PubliForge (estudio, modos, prompts y botones).
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),pf=p=>fs.readFileSync(path.join(root,'PubliForge',p),'utf8');
assert(fs.existsSync(path.join(root,'PubliForge/src/components/NuevasForjasStudio.tsx')),'falta el estudio de Odisea, Ilíada y Nexo');
const app=pf('src/App.tsx');assert(app.includes('<NuevasForjasStudio')&&/activeMode === "odisea" \|\| activeMode === "iliada" \|\| activeMode === "nexo"/.test(app),'App no monta Odisea, Ilíada y Nexo');
for(const f of ['src/types/studio.ts','src/engine/aiPrompts.ts'])for(const m of ['odisea','iliada','nexo'])assert(pf(f).includes('| "'+m+'"'),f+': falta el modo '+m);
const pr=pf('src/engine/aiPrompts.ts');for(const t of ['Forja Odisea: trabajo en conjunto','Forja Ilíada: autoempleo','Forja Nexo: conectas piezas'])assert(pr.includes(t),'falta el prompt: '+t);
for(const f of ['src/components/HubStudio.tsx','src/components/TopBar.tsx'])for(const m of ['odisea','iliada','nexo'])assert(pf(f).includes('id: "'+m+'"'),f+': falta el botón '+m);
const js=pf('dist-mdv/forjas-mdv.js');assert(js.includes('Forja Odisea')&&js.includes('Forja Nexo'),'dist-mdv sin compilar con Odisea y Nexo');
const fpc=fs.readFileSync(path.join(root,'estudios/forjas-pc.js'),'utf8');assert(/odisea: 'Odisea', iliada: 'Ilíada', nexo: 'Nexo'/.test(fpc),'Mar de Vidrio no titula sus ventanas');
console.log('ODISEA_ILIADA_NEXO_OK');
