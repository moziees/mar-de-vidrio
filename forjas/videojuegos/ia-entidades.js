/* Videojuegos Pro · IA de entidades: FSM + A* */
(function(g){'use strict';
class FSM{
  constructor(states={},initial=''){this.states=states;this.state='';if(initial)this.set(initial)}
  set(id,ctx){if(id===this.state)return;this.states[this.state]?.exit?.(ctx);if(!this.states[id])throw Error('Estado inexistente: '+id);this.state=id;this.states[id]?.enter?.(ctx)}
  update(dt,ctx){return this.states[this.state]?.update?.(dt,ctx,this)}
}
function aStar(start,goal,neighbors,cost=(a,b)=>1,heuristic=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),key=n=>n.x+','+n.y){
  const open=[start],came=new Map(),gscore=new Map([[key(start),0]]),fscore=new Map([[key(start),heuristic(start,goal)]]),nodes=new Map([[key(start),start]]),goalKey=key(goal);
  while(open.length){open.sort((a,b)=>(fscore.get(key(a))??Infinity)-(fscore.get(key(b))??Infinity));const cur=open.shift(),ck=key(cur);if(ck===goalKey){const path=[nodes.get(ck)||cur];let k=ck;while(came.has(k)){k=came.get(k);path.push(nodes.get(k))}return path.reverse()}
    for(const n of neighbors(cur)||[]){const nk=key(n);nodes.set(nk,n);const tentative=(gscore.get(ck)??Infinity)+cost(cur,n);if(tentative<(gscore.get(nk)??Infinity)){came.set(nk,ck);gscore.set(nk,tentative);fscore.set(nk,tentative+heuristic(n,goal));if(!open.some(x=>key(x)===nk))open.push(n)}}
  }return [];
}
function gridNeighbors(grid,n,passable=v=>v!==1){const out=[],dirs=[[1,0],[-1,0],[0,1],[0,-1]];for(const[dX,dY]of dirs){const x=n.x+dX,y=n.y+dY;if(y>=0&&y<grid.length&&x>=0&&x<(grid[y]?.length||0)&&passable(grid[y][x]))out.push({x,y})}return out}
g.MDVGameAI={FSM,aStar,gridNeighbors};
})(globalThis);
