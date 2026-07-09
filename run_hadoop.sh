#!/usr/bin/env bash
# ===========================================================================
# run_hadoop.sh  ·  Ejecucion REAL sobre un cluster Hadoop (HDFS + Streaming)
# ===========================================================================
# Este script realiza el flujo completo que pide la actividad:
#   1) Crea un directorio en HDFS.
#   2) Sube los archivos de texto a HDFS.
#   3) Lanza el job de Hadoop Streaming con mapper, combiner y reducer.
#   4) Recupera el resultado desde HDFS.
#
# Requisitos: tener Hadoop instalado y las variables de entorno configuradas
# (HADOOP_HOME, y hadoop en el PATH). Ajusta la ruta del .jar de streaming
# segun tu version de Hadoop.
# ===========================================================================
set -euo pipefail
cd "$(dirname "$0")"

# --- Parametros configurables ---------------------------------------------
HDFS_INPUT="/wordcount/input"       # Carpeta de entrada en HDFS
HDFS_OUTPUT="/wordcount/output"     # Carpeta de salida en HDFS
NUM_REDUCERS="${1:-1}"              # Numero de reducers (por defecto 1)

# Ubica el jar de Hadoop Streaming (la ruta cambia segun la instalacion).
STREAMING_JAR="$(find "${HADOOP_HOME:-/usr/local/hadoop}" -name 'hadoop-streaming*.jar' 2>/dev/null | head -n 1)"

if [ -z "$STREAMING_JAR" ]; then
  echo "ERROR: no se encontro el jar de hadoop-streaming. Ajusta HADOOP_HOME." >&2
  exit 1
fi
echo ">> Usando streaming jar: $STREAMING_JAR"
echo ">> Numero de reducers: $NUM_REDUCERS"

# --- 1) Preparar HDFS ------------------------------------------------------
echo ">> (1/4) Creando directorio de entrada en HDFS..."
hdfs dfs -rm -r -f "$HDFS_INPUT" "$HDFS_OUTPUT" || true
hdfs dfs -mkdir -p "$HDFS_INPUT"

# --- 2) Subir los archivos de texto a HDFS ---------------------------------
echo ">> (2/4) Subiendo archivos de data/ a HDFS..."
hdfs dfs -put -f data/*.txt "$HDFS_INPUT/"
hdfs dfs -ls "$HDFS_INPUT"

# --- 3) Lanzar el job de MapReduce -----------------------------------------
echo ">> (3/4) Lanzando el job de Hadoop Streaming..."
hadoop jar "$STREAMING_JAR" \
  -D mapreduce.job.name="WordCount-Python-${NUM_REDUCERS}reducers" \
  -D mapreduce.job.reduces="$NUM_REDUCERS" \
  -files src/mapper.py,src/reducer.py,src/combiner.py \
  -mapper  "python3 mapper.py" \
  -combiner "python3 combiner.py" \
  -reducer "python3 reducer.py" \
  -input  "$HDFS_INPUT" \
  -output "$HDFS_OUTPUT"

# --- 4) Recuperar resultados desde HDFS ------------------------------------
echo ">> (4/4) Recuperando resultados desde HDFS..."
hdfs dfs -ls "$HDFS_OUTPUT"
mkdir -p output
hdfs dfs -getmerge "$HDFS_OUTPUT" "output/resultado_hadoop_${NUM_REDUCERS}reducers.txt"

echo
echo ">> Resultado guardado en: output/resultado_hadoop_${NUM_REDUCERS}reducers.txt"
echo ">> Top 10 palabras mas frecuentes:"
LC_ALL=C sort -t$'\t' -k2 -nr "output/resultado_hadoop_${NUM_REDUCERS}reducers.txt" | head -n 10
