from pathlib import Path
import json
r=Path(__file__).resolve().parent
parts=json.loads((r/'fuentes/orden.json').read_text())
(r/'core/runtime.js').write_bytes(b''.join((r/p).read_bytes() for p in parts))
for p,ident in (('ia-worker','srcSandbox'),('motor-worker','srcWorker'),('hash-worker','srcHashWorker')):
 s=(r/'sandbox'/(p+'.js')).read_text()
 (r/'sandbox'/(p+'.source.js')).write_text('document.getElementById('+json.dumps(ident)+').textContent = '+json.dumps(s,ensure_ascii=True)+';\n')
