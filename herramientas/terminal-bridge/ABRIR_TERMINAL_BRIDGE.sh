#!/usr/bin/env bash
# Lanzador de terminal-bridge para Linux/macOS.
# Arranca el puente escuchando en 127.0.0.1 con la raíz del proyecto.

set -e

# Ir a la raíz del proyecto (dos niveles arriba de este script).
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RAIZ="$(cd "$AQUI/../.." && pwd)"
cd "$RAIZ"

if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: Node.js no está instalado o no está en el PATH."
  echo "Instala Node.js (https://nodejs.org) y vuelve a intentarlo."
  exit 1
fi

echo "Arrancando terminal-bridge desde: $RAIZ"

# Modo verificacion: arranca el puente en segundo plano y ejecuta el verificador Python.
if [ "$1" = "--verificar" ]; then
  shift
  node "$AQUI/terminal-bridge.js" --root "$RAIZ" "$@" &
  PID=$!
  trap 'kill $PID 2>/dev/null' EXIT
  sleep 1
  python3 "$AQUI/probar_bridge.py"
  exit $?
fi

exec node "$AQUI/terminal-bridge.js" --root "$RAIZ" "$@"