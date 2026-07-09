#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Genera un diagrama del flujo MapReduce (Map -> Shuffle & Sort -> Reduce)."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

fig, ax = plt.subplots(figsize=(12, 6.5))
ax.set_xlim(0, 12); ax.set_ylim(0, 8); ax.axis("off")

def caja(x, y, w, h, texto, color):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.08",
                 fc=color, ec="#333", lw=1.4))
    ax.text(x + w/2, y + h/2, texto, ha="center", va="center",
            fontsize=9, weight="bold")

def flecha(x1, y1, x2, y2):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2),
                 arrowstyle="-|>", mutation_scale=16, lw=1.5, color="#555"))

# Titulo
ax.text(6, 7.6, "Flujo de un job WordCount en Hadoop MapReduce",
        ha="center", fontsize=14, weight="bold")

# ENTRADA
caja(0.2, 3.2, 1.8, 1.6, "ENTRADA\n(HDFS)\ndocumentos\n.txt", "#E8E8E8")

# SPLITS
caja(2.5, 5.5, 1.8, 0.9, "Split 1", "#CFE2F3")
caja(2.5, 3.5, 1.8, 0.9, "Split 2", "#CFE2F3")
caja(2.5, 1.5, 1.8, 0.9, "Split 3", "#CFE2F3")

# MAP
caja(4.8, 5.5, 1.8, 0.9, "MAP\n(palabra, 1)", "#D9EAD3")
caja(4.8, 3.5, 1.8, 0.9, "MAP\n(palabra, 1)", "#D9EAD3")
caja(4.8, 1.5, 1.8, 0.9, "MAP\n(palabra, 1)", "#D9EAD3")

# SHUFFLE
caja(7.1, 2.6, 1.9, 2.7, "SHUFFLE\n& SORT\n\nagrupa y\nordena por\nclave\n+ particiona", "#FFF2CC")

# REDUCE
caja(9.4, 5.0, 1.8, 0.9, "REDUCE\n(palabra, total)", "#F4CCCC")
caja(9.4, 3.4, 1.8, 0.9, "REDUCE\n(palabra, total)", "#F4CCCC")

# SALIDA
caja(9.4, 1.4, 1.8, 0.9, "SALIDA HDFS\npart-00000...", "#E8E8E8")

# Flechas entrada -> splits
for y in (5.95, 3.95, 1.95):
    flecha(2.0, 4.0, 2.5, y)
# splits -> map
for y in (5.95, 3.95, 1.95):
    flecha(4.3, y, 4.8, y)
# map -> shuffle
for y in (5.95, 3.95, 1.95):
    flecha(6.6, y, 7.1, 3.95)
# shuffle -> reduce
flecha(9.0, 4.3, 9.4, 5.45)
flecha(9.0, 3.8, 9.4, 3.85)
# reduce -> salida
flecha(10.3, 5.0, 10.3, 2.3)

# Nota combiner
ax.text(5.7, 0.6, "* El COMBINER (opcional) pre-agrega los pares junto al MAP,\n"
        "  antes del SHUFFLE, para reducir el trafico de red.",
        ha="center", fontsize=8, style="italic", color="#666")

fig.tight_layout()
fig.savefig("capturas/diagrama_flujo.png", dpi=140, bbox_inches="tight")
print("Diagrama guardado en capturas/diagrama_flujo.png")
