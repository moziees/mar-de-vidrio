#!/usr/bin/env bash
# Voz natural de la casa (Piper): sin root, sin tocar el sistema. Se instala en ~/piper,
# que es donde la busca Mar de Vidrio (PubliForge/server.ts, /api/voz/piper).
# Hace falta internet SOLO esta vez. Después habla sin internet.
set -euo pipefail
DEST="$HOME/piper"; VOCES="$DEST/voices"
mkdir -p "$VOCES"
baja(){ if command -v curl >/dev/null; then curl -fL --retry 3 -o "$2" "$1"; else wget -O "$2" "$1"; fi; }
if [[ ! -x "$DEST/piper" ]]; then
  case "$(uname -m)" in
    x86_64) ARQ=x86_64 ;; aarch64) ARQ=aarch64 ;; armv7l) ARQ=armv7l ;;
    *) echo "Arquitectura $(uname -m) sin Piper precompilado" >&2; exit 1 ;;
  esac
  echo "Bajando Piper ($ARQ)…"
  T="$(mktemp -d)"
  baja "https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_${ARQ}.tar.gz" "$T/piper.tgz"
  tar -xzf "$T/piper.tgz" -C "$HOME"      # crea ~/piper con el programa y sus librerías
  rm -rf "$T"
fi
HF="https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_ES"
for V in sharvard davefx; do
  N="es_ES-$V-medium"
  for EXT in onnx onnx.json; do
    [[ -s "$VOCES/$N.$EXT" ]] || { echo "Bajando voz $N.$EXT…"; baja "$HF/$V/medium/$N.$EXT" "$VOCES/$N.$EXT"; }
  done
done
echo "Prueba:"; echo "Hola, soy la voz de la casa." | "$DEST/piper" --model "$VOCES/es_ES-sharvard-medium.onnx" --output_file "$DEST/prueba.wav" && echo "Listo: $DEST/prueba.wav"
echo "Abre Mar de Vidrio con su lanzador: el modulador (niño, abuelo, mujer, alegre, triste…) suena ya sobre Piper."
