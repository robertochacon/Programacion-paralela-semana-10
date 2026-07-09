#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
benchmark.py · Mide el tiempo de ejecucion del simulador variando reducers
y con/sin combiner, promediando varias corridas. Genera una tabla y un
grafico PNG para incluir en el informe de rendimiento.
"""
import glob, re, time, statistics
from collections import defaultdict
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

PATRON = re.compile(r"\w+", re.UNICODE)

def cargar(rutas):
    pares = []
    for r in rutas:
        with open(r, encoding="utf-8") as f:
            for linea in f:
                for p in PATRON.findall(linea.lower()):
                    pares.append((p, 1))
    return pares

def combinar(pares):
    d = defaultdict(int)
    for p, v in pares:
        d[p] += v
    return list(d.items())

def parte(palabra, n):
    return (hash(palabra) & 0x7FFFFFFF) % n

def correr(pares_base, n, usar_combiner):
    pares = combinar(pares_base) if usar_combiner else list(pares_base)
    parts = defaultdict(list)
    for p, v in pares:
        parts[parte(p, n)].append((p, v))
    total = 0
    for r in range(n):
        parts[r].sort(key=lambda x: x[0])
        pa, c, res = None, 0, []
        for p, v in parts[r]:
            if p == pa:
                c += v
            else:
                if pa is not None: res.append((pa, c))
                pa, c = p, v
        if pa is not None: res.append((pa, c))
        total += len(res)
    return total

def main():
    rutas = sorted(glob.glob("data/*.txt"))
    base = cargar(rutas)
    REPS = 200
    configs = [(n, cb) for cb in (False, True) for n in (1, 2, 4)]
    print(f"{'Reducers':>8} | {'Combiner':>8} | {'Tiempo medio (ms)':>18} | {'Palabras':>8}")
    print("-" * 55)
    filas = []
    for n, cb in configs:
        tiempos = []
        for _ in range(REPS):
            t0 = time.perf_counter()
            total = correr(base, n, cb)
            tiempos.append((time.perf_counter() - t0) * 1000)
        media = statistics.mean(tiempos)
        filas.append((n, cb, media, total))
        print(f"{n:>8} | {('SI' if cb else 'NO'):>8} | {media:>18.4f} | {total:>8}")

    # Grafico de barras: tiempo vs reducers, con/sin combiner
    sin = [f[2] for f in filas if not f[1]]
    con = [f[2] for f in filas if f[1]]
    x = [1, 2, 4]
    import numpy as np
    xi = np.arange(len(x))
    w = 0.35
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.bar(xi - w/2, sin, w, label="Sin combiner", color="#4C72B0")
    ax.bar(xi + w/2, con, w, label="Con combiner", color="#DD8452")
    ax.set_xticks(xi); ax.set_xticklabels([str(v) for v in x])
    ax.set_xlabel("Numero de reducers")
    ax.set_ylabel("Tiempo medio de ejecucion (ms)")
    ax.set_title("Rendimiento WordCount MapReduce\n(200 corridas promediadas, dataset de ejemplo)")
    ax.legend()
    ax.grid(axis="y", alpha=0.3)
    fig.tight_layout()
    fig.savefig("capturas/grafico_rendimiento.png", dpi=130)
    print("\nGrafico guardado en capturas/grafico_rendimiento.png")

if __name__ == "__main__":
    main()
