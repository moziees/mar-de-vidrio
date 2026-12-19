/* Forja Calico 2D · juego 2D mínimo offline (API global MDVCalico2D). */
(function(g){'use strict';
const ANCHO=12, ALTO=8;
const VACIO=0, MURO=1, JUGADOR=2, ESTRELLA=3, META=4;
function nuevoMundo(){const m=Array.from({length:ALTO},()=>Array(ANCHO).fill(VACIO));
for(let x=0;x<ANCHO;x++){m[0][x]=MURO;m[ALTO-1][x]=MURO}
for(let y=0;y<ALTO;y++){m[y][0]=MURO;m[y][ANCHO-1]=MURO}
const jx=1,jy=1;m[jy][jx]=JUGADOR;
const estrellas=[[2,2],[5,3],[9,4]];
estrellas.forEach(([x,y])=>{if(m[y][x]===VACIO)m[y][x]=ESTRELLA});
const gx=ANCHO-2, gy=ALTO-2; m[gy][gx]=META;
return {grid:m, jugador:{x:jx,y:jy}, estrellas:estrellas.length, meta:{x:gx,y:gy}}}
function mover(mundo,dx,dy){const m=mundo.grid; const j=mundo.jugador;
const nx=j.x+dx, ny=j.y+dy; if(nx<0||nx>=ANCHO||ny<0||ny>=ALTO) return false;
const celda=m[ny][nx]; if(celda===MURO) return false;
if(celda===ESTRELLA){mundo.estrellas--; m[ny][nx]=VACIO}
if(celda===META && mundo.estrellas===0){return 'WIN'}
m[j.y][j.x]=VACIO; j.x=nx; j.y=ny; m[ny][nx]=JUGADOR; return true}
function ponerBloque(mundo,x,y){const m=mundo.grid;
if(x<=0||x>=ANCHO-1||y<=0||y>=ALTO-1) return false;
if(m[y][x]===VACIO){m[y][x]=MURO; return true}
if(m[y][x]===MURO){m[y][x]=VACIO; return 'removed'}
return false}
function estado(mundo){return JSON.stringify(mundo)}
function cargarEstado(json){return JSON.parse(json)}
function html(mundo){
  const m=mundo.grid; let filas='';
  for(let y=0;y<ALTO;y++){filas+='['+m[y].join(',')+'],'}
  return '<!doctype html><html><head><meta charset="utf-8"><title>Calico 2D</title><style>'+
  'body{font:16px monospace;background:#111;color:#eee;display:flex;flex-direction:column;align-items:center;height:100vh;margin:0}'+
  'canvas{border:2px solid #444;background:#000;image-rendering:pixelated}'+
  'button{margin:2px;padding:6px 12px;font:inherit;cursor:pointer}</style></head><body>'+
  '<canvas id="c" width="'+(ANCHO*32)+'" height="'+(ALTO*32)+'"></canvas>'+
  '<div><button onclick="mover(-1,0)">←</button><button onclick="mover(1,0)">→</button>'+
  '<button onclick="mover(0,-1)">↑</button><button onclick="mover(0,1)">↓</button></div>'+
  '<script>const ANCHO='+ANCHO+',ALTO='+ALTO+';const VACIO=0,MURO=1,JUGADOR=2,ESTRELLA=3,META=4;'+
  'let mundo='+JSON.stringify(mundo)+';const C=document.getElementById("c"),CTX=C.getContext("2d");'+
  'const COLS=["#000","#444","#0af","#ff0","#0f0"];function dibujar(){CTX.clearRect(0,0,C.width,C.height);'+
  'for(let y=0;y<ALTO;y++)for(let x=0;x<ANCHO;x++){CTX.fillStyle=COLS[mundo.grid[y][x]];CTX.fillRect(x*32,y*32,32,32)}'+
  'if(mundo.jugador){CTX.fillStyle="#fff";CTX.fillRect(mundo.jugador.x*32+8,mundo.jugador.y*32+8,16,16)}}'+
  'function mover(dx,dy){const m=mundo.grid,j=mundo.jugador,nx=j.x+dx,ny=j.y+dy;'+
  'if(nx<0||nx>=ANCHO||ny<0||ny>=ALTO)return;const c=m[ny][nx];if(c===MURO)return;'+
  'if(c===ESTRELLA){mundo.estrellas--;m[ny][nx]=VACIO}if(c===META&&mundo.estrellas===0){alert("¡Ganaste!");return}'+
  'm[j.y][j.x]=VACIO;j.x=nx;j.y=ny;m[ny][nx]=JUGADOR;dibujar()}'+
  'window.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")mover(-1,0);else if(e.key==="ArrowRight")mover(1,0);'+
  'else if(e.key==="ArrowUp")mover(0,-1);else if(e.key==="ArrowDown")mover(0,1)});dibujar();<\/script></body></html>';}
g.MDVCalico2D={ANCHO,ALTO,nuevoMundo,mover,ponerBloque,estado,cargarEstado,html};
})(globalThis);