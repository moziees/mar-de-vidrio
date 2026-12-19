#!/bin/bash
# Plan de testeo · Nivel 1 (automático, sin claves, no gasta nada). Uso:  bash PRUEBAS_FORJAS/probar_todo.sh
AQUI="$(cd "$(dirname "$0")" && pwd)"; RAIZ="$(dirname "$AQUI")"
CASA="$RAIZ/Mar_de_Vidrio"; [ -f "$CASA/Mar_de_Vidrio.html" ] || CASA="$RAIZ"; PF="$RAIZ/PubliForge"
cd "$AQUI" || exit 1
RES=(); FALLOS=0
# Las suites y pruebas de la casa REESCRIBEN informes (p. ej. distribucion/reporte_paso5.json). Para no ensuciar tu casa
# se ejecutan sobre una COPIA temporal (vendor, recursos y ejemplos enlazados, no copiados).
CASA_T="$(mktemp -d)"; mkdir -p "$CASA_T/Mar_de_Vidrio"
tar -C "$CASA" --exclude=./vendor --exclude=./recursos --exclude=./ejemplos -cf - . | tar -C "$CASA_T/Mar_de_Vidrio" -xf -
for d in vendor recursos ejemplos; do [ -e "$CASA/$d" ] && ln -s "$CASA/$d" "$CASA_T/Mar_de_Vidrio/$d"; done
ln -s "$PF" "$CASA_T/PubliForge" 2>/dev/null
ln -s "$AQUI" "$CASA_T/PRUEBAS_FORJAS"
trap 'rm -rf "$CASA_T"' EXIT
paso() {   # paso "nombre" comando...
  local nombre="$1"; shift
  printf "▶ %-58s" "$nombre"
  local salida; salida=$("$@" 2>&1); local rc=$?
  if [ $rc -eq 0 ]; then echo "OK"; RES+=("OK     $nombre")
  elif [ $rc -eq 99 ]; then echo "OMITIDA"; RES+=("OMIT   $nombre"); echo "$salida" | tail -3 | sed 's/^/     /'
  else echo "FALLA"; RES+=("FALLA  $nombre"); FALLOS=$((FALLOS+1)); echo "$salida" | tail -25 | sed 's/^/     /'; fi
}

requisitos() {
  local f=0
  command -v python3 >/dev/null || { echo "falta python3"; f=1; }
  command -v node >/dev/null || { echo "falta node"; f=1; }
  python3 -c "import playwright" 2>/dev/null || { echo "falta Playwright: pip install playwright && playwright install chromium"; f=1; }
  [ -d "$CASA" ] && [ -d "$PF" ] || { echo "Mar_de_Vidrio y PubliForge deben ser carpetas hermanas de PRUEBAS_FORJAS"; f=1; }
  [ -d "$PF/node_modules" ] || { echo "falta «npm install» dentro de PubliForge"; f=1; }
  return $f
}
suites_cjs() {   # las suites propias de la casa (máx. 2 procesos, como pide su manifiesto), sobre la copia temporal
  cd "$CASA_T/Mar_de_Vidrio" || return 1
  ls pruebas/*.cjs | grep -v benchmark | xargs -P2 -I{} sh -c 'timeout 60 node {} >/dev/null 2>&1 || { echo "FALLA {}"; exit 1; }'
}
py_casa() {      # pruebas Python/Chromium de la casa, sobre la copia temporal
  cd "$CASA_T/Mar_de_Vidrio" || return 1
  local lista="accesibilidad_estatica"
  if [ -x /usr/bin/chromium ]; then lista="$lista e2e_chromium e2e_ejemplos_forjas e2e_audiencia_publiforge"
  else echo "Falta Chromium para 3 pruebas e2e"; return 99; fi
  for f in $lista; do timeout 150 python3 "pruebas/$f.py" >"/tmp/mdv_$f.log" 2>&1 || { echo "FALLA $f"; tail -6 "/tmp/mdv_$f.log"; return 1; }; done
}
audio_tts() { cd "$PF" && npx tsx "$AQUI/probar_audio.ts"; }

echo "PLAN DE TESTEO · Nivel 1 (automático)"; echo
paso "0. Requisitos (python, node, Playwright, npm install)" requisitos
paso "1. La casa no se ha tocado (sellos)"                    python3 "$AQUI/comprobar_casa.py"
paso "2. Suites de la casa (.cjs)"                             suites_cjs
paso "3. Pruebas Chromium de la casa"                          py_casa
paso "4. Variante: menú, Forjas, ventanas, Calico, puente"     python3 "$AQUI/probar_variante.py"
paso "5. Motores: Gemini, Ollama, router viejo, integrado"     python3 "$AQUI/probar_motores.py"
paso "6. Voz TTS y diapositivas sin desfase"                   audio_tts
paso "7. Contexto de modelos locales (llama.cpp/LM Studio)"    python3 "$AQUI/probar_contexto.py"
paso "8. Terminal: cerradura, token y permisos del Escudo"      python3 "$AQUI/probar_terminal.py"
paso "9. Las IAs del chat usan Forjas y Terminal (Escudo)"      python3 "$AQUI/probar_forjas_ia.py"
paso "10. Panel Proceso: lo que hacen de verdad las IAs"         python3 "$AQUI/probar_proceso.py"
paso "11. Centinela: ciberseguridad de la casa"             python3 "$AQUI/probar_centinela.py"
paso "12. Documentos al día con el código"                    python3 "$AQUI/comprobar_docs.py"

paso "13. La casa sigue intacta DESPUÉS de todas las pruebas"  python3 "$AQUI/comprobar_casa.py"

echo; echo "RESUMEN"; printf '  %s\n' "${RES[@]}"; echo
if [ $FALLOS -eq 0 ] && [[ "${RES[*]}" == *OMIT* ]]; then echo "Nivel 1 incompleto: hay pruebas omitidas."; exit 99; fi
if [ $FALLOS -eq 0 ]; then echo "Nivel 1 en verde. Sigue con el Nivel 2 (PLAN_DE_TESTEO.md)."; exit 0
else echo "$FALLOS paso(s) fallaron. Pégame la salida de arriba tal cual."; exit 1; fi
