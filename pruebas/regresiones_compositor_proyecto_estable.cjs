const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const js=fs.readFileSync(path.join(root,'estudios/montaje.js'),'utf8'),html=fs.readFileSync(path.join(root,'Mar_de_Vidrio.html'),'utf8');
const c=[
 ['campo nombre proyecto',html.includes('id="mtProyectoNombre"')&&html.includes('id="mtProyectoId"')],
 ['id estable',js.includes("mdv_montaje_id_v1")&&js.includes('const id=proyectoId')],
 ['creado estable',js.includes("mdv_montaje_creado_v1")&&js.includes('proyectoCreado')],
 ['manifiesto con nombre',js.includes("nombre:el('ProyectoNombre')")],
 ['capítulos estructurados',js.includes('const capitulos=escenas.map')&&js.includes('narrativaId:m.origen?.narrativaId')],
 ['importación conserva identidad',js.includes("proyectoId=id")&&js.includes("el('ProyectoNombre').value=p.nombre")]
];let ok=0;for(const [n,v] of c){console.log((v?'OK ':'FAIL ')+n);if(v)ok++;}console.log(ok+'/'+c.length);process.exit(ok===c.length?0:1);
