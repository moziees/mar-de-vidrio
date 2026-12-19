const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');

// Adaptador File System Access para ejercitar las funciones de la aplicación sobre disco.
async function handleAt(filename) {
  let initial;
  try { initial = await fs.lstat(filename); }
  catch (error) {
    if (error.code === 'ENOENT') throw new DOMException('No existe', 'NotFoundError');
    throw error;
  }
  const handle = {
    name: path.basename(filename), identity: initial.dev + '/' + initial.ino,
    isSameEntry: async other => handle.identity === other.identity,
    queryPermission: async () => 'granted'
  };
  if (!initial.isDirectory()) {
    return Object.assign(handle, {kind: 'file', getFile: async () => {
      const st = await fs.stat(filename);
      return {size: st.size, lastModified: st.mtimeMs};
    }});
  }
  const child = async (name, kind) => {
    const entry = await handleAt(path.join(filename, name));
    if (entry.kind !== kind) throw new DOMException('Tipo distinto', 'TypeMismatchError');
    return entry;
  };
  return Object.assign(handle, {
    kind: 'directory',
    getFileHandle: name => child(name, 'file'),
    getDirectoryHandle: name => child(name, 'directory'),
    async *entries() {
      for (const name of await fs.readdir(filename))
        yield [name, await handleAt(path.join(filename, name))];
    },
    async removeEntry(name, options = {}) {
      const target = path.join(filename, name);
      const entry = await handleAt(target);
      if (entry.kind === 'file') return fs.unlink(target);
      if (options.recursive) return fs.rm(target, {recursive: true});
      return fs.rmdir(target);
    }
  });
}

async function test(tmp) {
  const ordered = JSON.parse(await fs.readFile(path.join(root, 'fuentes/orden.json')));
  const parts = await Promise.all(ordered.map(name => fs.readFile(path.join(root, name), 'utf8')));
  const runtime = await fs.readFile(path.join(root, 'core/runtime.js'), 'utf8');
  assert.equal(runtime === parts.join(''), true, 'La aplicación abierta debe incorporar los cambios');
  const panel = await fs.readFile(path.join(root, 'Mar_de_Vidrio.html'), 'utf8');
  assert.match(panel, /src="core\/runtime\.js"/);

  const project = path.join(tmp, 'Mi proyecto'), trash = path.join(tmp, 'Trash');
  await fs.mkdir(project);
  await fs.mkdir(path.join(trash, 'files', 'carpeta'), {recursive: true});
  await fs.mkdir(path.join(trash, 'info'));
  await fs.writeFile(path.join(project, 'conservar.txt'), 'original');
  await fs.writeFile(path.join(project, 'prueba vieja.txt'), 'borrable');
  await fs.writeFile(path.join(trash, 'files', 'archivo.txt'), '12345');
  await fs.writeFile(path.join(trash, 'files', 'carpeta', 'otro.txt'), '678');
  for (const name of ['archivo.txt', 'carpeta'])
    await fs.writeFile(path.join(trash, 'info', name + '.trashinfo'), '[Trash Info]\n');

  const messages = [], prompts = [], storedFolders = [];
  let accept = false;
  let pickerResult = await handleAt(trash), card;
  const document = {
    getElementById(id) {
      if (id === 'chatMessages') return {appendChild(element) { card=element; }};
      if (id === 'mdvGrantWorkspaceCard') return card;
      return null;
    },
    createElement() {
      const fields = new Map();
      return {remove() { card=undefined; }, querySelector(selector) {
        if (!fields.has(selector)) fields.set(selector,{});
        return fields.get(selector);
      }};
    }
  };
  const storage = () => {
    const data = new Map();
    return {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k)};
  };
  const noop = () => {};
  const ctx = vm.createContext({
    mdvOrdenPubliForge: () => null,
    localStorage: storage(), sessionStorage: storage(), AbortController, DOMException, console,
    currentChatId: 'original', agentMem: {}, attachments: [], chatInput: {value:'', style:{}},
    sendBtn: {classList:{remove:noop}}, currentJob: () => null, attachBlockForModel: () => '',
    attachImagesForOllama: () => [], clearAttachments: noop, appendMsg: noop,
    saveCurrentChat: noop, actualizarLecturasAgente: noop, mdvHistoryAdd: m => messages.push(m),
    renderWsPanel: noop, refreshWsList: noop, displayWorkspace: noop, toast: noop, tabs: [], activeTab: 0,
    document, scrollBottom: noop, window: {showDirectoryPicker: async () => pickerResult},
    storeFolder: async (key, handle) => storedFolders.push(handle),
    confirm: text => { prompts.push(text); return accept; },
    project: await handleAt(project), trash: await handleAt(trash)
  });
  const run = script => vm.runInContext(script, ctx);
  run(parts[ordered.indexOf('fuentes/workspace/archivos.js')]);
  // El panel se simula; el flujo de envío, los permisos y las operaciones son los del runtime.
  ctx.refresh = noop;
  run("wsHandle=project; wsName=project.name; renderWsPanel=refresh; displayWorkspace=refresh; refreshWsList=refresh; wsIdbPut=storeFolder;");
  const grant = runtime.indexOf('function appendWorkspaceGrantCard(path)');
  run(runtime.slice(grant, runtime.indexOf('function wsSystemPrompt()',grant)));
  const begin = runtime.indexOf('async function sendMessageCore()');
  const end = runtime.indexOf('async function sendMessage()', begin);
  assert.ok(begin >= 0 && end > begin);
  run('let activeAbort=null;' + runtime.slice(begin,end));
  const send = async text => {
    ctx.chatInput.value = text;
    await ctx.sendMessageCore();
    return messages.at(-1).content;
  };
  assert.match(await send('¿Cuánto ocupa la papelera del PC?'), /Elige la carpeta/);
  assert.equal(run("mdvPendingForChat().kind"), 'papelera');
  await card.querySelector('[data-act="grant"]').onclick();
  const listing = messages.at(-1).content;
  assert.match(listing, /2 elementos.*8 B/);
  assert.match(listing, /archivo\.txt/);
  assert.deepEqual(storedFolders, []);
  assert.equal(prompts.length, 0);
  assert.match(await send('vacía la papelera del PC'), /cancelad/i);
  assert.equal(await fs.readFile(path.join(trash,'files','carpeta','otro.txt'),'utf8'), '678');
  assert.deepEqual(await fs.readdir(path.join(trash,'info')), ['archivo.txt.trashinfo','carpeta.trashinfo']);
  run("wsMode='read'");
  assert.match(await send('vacía la papelera'), /Solo leer/);
  assert.equal(prompts.length, 1);
  run("wsMode='auto'");
  accept = true;
  assert.match(await send('vacía la papelera'), /2 de 2/);
  /* Vaciar la Papelera pide doble confirmación (regla del autor). */
  assert.equal(prompts.length, 3);
  assert.deepEqual(await fs.readdir(path.join(trash,'files')), []);
  assert.deepEqual(await fs.readdir(path.join(trash,'info')), []);
  assert.equal(run('wsHandle === project'), true);
  accept = false;
  assert.match(await send('borra el archivo «prueba vieja.txt»'), /cancelad/i);
  assert.equal(await fs.readFile(path.join(project, 'prueba vieja.txt'), 'utf8'), 'borrable');
  accept = true;
  assert.match(await send('borra el archivo «prueba vieja.txt»'), /Borrado «prueba vieja.txt» de «Mi proyecto»/);
  assert.deepEqual(await fs.readdir(project), ['conservar.txt']);
  assert.match(await send('borra el archivo ../fuera'), /salir de la carpeta/);
  assert.match(await send('borra el archivo /fuera'), /dentro de la carpeta/);
  assert.match(await send('borra la carpeta conservar.txt'), /tipo de elemento/);
  assert.equal(await fs.readFile(path.join(project,'conservar.txt'),'utf8'),'original');
  /* 5: el borrado aceptado pide doble confirmación («¿Realmente estás seguro?»). */
  assert.equal(prompts.length, 6); // vaciar la Papelera también pide doble confirmación
  assert(prompts.some(t => /Realmente estás seguro/.test(t)));
  for (const text of ['no vacíes la papelera', 'mueve mi foto a la papelera', 'eso borra tus conversaciones sí'])
    assert.equal(ctx.mdvParseLocalMaintenanceIntent(text), null);
  console.log('PASS chat → carpeta original y Papelera con datos reales: consulta, cancelación, Solo leer, borrado confirmado y proyecto conservado.');

  Object.assign(ctx, {jobLog:noop, saveJobs:noop, saveAutoQueue:noop, renderJobPanel:noop, retryAuto:noop});
  run("wsHandle=null;wsName='';let jobs=[],currentJobId='',jobAutoOn=false,jobAutoPaused=false,autoGeneration=0,autoFailures=0,autoExpected=null,jobAutoId='',jobAutoQueue=[],jobAutoPos=0;");
  const start = runtime.indexOf('function mdvStartAutonomousJob(');
  run(runtime.slice(start, runtime.indexOf('function toggleJobAuto()',start)));
  const goal = 'Corregir la suma y ejecutar sus pruebas';
  let received;
  Object.assign(ctx,{mdvPeticionBusquedaLocal:()=>null,mesaModels:[],smartMesaOn:false,getActive:()=>({id:'sim'}),biblio:{activa:false},chatEpoch:0,
    esperarRespuestaChat:async()=>({sources:[]}),runAssistant:async(m,epoch,opt)=>{assert(opt.conversation);received=messages.at(-1).content;}});
  await send('/trabajar '+goal);
  assert.equal(received,goal);
  assert.equal(run('jobs.length'),0);
  assert.equal(run('mdvPendingForChat()'),null);
  assert.equal(run('wsHandle'),null);
  assert.equal(run('jobAutoOn'),false);
  console.log('PASS /trabajar entrega el mensaje al chat sin crear una tarea ni conectar otra carpeta.');
}

(async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'mdv-papelera-prueba-'));
  try { await test(tmp); } finally { await fs.rm(tmp, {recursive:true, force:true}); }
})().catch(error => { console.error(error); process.exitCode = 1; });
