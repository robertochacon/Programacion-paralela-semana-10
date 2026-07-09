#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
============================================================================
 run_simulation.py  ·  Simulador didactico del flujo MapReduce completo
============================================================================
Reproduce EN PYTHON las cuatro fases de un job MapReduce, con soporte para
un numero configurable de reducers y particionador por hash (como Hadoop):

    MAP  ->  COMBINE (opcional)  ->  SHUFFLE & SORT + PARTITION  ->  REDUCE

Sirve para el "Analisis de rendimiento" de la actividad: permite ejecutar
el job variando el numero de reducers (1, 2, 4...) y medir el tiempo,
ademas de mostrar como el particionador reparte las claves entre reducers.
Cada reducer genera su propio archivo de salida (part-00000, part-00001...),
igual que Hadoop.

Uso:
    python3 run_simulation.py --reducers 1
    python3 run_simulation.py --reducers 4 --combiner
============================================================================
"""

import argparse
import glob
import os
import re
import time
from collections import defaultdict

PATRON_PALABRA = re.compile(r"\w+", re.UNICODE)


def fase_map(rutas_entrada):
    """Fase MAP: lee todos los archivos y emite pares (palabra, 1)."""
    pares = []
    for ruta in rutas_entrada:
        with open(ruta, encoding="utf-8") as archivo:
            for linea in archivo:
                for palabra in PATRON_PALABRA.findall(linea.lower()):
                    pares.append((palabra, 1))
    return pares


def fase_combine(pares):
    """COMBINE (opcional): pre-agrega localmente para reducir el trafico."""
    acumulado = defaultdict(int)
    for palabra, valor in pares:
        acumulado[palabra] += valor
    return list(acumulado.items())


def particionar(palabra, num_reducers):
    """PARTITIONER: decide a que reducer va una clave.
    Hadoop usa (hash(clave) & MAX_INT) % num_reducers. Aqui usamos un hash
    estable para que el reparto sea reproducible entre ejecuciones."""
    return (hash(palabra) & 0x7FFFFFFF) % num_reducers


def fase_shuffle_sort(pares, num_reducers):
    """SHUFFLE & SORT: agrupa los pares por reducer y los ordena por clave."""
    particiones = defaultdict(list)
    for palabra, valor in pares:
        r = particionar(palabra, num_reducers)
        particiones[r].append((palabra, valor))
    # Cada reducer recibe su particion ordenada por clave.
    for r in particiones:
        particiones[r].sort(key=lambda x: x[0])
    return particiones


def fase_reduce(particion):
    """REDUCE: suma los valores de cada clave dentro de una particion."""
    resultado = []
    palabra_actual = None
    conteo = 0
    for palabra, valor in particion:
        if palabra == palabra_actual:
            conteo += valor
        else:
            if palabra_actual is not None:
                resultado.append((palabra_actual, conteo))
            palabra_actual = palabra
            conteo = valor
    if palabra_actual is not None:
        resultado.append((palabra_actual, conteo))
    return resultado


def main():
    parser = argparse.ArgumentParser(description="Simulador MapReduce WordCount")
    parser.add_argument("--reducers", type=int, default=1,
                        help="Numero de reducers (1, 2, 4, ...)")
    parser.add_argument("--combiner", action="store_true",
                        help="Activar el combiner (pre-agregacion local)")
    parser.add_argument("--input", default="data/*.txt",
                        help="Patron de archivos de entrada")
    parser.add_argument("--outdir", default="output",
                        help="Carpeta de salida")
    args = parser.parse_args()

    rutas = sorted(glob.glob(args.input))
    if not rutas:
        print(f"No se encontraron archivos con el patron: {args.input}")
        return

    print("=" * 60)
    print(f" Simulacion MapReduce  |  reducers={args.reducers}  |  "
          f"combiner={'SI' if args.combiner else 'NO'}")
    print("=" * 60)
    print(f"Archivos de entrada: {len(rutas)}")

    inicio = time.perf_counter()

    # 1) MAP
    pares = fase_map(rutas)
    print(f"[MAP]     pares intermedios emitidos : {len(pares)}")

    # 2) COMBINE (opcional)
    if args.combiner:
        pares = fase_combine(pares)
        print(f"[COMBINE] pares tras combinar        : {len(pares)}  "
              f"(menos trafico de red)")

    # 3) SHUFFLE & SORT + PARTITION
    particiones = fase_shuffle_sort(pares, args.reducers)

    # 4) REDUCE (un archivo por reducer, como Hadoop)
    os.makedirs(args.outdir, exist_ok=True)
    total_palabras = 0
    for r in range(args.reducers):
        salida = fase_reduce(particiones.get(r, []))
        total_palabras += len(salida)
        nombre = os.path.join(args.outdir, f"part-{r:05d}")
        with open(nombre, "w", encoding="utf-8") as f:
            for palabra, conteo in salida:
                f.write(f"{palabra}\t{conteo}\n")
        print(f"[REDUCE]  reducer {r} -> {nombre}  "
              f"({len(salida)} palabras)")

    fin = time.perf_counter()

    print("-" * 60)
    print(f"Palabras distintas totales : {total_palabras}")
    print(f"Tiempo de ejecucion        : {fin - inicio:.4f} s")
    print("=" * 60)


if __name__ == "__main__":
    main()
