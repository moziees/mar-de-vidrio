/* Forjas de motores locales: interfaz propia, sin red ni código ofuscado. */
(function(g){
  'use strict';
  const specs = [
  {
    "slug": "decimal",
    "title": "CálculoForge · decimales",
    "tool": "motores.calculo",
    "engine": "bignumber.js",
    "fields": [
      {
        "key": "a",
        "label": "Primer número",
        "value": "9007199254740993",
        "json": false
      },
      {
        "key": "op",
        "label": "Operación",
        "value": "add",
        "json": false
      },
      {
        "key": "b",
        "label": "Segundo número",
        "value": "0.01",
        "json": false
      }
    ],
    "fixed": {
      "engine": "bignumber"
    }
  },
  {
    "slug": "fracciones",
    "title": "FracciónForge",
    "tool": "motores.calculo",
    "engine": "fraction.js",
    "fields": [
      {
        "key": "a",
        "label": "Primera fracción",
        "value": "1/3",
        "json": false
      },
      {
        "key": "op",
        "label": "Operación",
        "value": "add",
        "json": false
      },
      {
        "key": "b",
        "label": "Segunda fracción",
        "value": "1/6",
        "json": false
      }
    ],
    "fixed": {
      "engine": "fraction"
    }
  },
  {
    "slug": "javascript",
    "title": "JavaScriptForge · análisis",
    "tool": "motores.codigo",
    "engine": "acorn",
    "fields": [
      {
        "key": "filename",
        "label": "Nombre del archivo",
        "value": "entrada.js",
        "json": false
      },
      {
        "key": "source",
        "label": "Código fuente",
        "value": "export function suma(a,b) { return a+b; }",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "typescript",
    "title": "TypeScriptForge",
    "tool": "motores.codigo",
    "engine": "typescript",
    "fields": [
      {
        "key": "filename",
        "label": "Nombre del archivo",
        "value": "entrada.ts",
        "json": false
      },
      {
        "key": "source",
        "label": "Código fuente",
        "value": "const puntos: number = 42;\nexport { puntos };",
        "json": false
      }
    ],
    "fixed": {
      "typescript": true
    }
  },
  {
    "slug": "sintaxis",
    "title": "ÁrbolForge · Tree-sitter",
    "tool": "motores.arbol",
    "engine": "tree-sitter",
    "fields": [
      {
        "key": "source",
        "label": "Código JavaScript",
        "value": "function hello() { return 1; }",
        "json": false
      },
      {
        "key": "query",
        "label": "Consulta estructural opcional",
        "value": "(function_declaration name: (identifier) @name)",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "protobuf",
    "title": "DatosForge · Protobuf",
    "tool": "motores.protobuf",
    "engine": "protobufjs",
    "fields": [
      {
        "key": "schema",
        "label": "Esquema .proto",
        "value": "syntax = \"proto3\";\nmessage Demo { string name = 1; int32 n = 2; }",
        "json": false
      },
      {
        "key": "type",
        "label": "Tipo de mensaje",
        "value": "Demo",
        "json": false
      },
      {
        "key": "data",
        "label": "Datos JSON",
        "value": {
          "name": "hola",
          "n": 4
        },
        "json": true
      }
    ],
    "fixed": {}
  },
  {
    "slug": "presentaciones",
    "title": "PresentaForge · PPTX",
    "tool": "motores.presentacion",
    "engine": "pptxgenjs",
    "fields": [
      {
        "key": "slides",
        "label": "Diapositivas JSON",
        "value": [
          {
            "title": "Mar de Vidrio",
            "text": "Una presentación creada sin conexión."
          }
        ],
        "json": true
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "graficos",
    "title": "GráficoForge · Plotly",
    "tool": "motores.grafico",
    "engine": "plotly",
    "fields": [
      {
        "key": "data",
        "label": "Series de datos JSON",
        "value": [
          {
            "x": [
              "A",
              "B",
              "C"
            ],
            "y": [
              4,
              7,
              5
            ],
            "type": "bar"
          }
        ],
        "json": true
      },
      {
        "key": "layout",
        "label": "Diseño JSON",
        "value": {
          "title": "Mi gráfico"
        },
        "json": true
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "compilacion",
    "title": "CompilaForge · esbuild",
    "tool": "motores.compilar",
    "engine": "esbuild",
    "fields": [
      {
        "key": "files",
        "label": "Archivos del proyecto (JSON)",
        "value": {
          "main.ts": "import {suma} from \"./suma\";\nconsole.log(suma(2, 3));",
          "suma.ts": "export const suma=(a:number,b:number)=>a+b;"
        },
        "json": true
      },
      {
        "key": "entry",
        "label": "Archivo de entrada",
        "value": "main.ts",
        "json": false
      },
      {
        "key": "path",
        "label": "Ruta opcional del JavaScript compilado",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "documentos",
    "title": "DocumentoForge · Markdown",
    "tool": "motores.markdown",
    "engine": "marked",
    "fields": [
      {
        "key": "title",
        "label": "Título",
        "value": "Manual de Mar de Vidrio",
        "json": false
      },
      {
        "key": "source",
        "label": "Markdown",
        "value": "# Manual\n\n## Objetivo\n\nCrear y compartir documentos.\n\n| Motor | Estado |\n|---|---|\n| Local | Operativo |\n\n- Editar\n- Exportar",
        "json": false
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "formulas",
    "title": "FórmulaForge · MathJax",
    "tool": "motores.formula",
    "engine": "mathjax",
    "fields": [
      {
        "key": "tex",
        "label": "Fórmula LaTeX",
        "value": "\\int_0^1 x^2\\,dx=\\frac{1}{3}",
        "json": false
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "resaltado",
    "title": "CódigoForge · Prism",
    "tool": "motores.resaltar",
    "engine": "prismjs",
    "fields": [
      {
        "key": "language",
        "label": "Lenguaje (javascript, python, typescript, json, sql, markdown, yaml, bash, c, cpp, java, rust, go)",
        "value": "python",
        "json": false
      },
      {
        "key": "source",
        "label": "Código",
        "value": "def suma(a, b):\n    return a + b\n\nprint(suma(2, 3))",
        "json": false
      },
      {
        "key": "title",
        "label": "Título",
        "value": "Código documentado",
        "json": false
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "editor",
    "title": "EditorForge · CodeMirror",
    "tool": "motores.editar",
    "engine": "codemirror",
    "fields": [
      {
        "key": "filename",
        "label": "Nombre del archivo",
        "value": "programa.js",
        "json": false
      },
      {
        "key": "source",
        "label": "Contenido",
        "value": "function suma(a, b) {\n  return a + b;\n}\nconsole.log(suma(2, 3));\n",
        "json": false
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "mapa-fuente",
    "title": "DepuraForge · mapas de código",
    "tool": "motores.mapa_fuente",
    "engine": "source-map-js",
    "fields": [
      {
        "key": "filename",
        "label": "Archivo generado",
        "value": "bundle.js",
        "json": false
      },
      {
        "key": "mappings",
        "label": "Correspondencias JSON",
        "value": [
          {
            "generated": {
              "line": 1,
              "column": 0
            },
            "original": {
              "line": 4,
              "column": 2
            },
            "source": "src/main.js",
            "name": "suma"
          }
        ],
        "json": true
      },
      {
        "key": "sourcesContent",
        "label": "Fuentes originales JSON",
        "value": {
          "src/main.js": "// módulo\n\n\n  function suma(a,b) { return a+b; }"
        },
        "json": true
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "animacion",
    "title": "AnimaciónForge · Motion",
    "tool": "motores.animacion",
    "engine": "motion",
    "fields": [
      {
        "key": "title",
        "label": "Título",
        "value": "Animación local",
        "json": false
      },
      {
        "key": "scene",
        "label": "Escena y pistas JSON",
        "value": {
          "width": 640,
          "height": 360,
          "background": "#17263d",
          "layers": [
            {
              "text": "Mar de Vidrio",
              "x": 30,
              "y": 70,
              "width": 150,
              "height": 80,
              "color": "#147d99",
              "keyframes": {
                "x": [
                  0,
                  320,
                  0
                ],
                "rotate": [
                  0,
                  180,
                  360
                ]
              },
              "duration": 4,
              "repeat": "infinite"
            },
            {
              "text": "Motor local",
              "x": 300,
              "y": 230,
              "width": 120,
              "height": 60,
              "color": "#8c4eb4",
              "keyframes": {
                "scale": [
                  1,
                  1.3,
                  1
                ],
                "opacity": [
                  0.5,
                  1,
                  0.5
                ]
              },
              "duration": 2,
              "repeat": "infinite"
            }
          ]
        },
        "json": true
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "react",
    "title": "AplicaciónForge · React",
    "tool": "motores.react",
    "engine": "react-stack",
    "fields": [
      {
        "key": "title",
        "label": "Título",
        "value": "Aplicación interactiva",
        "json": false
      },
      {
        "key": "files",
        "label": "Archivos JSX/TSX del proyecto (JSON)",
        "value": {
          "main.jsx": "import React, {useState} from \"react\";\nimport {createRoot} from \"react-dom/client\";\nimport {titulo} from \"./datos.js\";\nfunction App(){const [n,setN]=useState(0);return <main><h1>{titulo}</h1><p>Contador: {n}</p><button onClick={()=>setN(n+1)}>Sumar</button></main>}\ncreateRoot(document.getElementById(\"root\")).render(<App/>);",
          "datos.js": "export const titulo = \"Mi aplicación local\";"
        },
        "json": true
      },
      {
        "key": "entry",
        "label": "Entrada",
        "value": "main.jsx",
        "json": false
      },
      {
        "key": "css",
        "label": "Estilos CSS",
        "value": "body{font:18px system-ui;color:#17233a;padding:2rem}button{padding:.75rem 1.2rem;background:#147d99;color:white;border:0;border-radius:8px}",
        "json": false
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  },
  {
    "slug": "css",
    "title": "EstiloForge · PostCSS",
    "tool": "motores.css",
    "engine": "postcss-stack",
    "fields": [
      {
        "key": "source",
        "label": "CSS original",
        "value": ".panel{color:var(--principal);margin-left:2px;zoom:1;}",
        "json": false
      },
      {
        "key": "variables",
        "label": "Sustituciones de variables JSON",
        "value": {
          "--principal": "#147d99"
        },
        "json": true
      },
      {
        "key": "renameProperties",
        "label": "Renombrar propiedades JSON",
        "value": {
          "margin-left": "margin-inline-start"
        },
        "json": true
      },
      {
        "key": "removeProperties",
        "label": "Eliminar propiedades JSON",
        "value": [
          "zoom"
        ],
        "json": true
      },
      {
        "key": "path",
        "label": "Ruta opcional del proyecto",
        "value": "",
        "json": false
      }
    ],
    "fixed": {}
  }
];
  function mount(slug,panel){
    const spec=specs.find(x=>x.slug===slug), root=document.getElementById('motor-forja-'+slug);
    if(!spec||!root)throw Error('Forja desconocida: '+slug);
    if(root.dataset.mounted)return;root.dataset.mounted='1';
    const el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x};
    const head=el('h3',spec.title);root.append(head,el('p','Motor local: '+spec.engine+'. Edita, ejecuta, revisa y guarda la creación.'));
    const fields=new Map();let result=null,controller=null,editor=null,previewUrl=null;
    for(const f of spec.fields){
      const wrap=el('label',f.label), value=typeof f.value==='string'?f.value:JSON.stringify(f.value,null,2);
      wrap.style.display='block';wrap.style.margin='10px 0';
      let input;
      if(f.key==='op'){
        input=el('select');for(const op of ['add','sub','mul','div','pow',...(spec.engine==='bignumber.js'?['sqrt']:[])]){const opt=el('option',op);opt.value=op;input.append(opt);}
      }else if(f.json||['source','schema','query','tex','css'].includes(f.key)){input=el('textarea');input.rows=f.json?8:5;}
      else input=el('input');
      input.value=value;input.style.width='100%';input.style.display='block';input.style.font='inherit';wrap.append(input);root.append(wrap);fields.set(f.key,input);
    }
    const controls=el('div');controls.style.display='flex';controls.style.flexWrap='wrap';controls.style.gap='6px';
    const button=(label,fn)=>{const b=el('button',label);b.type='button';b.className='panel-btn';b.addEventListener('click',fn);controls.append(b);return b};
    const output=el('pre');output.style.whiteSpace='pre-wrap';output.style.overflowWrap='anywhere';output.setAttribute('aria-label','Resultado de la forja');
    const status=el('p','Preparado');status.setAttribute('role','status');
    const execute=button('Ejecutar',async()=>{
      if(controller)return;const c=new AbortController();controller=c;result=null;output.textContent='';status.textContent='Trabajando…';execute.disabled=true;stop.disabled=false;download.disabled=true;artifact.disabled=true;previewButton.disabled=true;preview.hidden=true;preview.removeAttribute('src');if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
      try{
        const input={...spec.fixed};for(const f of spec.fields){const value=f.key==='source'&&editor?editor.getValue():fields.get(f.key).value;if(f.key==='path'&&!value.trim())continue;input[f.key]=f.json?JSON.parse(value):value;}
        if(input.op==='sqrt')delete input.b;
        const value=await g.MDVMotores.run({id:spec.tool,input},c.signal);c.signal.throwIfAborted();result=value;output.textContent=JSON.stringify(value,null,2);status.textContent=value.ok===false?'Diagnóstico: hay errores':value.persistente===false?'Creación temporal: descarga antes de cerrar':'Operación completada';download.disabled=false;artifact.disabled=!value.galeria;previewButton.disabled=!(value.galeria&&/\.(html|svg)$/i.test(value.nombre||''));
      }catch(e){status.textContent=c.signal.aborted?'Operación detenida':String(e.message||e);}
      finally{if(controller===c)controller=null;execute.disabled=false;stop.disabled=true;}
    });
    const stop=button('Detener',()=>{controller?.abort();status.textContent='Deteniendo…';});stop.disabled=true;
    const download=button('Descargar resultado',()=>{
      if(result===null)return;const ts=result.javascript;const binary=typeof ts==='string';const blob=new Blob([binary?ts:JSON.stringify(result,null,2)],{type:binary?'text/javascript':'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download=slug+(binary?'.js':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    });download.disabled=true;
    const artifact=button('Descargar creación de Galería',()=>{if(result?.galeria&&typeof g.galDescargar==='function')g.galDescargar(result.galeria);});artifact.disabled=true;
    const preview=document.createElement('iframe');preview.title='Vista previa de la creación';preview.setAttribute('sandbox','allow-scripts');preview.style.cssText='width:100%;height:420px;background:white;border:1px solid #8794a5';preview.hidden=true;
    const previewButton=button('Vista previa',()=>{const piece=typeof galeriaItems!=='undefined'?galeriaItems.find(x=>x.uid===result?.galeria):null;if(!piece?.blob){status.textContent='Creación no disponible en Galería';return}if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(piece.blob);preview.src=previewUrl;preview.hidden=false;});previewButton.disabled=true;
    if(slug==='editor'){
      const modes={js:'javascript',mjs:'javascript',ts:'text/typescript',json:'application/json',py:'python',html:'htmlmixed',xml:'xml',css:'css',md:'markdown',sql:'text/x-sql'};
      const changeMode=()=>editor?.setOption('mode',modes[fields.get('filename').value.split('.').pop().toLowerCase()]||'text/plain');
      const advanced=button('Editor avanzado',async()=>{if(editor){editor.refresh();editor.focus();return}advanced.disabled=true;try{const CM=await g.MDVMotores.editorEngine();editor=CM.fromTextArea(fields.get('source'),{lineNumbers:true,matchBrackets:true,autoCloseBrackets:true,lineWrapping:true,indentUnit:2});editor.setSize('100%',340);changeMode();editor.focus();}catch(e){status.textContent=String(e.message||e)}finally{advanced.disabled=false}});
      fields.get('filename').addEventListener('change',changeMode);
      const file=document.createElement('input');file.type='file';file.setAttribute('aria-label','Abrir archivo de texto');file.addEventListener('change',async()=>{try{const f=file.files[0];if(!f)return;const value=await f.text();fields.get('filename').value=f.name;if(editor)editor.setValue(value);else fields.get('source').value=value;changeMode();status.textContent='Archivo abierto; edita y guarda';}catch(e){status.textContent=String(e.message||e)}});controls.append(file);
      const search=el('input');search.placeholder='Buscar texto';search.setAttribute('aria-label','Buscar en editor');controls.append(search);
      button('Buscar siguiente',()=>{if(!editor||!search.value)return;let cursor=editor.getSearchCursor(search.value,editor.getCursor('end'));if(!cursor.findNext()){cursor=editor.getSearchCursor(search.value,{line:0,ch:0});if(!cursor.findNext()){status.textContent='Texto no encontrado';return}}editor.setSelection(cursor.from(),cursor.to());editor.scrollIntoView(cursor.from());editor.focus()});
    }
    const install=button('Copiar motor al proyecto',async()=>{if(controller)return;const c=new AbortController();controller=c;execute.disabled=true;stop.disabled=false;install.disabled=true;try{const value=await g.MDVMotores.run({id:'motores.instalar',input:{id:spec.engine}},c.signal);output.textContent=JSON.stringify(value,null,2);status.textContent='Biblioteca copiada y comprobada';}catch(e){status.textContent=String(e.message||e)}finally{controller=null;execute.disabled=false;stop.disabled=true;install.disabled=false}});
    if(spec.engine==='esbuild')install.hidden=true; // compilador del propio entorno; no se afirma que sea una biblioteca exportada por este adaptador.
    root.append(controls,status,preview,output);
  }
  g.MDVMotorForjas={specs,mount};
})(globalThis);
