#!/usr/bin/env bash
# Abre Mar de Vidrio (variante de proyectos) con la TERMINAL DE PRUEBAS activa.
# La terminal solo existe mientras este lanzador esté abierto, solo en 127.0.0.1, con un token nuevo cada vez.
set -euo pipefail
# Sin trabas por defecto. Con  --cinturon  se activa el freno opcional de órdenes destructivas.
cinturon=0; [[ "${1:-}" == "--cinturon" ]] && cinturon=1
aqui="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
raiz="$(dirname "$aqui")"
publiforge="$raiz/PubliForge"
node_mdv="$(command -v node || true)"
[[ -x "$node_mdv" ]] || { echo 'No encuentro Node.js.' >&2; exit 1; }
[[ -d "$publiforge/node_modules" ]] || { echo "Falta «npm install» dentro de $publiforge" >&2; exit 1; }
[[ -f "$publiforge/dist/index.html" ]] || { echo "Falta «npm run build» dentro de $publiforge" >&2; exit 1; }
puerto_ocupado() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
puerto=""; for p in {4177..4190}; do if ! puerto_ocupado "$p"; then puerto="$p"; break; fi; done
[[ -n "$puerto" ]] || { echo 'No hay puerto libre entre 4177 y 4190.' >&2; exit 1; }
token="$(od -An -N24 -tx1 /dev/urandom | tr -d ' \n')"
cd -- "$publiforge"
MDV_TERMINAL=1 MDV_TERMINAL_CINTURON="$cinturon" MDV_TERMINAL_TOKEN="$token" MDV_TERMINAL_RAIZ="$raiz" NODE_ENV=production PORT="$puerto" "$node_mdv" --import tsx server.ts &
servidor=$!
trap 'kill "$servidor" 2>/dev/null || true' EXIT
url="http://127.0.0.1:$puerto/mar-de-vidrio/Mar_de_Vidrio_Proyectos.html#terminal=$token"
for _ in {1..50}; do
  kill -0 "$servidor" 2>/dev/null || { wait "$servidor"; exit 1; }
  if curl -fsS --max-time 2 -H "X-MDV-Token: $token" "http://127.0.0.1:$puerto/api/terminal/estado" -o /dev/null 2>/dev/null; then
    echo "Terminal de pruebas ACTIVA en http://127.0.0.1:$puerto  (Ctrl+C aquí para cerrarla)"
    (xdg-open "$url" >/dev/null 2>&1 || echo "Abre: $url") || true
    wait "$servidor"; exit 0
  fi
  sleep 0.4
done
echo 'La terminal no confirmó una sesión activa a tiempo.' >&2; exit 1
