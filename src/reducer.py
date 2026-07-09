#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
============================================================================
 REDUCER  ·  WordCount con Hadoop MapReduce (Python Streaming)
============================================================================
Rol dentro del flujo MapReduce:

    MAPPER  ->  SHUFFLE & SORT  ->  [ REDUCER ]  ->  SALIDA (HDFS)

Antes de llegar al reducer, Hadoop ejecuta la fase de SHUFFLE & SORT:
agrupa todos los pares intermedios por clave y los entrega ORDENADOS.
Esto es clave: el reducer recibe las lineas "palabra\t1" ya ordenadas
alfabeticamente, por lo que todas las apariciones de una misma palabra
llegan JUNTAS, una detras de otra.

Gracias a ese orden, el reducer puede sumar de forma eficiente: va
acumulando el conteo de la palabra actual y, en cuanto detecta que la
clave cambio, emite el total de la palabra anterior:

           palabra <TAB> total

Si se usan varios reducers (mapred.reduce.tasks=2, 4, ...), el
"particionador" (partitioner) de Hadoop decide a que reducer va cada
clave (por defecto, hash(clave) % numero_de_reducers). Cada reducer
produce su propio archivo de salida (part-00000, part-00001, ...).
============================================================================
"""

import sys


def leer_entrada(flujo):
    """Divide cada linea de stdin en (clave, valor)."""
    for linea in flujo:
        linea = linea.rstrip("\n")
        if not linea:
            continue
        # Separamos solo en el primer TAB: clave a la izquierda, valor a la derecha.
        partes = linea.split("\t", 1)
        if len(partes) != 2:
            # Linea malformada: la ignoramos de forma segura.
            continue
        palabra, valor = partes
        try:
            yield palabra, int(valor)
        except ValueError:
            # Si el valor no es un entero, saltamos esa linea.
            continue


def main():
    palabra_actual = None   # Palabra que estamos acumulando.
    conteo_actual = 0       # Suma acumulada para esa palabra.

    # Recorremos la entrada YA ORDENADA por clave.
    for palabra, valor in leer_entrada(sys.stdin):
        if palabra == palabra_actual:
            # Seguimos en la misma palabra: acumulamos.
            conteo_actual += valor
        else:
            # Cambio de palabra: emitimos el total de la anterior (si existia).
            if palabra_actual is not None:
                print(f"{palabra_actual}\t{conteo_actual}")
            # Reiniciamos el acumulador para la nueva palabra.
            palabra_actual = palabra
            conteo_actual = valor

    # Al terminar el bucle, emitimos la ultima palabra pendiente.
    if palabra_actual is not None:
        print(f"{palabra_actual}\t{conteo_actual}")


if __name__ == "__main__":
    main()
