/* Forja Música Pro · mezcla y WAV offline */
(function(g){'use strict';
function mix(tracks,length){length=length||Math.max(0,...(tracks||[]).map(t=>(t.samples||t).length));const out=new Float32Array(length);for(const t of tracks||[]){const s=t.samples||t,gain=Number(t.gain??1),offset=Math.max(0,Number(t.offset||0)|0);for(let i=0;i<s.length&&i+offset<length;i++)out[i+offset]+=Number(s[i]||0)*gain}for(let i=0;i<out.length;i++)out[i]=Math.max(-1,Math.min(1,out[i]));return out}
function wav(samples,sampleRate=44100,channels=1){const s=samples instanceof Float32Array?samples:new Float32Array(samples||[]),buf=new ArrayBuffer(44+s.length*2),v=new DataView(buf),str=(o,x)=>{for(let i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))};str(0,'RIFF');v.setUint32(4,36+s.length*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*channels*2,true);v.setUint16(32,channels*2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,s.length*2,true);for(let i=0;i<s.length;i++){const x=Math.max(-1,Math.min(1,s[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}return buf}
function rms(samples){let n=0;for(const x of samples||[])n+=x*x;return Math.sqrt(n/Math.max(1,(samples||[]).length))}
g.MDVAudioPro={mix,wav,rms};
})(globalThis);
