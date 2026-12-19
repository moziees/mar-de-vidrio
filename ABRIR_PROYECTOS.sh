#!/usr/bin/env bash
set -euo pipefail

proyecto="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
publiforge="$proyecto/PubliForge"
[[ -d "$publiforge" ]] || publiforge="$(dirname "$proyecto")/PubliForge"

# --- Node: el del PATH o, si no, el más reciente de nvm -------------------------------------
node_mdv="$(command -v node || true)"
if [[ -z "$node_mdv" ]]; then
  rutas_node=("$HOME"/.nvm/versions/node/*/bin/node)
  node_mdv="${rutas_node[-1]}"
fi
if [[ ! -x "$node_mdv" ]]; then
  echo 'No encuentro Node.js. Instálalo (https://nodejs.org) y vuelve a abrir este lanzador.' >&2
  exit 1
fi
if [[ ! -d "$publiforge" ]]; then
  echo "No encuentro la carpeta PubliForge junto a Mar_de_Vidrio: $publiforge" >&2
  exit 1
fi
if [[ ! -d "$publiforge/node_modules" ]]; then
  echo "Faltan las dependencias de PubliForge (node_modules) en: $publiforge" >&2
  echo 'Dentro de esa carpeta ejecuta una vez: npm install' >&2
  exit 1
fi
if [[ ! -f "$publiforge/dist/index.html" ]]; then
  echo "Falta la versión compilada de PubliForge (dist/index.html) en: $publiforge" >&2
  echo 'Dentro de esa carpeta ejecuta una vez: npm run build' >&2
  exit 1
fi

# --- Puerto: 4177 si está libre; si no, el primero libre hasta 4190 -------------------------
puerto_ocupado() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
puerto_mdv=""
for p in {4177..4190}; do
  if ! puerto_ocupado "$p"; then puerto_mdv="$p"; break; fi
done
if [[ -z "$puerto_mdv" ]]; then
  echo 'No hay ningún puerto libre entre 4177 y 4190. Cierra otros servidores locales e inténtalo de nuevo.' >&2
  exit 1
fi
[[ "$puerto_mdv" != "4177" ]] && echo "El puerto 4177 está ocupado; uso el $puerto_mdv."

cd -- "$publiforge"
NODE_ENV=production PORT="$puerto_mdv" "$node_mdv" --import tsx server.ts &
servidor_mdv=$!
trap 'kill "$servidor_mdv" 2>/dev/null || true' EXIT

url_mdv="http://127.0.0.1:$puerto_mdv/mar-de-vidrio/Mar_de_Vidrio_Proyectos.html?forjas-pc=1"
for intento in {1..50}; do
  kill -0 "$servidor_mdv" 2>/dev/null || { wait "$servidor_mdv"; exit 1; }
  if command -v curl >/dev/null 2>&1; then
    listo=0; curl -fsS "http://127.0.0.1:$puerto_mdv/api/ai/providers" -o /dev/null 2>/dev/null && listo=1
  else
    listo=0; puerto_ocupado "$puerto_mdv" && listo=1
  fi
  if [[ "$listo" == 1 ]]; then
    if command -v xdg-open >/dev/null 2>&1; then
      xdg-open "$url_mdv" >/dev/null 2>&1 || echo "Abre esta dirección en el navegador: $url_mdv"
    else
      echo "Abre esta dirección en el navegador: $url_mdv"
    fi
    wait "$servidor_mdv"
    exit
  fi
  sleep 0.2
done
echo "PubliForge no respondió en el puerto local $puerto_mdv." >&2
exit 1
