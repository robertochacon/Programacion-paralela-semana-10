#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
============================================================================
 MAPPER  ·  WordCount con Hadoop MapReduce (Python Streaming)
============================================================================
Rol dentro del flujo MapReduce:

    ENTRADA (HDFS)  ->  [ MAPPER ]  ->  SHUFFLE & SORT  ->  REDUCER  ->  SALIDA

El Mapper es la primera fase. Hadoop divide el archivo de entrada en
"splits" y entrega cada linea al mapper a traves de la ENTRADA ESTANDAR
(stdin). La tarea del mapper es:

    1. Leer cada linea de texto.
    2. Normalizar y tokenizar la linea en palabras.
    3. Emitir un par intermedio (clave, valor) por cada palabra:
           palabra <TAB> 1

Hadoop Streaming usa el caracter de tabulacion (\t) como separador por
defecto entre la clave y el valor. Todo lo que el mapper escriba en la
SALIDA ESTANDAR (stdout) se convierte en la entrada de la fase de shuffle.

Nota: el mapper NO suma nada. Solo cuenta "1" por aparicion. La suma real
la hace el Reducer (y opcionalmente el Combiner, que es un mini-reducer
que corre del lado del mapper para reducir el trafico de red).
============================================================================
"""

import sys
import re

# Expresion regular para extraer solo secuencias de letras y numeros.
# \w+ captura palabras; con re.UNICODE respetamos acentos y la letra "n".
PATRON_PALABRA = re.compile(r"\w+", re.UNICODE)


def leer_entrada(flujo):
    """Generador que entrega, una a una, las lineas de la entrada estandar
    ya sin el salto de linea final."""
    for linea in flujo:
        yield linea.rstrip("\n")


def main():
    # Recorremos cada linea que Hadoop nos pasa por stdin.
    for linea in leer_entrada(sys.stdin):
        # Pasamos a minusculas para que "Casa" y "casa" cuenten igual.
        linea = linea.lower()

        # Tokenizamos: obtenemos la lista de palabras de la linea.
        palabras = PATRON_PALABRA.findall(linea)

        # Emitimos un par (palabra, 1) por cada palabra encontrada.
        for palabra in palabras:
            # El formato "clave\tvalor" es el que Hadoop Streaming espera.
            print(f"{palabra}\t1")


if __name__ == "__main__":
    main()
