#!/usr/bin/env python3
"""Ejecutor local de la batería: procesos reales, sin red ni servicio residente."""
import json, os, pathlib, shutil, subprocess, sys, tempfile, time
node = os.environ.get("MDV_NODE") or shutil.which("node")
if not node:
    raise SystemExit("Indica MDV_NODE con la ruta del ejecutable Node.js.")
suite = pathlib.Path(__file__).with_name("regresiones_trabajo_autonomo.cjs")
with tempfile.TemporaryDirectory(prefix="mdv-test-") as temp:
    root = pathlib.Path(temp)
    p = subprocess.Popen([node, str(suite)], env={**os.environ, "MDV_TEST_BRIDGE": temp})
    try:
        while p.poll() is None:
            for req in root.glob("*.request"):
                out = req.with_suffix(".result")
                if out.exists(): continue
                try:
                    data = json.loads(req.read_text())
                    code = data["code"]
                    if data["lang"] == "python":
                        cmd = [sys.executable, "-c", code]
                    else:
                        cmd = [node, "-e", "(async()=>{"+code+"\n})().catch(e=>{console.error(e);process.exitCode=1;})"]
                    r = subprocess.run(cmd, capture_output=True, text=True, timeout=25)
                    result = dict(status=r.returncode, stdout=r.stdout, stderr=r.stderr)
                except Exception as exc:
                    result = dict(status=None, error=str(exc), stdout="", stderr="")
                tmp = out.with_suffix(".writing")
                tmp.write_text(json.dumps(result))
                tmp.replace(out)
            time.sleep(.015)
        sys.exit(p.returncode)
    finally:
        if p.poll() is None:
            p.terminate()
            p.wait()
