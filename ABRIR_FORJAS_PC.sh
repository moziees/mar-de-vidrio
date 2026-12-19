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
# --- Dependencias y compilación: si faltan, las hace el propio lanzador (sin root, solo en tu carpeta) ---
npm_mdv="$(dirname "$node_mdv")/npm"
[[ -x "$npm_mdv" ]] || npm_mdv="$(command -v npm || true)"
export PATH="$(dirname "$node_mdv"):$PATH"
if [[ ! -d "$publiforge/node_modules" ]]; then
  if [[ -z "$npm_mdv" ]]; then
    echo "Faltan las dependencias de PubliForge y no encuentro npm. Instala Node.js con npm (https://nodejs.org)." >&2
    exit 1
  fi
  echo 'Primera vez en esta carpeta: instalo las dependencias de PubliForge (tarda un poco, solo se hace una vez)...'
  ( cd "$publiforge" && "$npm_mdv" ci --no-audit --no-fund 2>&1 || "$npm_mdv" install --no-audit --no-fund 2>&1 ) | tail -n 5
  [[ -d "$publiforge/node_modules" ]] || { echo 'No pude instalar las dependencias (¿sin internet?). Vuelve a abrir el lanzador cuando haya conexión.' >&2; exit 1; }
fi
if [[ ! -f "$publiforge/dist/index.html" || ! -f "$publiforge/dist-mdv/forjas-mdv.js" ]]; then
  if [[ -z "$npm_mdv" ]]; then
    echo "Falta la versión compilada de PubliForge y no encuentro npm." >&2
    exit 1
  fi
  echo 'Compilo PubliForge (solo se hace una vez)...'
  ( cd "$publiforge" && "$npm_mdv" run build 2>&1 ) | tail -n 5
  [[ -f "$publiforge/dist/index.html" && -f "$publiforge/dist-mdv/forjas-mdv.js" ]] || { echo 'No pude compilar PubliForge. Pega aquí las últimas líneas de arriba.' >&2; exit 1; }
fi

# --- Voz natural de la casa (Piper): si falta, se instala sola en segundo plano (sin root) ----
if [[ ! -x "$HOME/piper/piper" || ! -s "$HOME/piper/voices/es_ES-sharvard-medium.onnx" ]] && [[ -f "$proyecto/INSTALAR_VOZ_PIPER.sh" ]]; then
  echo 'Instalo la voz natural de la casa (Piper) en segundo plano; mientras, habla la voz local.'
  nohup bash "$proyecto/INSTALAR_VOZ_PIPER.sh" >"$proyecto/.voz_piper.log" 2>&1 &
  disown 2>/dev/null || true
fi

# --- Puente de terminal: se arranca solo si no está ya vivo (portable, sin systemd) ---------
puerto_ocupado() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }

puente_js="$proyecto/herramientas/terminal-bridge/terminal-bridge.js"
puente_log="$proyecto/herramientas/terminal-bridge/.bridge.log"
if [[ -f "$puente_js" ]] && ! puerto_ocupado 4321; then
  nohup "$node_mdv" "$puente_js" --root "$proyecto" --puerto 4321 \
    >"$puente_log" 2>&1 &
  disown 2>/dev/null || true
  for _ in {1..25}; do puerto_ocupado 4321 && break; sleep 0.12; done
fi

# --- Puerto: 4177 si está libre; si no, el primero libre hasta 4190 -------------------------
puerto_mdv=""
for p in {4177..4190}; do
  if ! puerto_ocupado "$p"; then puerto_mdv="$p"; break; fi
done
if [[ -z "$puerto_mdv" ]]; then
  echo 'No hay ningún puerto libre entre 4177 y 4190. Cierra otros servidores locales e inténtalo de nuevo.' >&2
  exit 1
fi
[[ "$puerto_mdv" != "4177" ]] && echo "El puerto 4177 está ocupado; uso el $puerto_mdv."

# --- Terminal dentro de Mar de Vidrio (bash, solo 127.0.0.1, token nuevo cada vez; vive mientras este lanzador) ---
token_mdv="$(od -An -N24 -tx1 /dev/urandom | tr -d ' \n')"
export MDV_TERMINAL=1 MDV_TERMINAL_TOKEN="$token_mdv" MDV_TERMINAL_RAIZ="$proyecto"

cd -- "$publiforge"
NODE_ENV=production PORT="$puerto_mdv" "$node_mdv" --import tsx server.ts &
servidor_mdv=$!
trap 'kill "$servidor_mdv" 2>/dev/null || true' EXIT
# Ventana de escritorio: si se cierra o se cae, se apaga el servidor con ella.
if [[ -n "${MDV_SIN_NAVEGADOR:-}" ]]; then
  padre_mdv="$PPID"
  ( while kill -0 "$padre_mdv" 2>/dev/null; do sleep 2; done; kill -TERM 0 ) >/dev/null 2>&1 &
fi

url_mdv="http://127.0.0.1:$puerto_mdv/mar-de-vidrio/Mar_de_Vidrio.html?forjas-pc=1#terminal=$token_mdv"
for intento in {1..50}; do
  kill -0 "$servidor_mdv" 2>/dev/null || { wait "$servidor_mdv"; exit 1; }
  if command -v curl >/dev/null 2>&1; then
    listo=0; curl -fsS "http://127.0.0.1:$puerto_mdv/api/ai/providers" -o /dev/null 2>/dev/null && listo=1
  else
    listo=0; puerto_ocupado "$puerto_mdv" && listo=1
  fi
  if [[ "$listo" == 1 ]]; then
    if [[ -n "${MDV_SIN_NAVEGADOR:-}" ]]; then
      echo "MDV_URL=$url_mdv"
    elif command -v xdg-open >/dev/null 2>&1; then
      xdg-open "$url_mdv" >/dev/null 2>&1 || echo "Abre esta dirección en el navegador: $url_mdv"
    else
      echo "Abre esta dirección en el navegador: $url_mdv"
    fi
    # Si el servidor se cae (por ejemplo una IA hace pkill sobre él), se levanta solo con la misma
    # dirección y el mismo token, para que la terminal vuelva sin reabrir nada.
    rapidas=0
    while true; do
      inicio_mdv=$SECONDS
      codigo_mdv=0; wait "$servidor_mdv" || codigo_mdv=$?
      [[ "$codigo_mdv" == 0 ]] && exit 0
      if (( SECONDS - inicio_mdv < 4 )); then rapidas=$((rapidas+1)); else rapidas=0; fi
      (( rapidas >= 5 )) && { echo "El servidor se cae al arrancar; paro." >&2; exit 1; }
      echo "El servidor se cayó (código $codigo_mdv); lo levanto de nuevo con la misma dirección." >&2
      sleep 1
      ( NODE_ENV=production PORT="$puerto_mdv" exec "$node_mdv" --import tsx server.ts ) &
      servidor_mdv=$!
    done
  fi
  sleep 0.2
done
echo "PubliForge no respondió en el puerto local $puerto_mdv." >&2
exit 1
