const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx=vm.createContext({console,TextEncoder,Uint8Array,Blob,DOMException,AbortController});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../workspace/flujo.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'flujo-browser.js'),'utf8'),ctx);
