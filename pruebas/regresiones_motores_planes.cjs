// Motores: cruce de claves Gemini–MiniMax avisado, DeepSeek en el automático gratis, y la ventana de Motores con su lista de siempre.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'fuentes/core/chat-base.js'),'utf8');
const i=src.indexOf('function keyProviderMismatch(m){'),j=src.indexOf('function editEntry(',i);
const c={};vm.createContext(c);vm.runInContext(src.slice(i,j),c);
assert(/Gemini/.test(c.keyProviderMismatch({id:'minimax',name:'MiniMax',type:'openai',url:'https://api.minimax.io/v1/chat/completions',key:'AIzaSyA12345678901234567890'})||''),'clave de Gemini en MiniMax: avisa');
assert(/API key de Google/.test(c.keyProviderMismatch({type:'gemini',url:'https://generativelanguage.googleapis.com',key:'sk-mm-1234567890abcdef'})||''),'clave de otro en Gemini: avisa');
assert.equal(c.keyProviderMismatch({type:'gemini',url:'https://generativelanguage.googleapis.com',key:'AIzaSyA12345678901234567890'}),null,'clave correcta: sin aviso');
assert(/const FREE_ORDER = \[[^\]]*'ovhdeepseek'/.test(src)&&/id:'ovhdeepseek', group:'free'/.test(src),'DeepSeek en el automático gratis');
assert(/\['local','En tu PC'\],\['free','Gratis · sin clave'\],\['online','Con clave'\]/.test(src),'la ventana de Motores lista como siempre: En tu PC · Gratis · Con clave');
console.log('MOTORES_PLANES_OK');
