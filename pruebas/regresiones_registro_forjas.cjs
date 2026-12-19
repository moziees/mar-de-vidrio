// Registro único de forjas: menú, ventanas y chat salen del mismo sitio. Odisea, Ilíada y Nexo NO son forjas.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..'),t=p=>fs.readFileSync(path.join(root,p),'utf8');
const src=t('proyectos/registro-forjas.js'),html=t('Mar_de_Vidrio.html');
const c={document:{readyState:'loading',addEventListener(){}},globalThis:{}};c.globalThis=c;vm.createContext(c);
vm.runInContext(src+';this.R=MDV_REGISTRO_FORJAS;',c);
const R=c.R;assert(R.length>=20,'el registro tiene las forjas');
for(const f of R){
  assert(f.id&&f.nombre&&f.boton&&f.que&&Array.isArray(f.ia)&&Array.isArray(f.ventana),'forja incompleta: '+f.id);
  const m=new RegExp('<button[^>]*id="'+f.boton+'"[^>]*>[\\s\\S]*?<span>([^<]*)</span>').exec(html);
  assert(m,'falta en el menú el botón de '+f.nombre);
  assert.equal(m[1],f.nombre,'el nombre del menú no se cambia: '+f.boton);
}
assert(!R.some(f=>/odisea|iliada|ilíada|nexo/i.test(f.id+' '+f.nombre)),'Odisea, Ilíada y Nexo NO son forjas');
assert(new Set(R.map(f=>f.id)).size===R.length,'ids repetidos');
assert(/<script src="proyectos\/registro-forjas\.js"><\/script>/.test(html),'el registro se carga en la casa');
assert(/forjas\.lista/.test(src)&&/forjas\.abrir/.test(src)&&/forjas\.comprobar/.test(src),'la IA usa el mismo registro');
assert(!/function mdvNfConstruir/.test(t('proyectos/nuevas-forjas.js')),'Odisea e Ilíada siguen en su ventana propia');
assert(src.indexOf("b.removeAttribute('onclick')")<src.indexOf('b.onclick ='),'primero se quita el onclick del HTML y después se pone la acción (si no, el botón no hace nada)');
console.log('REGISTRO_FORJAS_OK',R.length);
