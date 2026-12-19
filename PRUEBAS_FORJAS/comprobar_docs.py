#!/usr/bin/env python3
"""Los documentos no pueden quedarse desfasados: cada archivo que mencionan tiene que existir
   y los pasos del plan tienen que ser los que de verdad ejecuta probar_todo.sh."""
import re
from util import AQUI, RAIZ, CASA, PF, chk, terminar

DOCS = [AQUI / "PLAN_DE_TESTEO.md", RAIZ / "LEEME_FORJAS_NUEVAS.txt"]
SE_CREAN_AL_USAR = {"registro_terminal.log", "dist-single/index.html", "package-lock.json"}
BASES = [RAIZ, AQUI, CASA, CASA / "proyectos", PF, PF / "src", PF / "src/engine", PF / "src/components"]
patron = re.compile(r"(?<![\w/.:-])((?:[\w.-]+/)*[\w-]+\.(?:py|sh|js|ts|tsx|html|json|md|txt))\b")

print("1) Todo archivo que citan los documentos existe")
for doc in DOCS:
    chk(f"{doc.name} existe", doc.exists())
    if not doc.exists(): continue
    texto = doc.read_text(encoding="utf-8")
    faltan = []
    for ruta in sorted(set(patron.findall(texto))):
        if ruta in SE_CREAN_AL_USAR or ruta.startswith(("http", "www")): continue
        if not any((base / ruta).exists() for base in BASES): faltan.append(ruta)
    chk(f"{doc.name}: sin archivos inexistentes", not faltan, faltan)

print("2) Los pasos del plan son los que ejecuta probar_todo.sh")
plan = (AQUI / "PLAN_DE_TESTEO.md").read_text(encoding="utf-8")
seccion = plan.split("## Nivel 1", 1)[1].split("\n## ", 1)[0] if "## Nivel 1" in plan else ""
en_plan = sorted(int(n) for n in re.findall(r"^\| (\d+) \|", seccion, re.M))
en_script = sorted(int(n) for n in re.findall(r'paso "(\d+)\.', (AQUI / "probar_todo.sh").read_text(encoding="utf-8")))
chk("Mismos pasos en el plan y en el script", en_plan == en_script, f"plan={en_plan} script={en_script}")
chk("Los pasos del script no se saltan números", en_script == list(range(0, len(en_script))), en_script)
terminar()
