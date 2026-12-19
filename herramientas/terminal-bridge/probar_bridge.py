#!/usr/bin/env python3
"""Verificador de terminal-bridge sin depender de curl.
Uso:
  python3 herramientas/terminal-bridge/probar_bridge.py
Hace 3 pruebas:
 1. /salud  -> servidor vivo
 2. /ejecutar node --version -> ejecución real
 3. /ejecutar cd ../../ -> debe bloquear la escapada de raíz
"""
import json
import sys
import urllib.request

BASE = "http://127.0.0.1:4321"
TOKEN = "3f086c585f14515ff6a7b7de77f6f7b0005ed3e901a7994a"


def get_salud():
    with urllib.request.urlopen(BASE + "/salud", timeout=5) as r:
        return r.read().decode()


def post_ejecutar(payload):
    req = urllib.request.Request(
        BASE + "/ejecutar",
        data=json.dumps(payload).encode(),
        headers={"content-type": "application/json", "x-mdv-token": TOKEN},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.read().decode()
    except urllib.error.HTTPError as e:
        return "HTTP-%d: %s" % (e.code, e.read().decode(errors="replace"))
    except Exception as e:
        return "ERROR: " + str(e)


def main():
    print("== 1. /salud ==")
    try:
        print(get_salud())
    except Exception as e:
        print("FALLO /salud:", e)
        print("¿Está el servidor arrancado en otra terminal?")
        return 2

    print("\n== 2. ejecución: node --version ==")
    print(post_ejecutar({"comando": "node", "args": ["--version"]}))

    print("\n== 3. bloqueo de escapada: cwd ../../ ==")
    print(post_ejecutar({"comando": "cat", "args": ["/etc/passwd"], "cwd": "../../"}))
    return 0


if __name__ == "__main__":
    sys.exit(main())