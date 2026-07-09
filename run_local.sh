#!/usr/bin/env bash
# ===========================================================================
# run_local.sh  ·  Prueba local del job SIN necesidad de un cluster Hadoop
# ===========================================================================
# Hadoop Streaming se basa en la entrada/salida estandar. Eso permite probar
# EXACTAMENTE la misma logica en tu maquina usando tuberias de Unix, que
# imitan el flujo real:
#
#     cat (entrada) -> mapper.py -> sort (shuffle&sort) -> reducer.py -> salida
#
# El comando 'sort' cumple el papel de la fase Shuffle & Sort de Hadoop:
# ordena los pares intermedios por clave para que el reducer reciba juntas
# todas las apariciones de cada palabra.
# ===========================================================================
set -euo pipefail

# Nos ubicamos en la carpeta del proyecto (la del propio script).
cd "$(dirname "$0")"

echo ">> Ejecutando WordCount en modo LOCAL (simulacion con tuberias)"
echo ">> Entrada: data/*.txt"
echo

# LC_ALL=C hace que 'sort' ordene por bytes, igual que Hadoop, de forma estable.
cat data/*.txt \
  | python3 src/mapper.py \
  | LC_ALL=C sort \
  | python3 src/reducer.py \
  > output/resultado_local.txt

echo ">> Job finalizado."
echo ">> Palabras distintas contadas: $(wc -l < output/resultado_local.txt)"
echo ">> Resultado guardado en: output/resultado_local.txt"
echo
echo ">> Top 10 palabras mas frecuentes:"
LC_ALL=C sort -t$'\t' -k2 -nr output/resultado_local.txt | head -n 10
