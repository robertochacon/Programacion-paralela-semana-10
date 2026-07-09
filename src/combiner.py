#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
============================================================================
 COMBINER  ·  WordCount con Hadoop MapReduce (Python Streaming)
============================================================================
El Combiner es un OPTIMIZADOR OPCIONAL. Actua como un "mini-reducer" que
se ejecuta EN EL MISMO NODO del mapper, ANTES de enviar los datos por la
red hacia los reducers.

    MAPPER  ->  [ COMBINER (local) ]  ->  SHUFFLE (red)  ->  REDUCER

Sin combiner, el mapper emite miles de pares "la\t1", "la\t1", "la\t1"...
que viajan uno por uno por la red. El combiner los pre-agrega localmente
a "la\t345", reduciendo DRASTICAMENTE el volumen de datos transferidos en
la fase de shuffle y, por tanto, el tiempo de ejecucion.

Para WordCount, la operacion de suma es asociativa y conmutativa, por lo
que el combiner puede usar EXACTAMENTE la misma logica que el reducer.
De hecho, en Hadoop se suele indicar:  -combiner reducer.py

Se incluye este archivo por separado con fines didacticos y para poder
usar el parametro:  -combiner src/combiner.py

IMPORTANTE: el combiner puede ejecutarse 0, 1 o varias veces sobre los
datos; nunca debe cambiar el resultado final. La suma cumple esa regla.
============================================================================
"""

import sys


def main():
    palabra_actual = None
    conteo_actual = 0

    for linea in sys.stdin:
        linea = linea.rstrip("\n")
        if not linea:
            continue

        partes = linea.split("\t", 1)
        if len(partes) != 2:
            continue

        palabra, valor = partes
        try:
            valor = int(valor)
        except ValueError:
            continue

        if palabra == palabra_actual:
            conteo_actual += valor
        else:
            if palabra_actual is not None:
                # Emite el par pre-agregado hacia el shuffle.
                print(f"{palabra_actual}\t{conteo_actual}")
            palabra_actual = palabra
            conteo_actual = valor

    if palabra_actual is not None:
        print(f"{palabra_actual}\t{conteo_actual}")


if __name__ == "__main__":
    main()
