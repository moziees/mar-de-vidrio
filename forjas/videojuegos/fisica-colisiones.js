/* Videojuegos Pro · física y colisiones offline */
(function(g){'use strict';
function aabb(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function circle(a,b){const dx=a.x-b.x,dy=a.y-b.y,r=(a.r||0)+(b.r||0);return dx*dx+dy*dy<=r*r}
function resolveAABB(m,s){if(!aabb(m,s))return {hit:false,x:0,y:0};const l=s.x-(m.x+m.w),r=(s.x+s.w)-m.x,t=s.y-(m.y+m.h),b=(s.y+s.h)-m.y;const dx=Math.abs(l)<r?l:r,dy=Math.abs(t)<b?t:b;return Math.abs(dx)<Math.abs(dy)?{hit:true,x:dx,y:0}:{hit:true,x:0,y:dy}}
class SpatialHash{
  constructor(cell=64){this.cell=Math.max(1,cell);this.cells=new Map()}
  key(x,y){return x+','+y} clear(){this.cells.clear()}
  range(o){const c=this.cell;return [Math.floor(o.x/c),Math.floor(o.y/c),Math.floor((o.x+(o.w||0))/c),Math.floor((o.y+(o.h||0))/c)]}
  insert(o){const [x0,y0,x1,y1]=this.range(o);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=this.key(x,y);let a=this.cells.get(k);if(!a)this.cells.set(k,a=[]);a.push(o)}return o}
  query(o){const out=new Set(),[x0,y0,x1,y1]=this.range(o);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)for(const v of this.cells.get(this.key(x,y))||[])out.add(v);return [...out]}
}
function integrate(body,dt,gravity={x:0,y:0}){body.vx=(body.vx||0)+(gravity.x||0)*dt;body.vy=(body.vy||0)+(gravity.y||0)*dt;body.x+=(body.vx||0)*dt;body.y+=(body.vy||0)*dt;return body}
g.MDVGamePhysics={aabb,circle,resolveAABB,SpatialHash,integrate};
})(globalThis);
