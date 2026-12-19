#!/usr/bin/env python3
"""La casa (Mar_de_Vidrio) no se toca. Compara cada archivo con sellos_casa.json.
   python3 comprobar_casa.py            -> comprueba
   python3 comprobar_casa.py --resellar -> guarda el estado actual como nuevo sello (solo si cambias la casa A PROPÓSITO)"""
import hashlib, json, sys
from util import CASA, AQUI, chk, terminar

EXCLUIR_DIRS = {"vendor", "recursos", "ejemplos", "proyectos", "__pycache__", "PubliForge", "PRUEBAS_FORJAS", "Mar_de_Vidrio"}  # las tres últimas solo existen dentro si la casa es la raíz del zip
EXCLUIR_ARCHIVOS = {"Mar_de_Vidrio_Proyectos.html"}
SELLOS = AQUI / "sellos_casa.json"


def hash_archivo(p):
    h = hashlib.sha256()
    h.update(p.read_bytes())
    return h.hexdigest()


def estado():
    d = {}
    for p in sorted(CASA.rglob("*")):
        rel = p.relative_to(CASA)
        if not p.is_file() or rel.parts[0] in EXCLUIR_DIRS or rel.name in EXCLUIR_ARCHIVOS or "__pycache__" in rel.parts:
            continue
        d[str(rel)] = hash_archivo(p)
    return d


if "--resellar" in sys.argv:
    SELLOS.write_text(json.dumps(estado(), indent=1, ensure_ascii=False))
    print("Sello guardado:", len(estado()), "archivos")
    sys.exit(0)

guardado = json.loads(SELLOS.read_text())
actual = estado()
cambiados = [k for k in guardado if k in actual and actual[k] != guardado[k]]
faltan = [k for k in guardado if k not in actual]
nuevos = [k for k in actual if k not in guardado]
print(f"Casa: {len(actual)} archivos comprobados")
chk("Ningún archivo de la casa ha cambiado", not cambiados, cambiados[:5])
chk("No falta ningún archivo de la casa", not faltan, faltan[:5])
chk("No hay archivos nuevos dentro de la casa (lo nuevo va en proyectos/)", not nuevos, nuevos[:5])
terminar()
