MOTORES LOCALES OPCIONALES · MAR DE VIDRIO
===========================================

La aplicación intenta primero estas rutas antes de usar red:
- vendor/tesseract.min.js
- vendor/tesseract-worker.min.js
- vendor/tesseract-core/...
- vendor/tessdata/<idioma>.traineddata.gz
- vendor/pdfjs/pdf.mjs
- vendor/pdfjs/pdf.worker.mjs

Bloque 7 prepara las rutas y elimina topes de páginas, pero este paquete de trabajo no incluye todavía los binarios de terceros Tesseract/PDF.js. Antes de una distribución 100% offline deben incorporarse junto con sus licencias.

Versiones verificadas para empaquetado posterior (25-11-2026):
- tesseract.js 7.0.0 · Apache-2.0
- @tesseract.js-data/spa 1.0.0 · MIT
- @tesseract.js-data/eng 1.0.0 · MIT
- pdfjs-dist 6.5.438 · Apache-2.0

Motores creativos incluidos físicamente: vendor/motores/catalogo.json y vendor/esbuild/.
Cada biblioteca mantiene su distribución upstream y licencia; fuentes.js es un transporte de texto/bytes para copiar a proyectos desde file://, no una ofuscación.
Motion, Marked, MathJax, Prism, CodeMirror, Source-map, React y PostCSS se cargan bajo demanda y tienen Forjas directas.
