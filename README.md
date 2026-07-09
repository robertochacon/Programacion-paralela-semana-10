# WordCount con Hadoop MapReduce (Python Streaming)

Actividad Semana 10 — Big Data. Implementación de un job **MapReduce** de
conteo de palabras (**WordCount**) sobre documentos de texto, usando
**Python Streaming** para Hadoop. Incluye ejecución local (sin clúster),
ejecución real en HDFS y un análisis de rendimiento variando el número de
reducers y el uso de combiner.

---

## Estructura del proyecto

```
word-count-hadoop/
├── src/
│   ├── mapper.py          # Fase Map: emite (palabra, 1)
│   ├── reducer.py         # Fase Reduce: suma -> (palabra, total)
│   └── combiner.py        # Combiner (mini-reducer local, opcional)
├── data/                  # Documentos de texto de entrada (.txt)
│   ├── documento1.txt
│   ├── documento2.txt
│   └── documento3.txt
├── output/                # Resultados generados por el job
├── capturas/              # Diagramas, gráfico y tablas para el informe
├── run_local.sh           # Ejecución local con tuberías Unix (sin Hadoop)
├── run_hadoop.sh          # Ejecución real en HDFS con Hadoop Streaming
├── run_simulation.py      # Simulador del flujo con N reducers y combiner
├── benchmark.py           # Mide tiempos y genera el gráfico de rendimiento
└── README.md
```

> **Nota:** los archivos en `data/` son de ejemplo. Reemplázalos por el
> texto extraído de tus PDFs (ver sección *Usar tus propios PDFs*).

---

## Requisitos

- **Python 3.7+** (para mapper/reducer/simulador).
- **Hadoop 3.x** (solo para la ejecución real en clúster; opcional).
- Para el gráfico: `pip install matplotlib numpy`.

---

## 1. Ejecución local (recomendada para probar rápido)

No necesita Hadoop. Usa tuberías de Unix que imitan el flujo real
`map → sort (shuffle) → reduce`:

```bash
chmod +x run_local.sh
./run_local.sh
```

Salida en `output/resultado_local.txt` y un top-10 en consola.

Equivalente manual:

```bash
cat data/*.txt | python3 src/mapper.py | LC_ALL=C sort | python3 src/reducer.py
```

---

## 2. Ejecución real en Hadoop (HDFS + Streaming)

Con Hadoop instalado y `HADOOP_HOME` configurado:

```bash
chmod +x run_hadoop.sh
./run_hadoop.sh 1     # 1 reducer
./run_hadoop.sh 2     # 2 reducers
./run_hadoop.sh 4     # 4 reducers
```

El script: crea el directorio en HDFS, sube los `.txt`, lanza el job con
mapper + combiner + reducer, y descarga el resultado a `output/`.

Comando de streaming que ejecuta por dentro:

```bash
hadoop jar $HADOOP_HOME/share/hadoop/tools/lib/hadoop-streaming-*.jar \
  -D mapreduce.job.reduces=2 \
  -files src/mapper.py,src/reducer.py,src/combiner.py \
  -mapper  "python3 mapper.py" \
  -combiner "python3 combiner.py" \
  -reducer "python3 reducer.py" \
  -input  /wordcount/input \
  -output /wordcount/output
```

---

## 3. Análisis de rendimiento

Simulador con número de reducers y combiner configurables:

```bash
python3 run_simulation.py --reducers 1
python3 run_simulation.py --reducers 4 --combiner
```

Benchmark (promedia corridas y genera `capturas/grafico_rendimiento.png`):

```bash
python3 benchmark.py
```

---

## Usar tus propios PDFs

1. Extrae el texto de cada PDF a `.txt`. Opción rápida con Python:

   ```bash
   pip install pdfplumber
   python3 -c "import pdfplumber,sys; \
   print('\n'.join(p.extract_text() or '' for p in pdfplumber.open(sys.argv[1]).pages))" \
   mi_documento.pdf > data/mi_documento.txt
   ```

2. Coloca los `.txt` en `data/` (borra los de ejemplo si quieres).
3. Vuelve a ejecutar `./run_local.sh` o `./run_hadoop.sh`.

---

## Flujo MapReduce (resumen)

1. **Map** — lee cada línea, la tokeniza y emite `(palabra, 1)`.
2. **Combiner** *(opcional)* — pre-agrega localmente para reducir tráfico.
3. **Shuffle & Sort** — agrupa por clave, ordena y particiona hacia los reducers.
4. **Reduce** — suma los valores de cada clave y emite `(palabra, total)`.

---

## Autor

_Completar con tu nombre, matrícula y asignatura._
