#!/usr/bin/env bash
# Descarga los motores locales que faltan para que las forjas funcionen 100% offline.
# Uso:  bash vendor/descargar_motores.sh
# Requiere: curl. Ejecutar desde la RAÍZ del proyecto (donde está Mar_de_Vidrio.html).
set -u
cd "$(dirname "$0")/.." || exit 1

PDF="https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/legacy/build"
TESS="https://cdn.jsdelivr.net/npm/tesseract.js@7/dist"
TESSDATA="https://github.com/tesseract-ocr/tessdata_best/raw/main"

bajar(){ # url destino
  local url="$1" dst="$2"
  if [ -s "$dst" ]; then echo "· ya existe: $dst"; return 0; fi
  echo "→ $dst"
  if curl -fL --retry 2 --connect-timeout 20 -o "$dst.part" "$url"; then
    mv "$dst.part" "$dst"
  else
    rm -f "$dst.part"; echo "  ¡falló! $url"; return 1
  fi
}

echo "== PDF.js 6.5.438 =="
mkdir -p vendor/pdfjs
bajar "$PDF/pdf.mjs"          "vendor/pdfjs/pdf.mjs"
bajar "$PDF/pdf.worker.mjs"   "vendor/pdfjs/pdf.worker.mjs"

echo "== Tesseract.js 7 =="
bajar "$TESS/tesseract.min.js"        "vendor/tesseract.min.js"
bajar "$TESS/worker.min.js"           "vendor/tesseract-worker.min.js"

echo "== Tesseract core (WASM) =="
mkdir -p vendor/tesseract-core
# El paquete core expone varios archivos; se bajan los habituales por SIMD/no-SIMD.
for f in tesseract-core.wasm.js tesseract-core-simd.wasm.js tesseract-core-lstm.wasm.js tesseract-core-simd-lstm.wasm.js; do
  bajar "https://cdn.jsdelivr.net/npm/tesseract.js-core@7/$f" "vendor/tesseract-core/$f"
done

echo "== Modelos de idioma (tessdata) =="
mkdir -p vendor/tessdata
bajar "$TESSDATA/spa.traineddata" "vendor/tessdata/spa.traineddata"
bajar "$TESSDATA/eng.traineddata" "vendor/tessdata/eng.traineddata"

echo "== Fin. Comprueba tamaños con: ls -lR vendor/pdfjs vendor/tessdata vendor/tesseract-core =="