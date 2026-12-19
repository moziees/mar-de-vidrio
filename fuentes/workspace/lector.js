// Lectura local en bytes. LF nunca forma parte de una secuencia UTF-8 multibyte.
(function(root){
  'use strict';
  async function lines(file,path,start,end,signal,limit=262144){
    const decoder=new TextDecoder('utf-8',{ignoreBOM:true});
    const rows=[];
    let line=1,begin=0,used=0;
    const finish=(more,next,offset)=>({
      text:'Líneas '+start+'–'+(rows.length?next-1:'sin datos')+' de '+path+'\n'+rows.join('\n')+
        (offset==null?'':'\n[Continúa con range desde el byte '+offset+' para la línea '+next+']'),
      size:file.size,hasMore:more,nextLine:next,rangeOffset:offset
    });
    async function add(stop,block,base){
      if(line<start)return true;
      if(stop-begin>limit-used)return false;
      const bytes=begin>=base?block.subarray(begin-base,stop-base):new Uint8Array(await file.slice(begin,stop).arrayBuffer());
      signal?.throwIfAborted();
      const row=String(line).padStart(6,' ')+' | '+decoder.decode(bytes).replace(/\r$/,'');
      used+=row.length+1;
      rows.push(row);
      return true;
    }
    const step=Math.min(262144,Math.max(16384,limit));
    for(let base=0;base<file.size;base+=step){
      signal?.throwIfAborted();
      const block=new Uint8Array(await file.slice(base,base+step).arrayBuffer());
      signal?.throwIfAborted();
      if(!block.length)throw Error('Lectura vacía en el byte '+base+' de '+path);
      for(let i=block.indexOf(10);i!==-1;i=block.indexOf(10,i+1)){
        if(line>=start&&!await add(base+i,block,base))return finish(true,line,begin);
        begin=base+i+1;
        if(++line>end)return finish(begin<file.size,line);
      }
      if(line>=start&&base+block.length-begin>limit-used)return finish(true,line,begin);
      if(base+block.length===file.size&&begin<file.size){
        if(!await add(file.size,block,base))return finish(true,line,begin);
        line++;
      }
    }
    return finish(false,line);
  }
  // Una petición, una instantánea del archivo y memoria limitada a la ventana activa.
  async function whole(file,signal,limit,goal='',progress){
    const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
    const terms=[...new Set((goal.toLowerCase().match(/[\p{L}\p{N}_$.-]{4,}/gu)||[]))].slice(0,24);
    const cap=Math.max(128,limit-240),edge=Math.floor(cap/4);
    let offset=0,all='',head='',tail='',best='',bestAt=0,score=-1,previous='',chars=0,lines=0;
    const step=256*1024;
    while(offset<file.size){
      signal?.throwIfAborted();
      const end=Math.min(file.size,offset+step);
      const data=await file.slice(offset,end).arrayBuffer();
      signal?.throwIfAborted();
      if(data.byteLength!==end-offset)throw Error('Lectura incompleta en el byte '+offset);
      const text=decoder.decode(data,{stream:end<file.size});
      if(all!==null)all=all.length+text.length<=cap?all+text:null;
      if(head.length<edge)head+=text.slice(0,edge-head.length);
      tail=(tail+text).slice(-edge);
      const sample=previous+text;
      const lower=sample.toLowerCase();
      let rank=0,hit=-1;
      for(const term of terms){
        const index=lower.indexOf(term);
        if(index!==-1){rank++;if(hit<0)hit=index;}
      }
      if(rank>score){
        const start=Math.max(0,(hit<0?Math.floor(sample.length/2):hit)-edge);
        best=sample.slice(start,start+2*edge);
        bestAt=chars-previous.length+start;score=rank;
      }
      previous=sample.slice(-256);
      for(let i=text.indexOf('\n');i>=0;i=text.indexOf('\n',i+1))lines++;
      chars+=text.length;offset=end;
      progress?.(offset,file.size);
    }
    const clean=t=>t.replace(/^[\uDC00-\uDFFF]|[\uD800-\uDBFF]$/g,'');
    const count=lines+(chars&&!tail.endsWith('\n')?1:0);
    const info='Lectura local completa: '+offset+'/'+file.size+' bytes, '+count+' líneas.';
    const view=all===null?info+' Extractos para el modelo. Usa lines, scan o range si necesitas otro detalle.\n[Inicio]\n'+clean(head)+'\n[Carácter '+bestAt+']\n'+clean(best)+'\n[Final]\n'+clean(tail):info+'\n'+all;
    return {text:view,size:file.size,bytesRead:offset,complete:true,binary:false,truncated:all===null};
  }
  root.MDVLector=Object.freeze({lines,whole});
})(globalThis);
