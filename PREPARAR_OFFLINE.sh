#!/bin/sh
cd "$(dirname "$0")" || exit 1
python3 distribucion/preparar_vendor.py
code=$?
printf "\nResultado: %s\n" "$code"
exit "$code"
