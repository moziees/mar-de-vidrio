/* Videojuegos Pro · núcleo determinista y reutilizable */
(function(g){'use strict';
class FixedStepClock{
  constructor(step=1/60,maxFrame=.25){this.step=step;this.maxFrame=maxFrame;this.acc=0;this.last=null;this.t=0}
  reset(now=0){this.acc=0;this.last=now;this.t=0}
  advance(now,update,render){if(this.last==null)this.last=now;let dt=Math.min(this.maxFrame,Math.max(0,(now-this.last)/1000));this.last=now;this.acc+=dt;let n=0;while(this.acc>=this.step){update(this.step,this.t);this.acc-=this.step;this.t+=this.step;n++}if(render)render(this.acc/this.step);return n}
}
class StateStack{
  constructor(initial=null){this.stack=[];if(initial)this.push(initial)}
  push(s){this.stack.push(s);s?.enter?.();return s} pop(){const s=this.stack.pop();s?.exit?.();return s}
  replace(s){this.pop();return this.push(s)} current(){return this.stack[this.stack.length-1]||null}
  update(dt,ctx){return this.current()?.update?.(dt,ctx)} render(ctx,a){return this.current()?.render?.(ctx,a)}
}
class SceneStore{
  constructor(){this.map=new Map();this.active=''} register(id,scene){if(!id)throw Error('Escena sin id');this.map.set(String(id),scene);return scene}
  use(id,ctx){const next=this.map.get(String(id));if(!next)throw Error('Escena inexistente: '+id);if(this.active)this.map.get(this.active)?.exit?.(ctx);this.active=String(id);next.enter?.(ctx);return next}
  current(){return this.map.get(this.active)||null}
}
function validateGameSpec(spec){const e=[];if(!spec||typeof spec!=='object')e.push('spec no es objeto');if(spec&&typeof spec.nombre!=='string')e.push('falta nombre');return {ok:!e.length,errors:e}}
g.MDVGameCore={FixedStepClock,StateStack,SceneStore,validateGameSpec};
})(globalThis);
