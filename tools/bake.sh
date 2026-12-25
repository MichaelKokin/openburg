#!/bin/bash
# Пересчёт света после любых правок геометрии: tools/bake.sh [лучей на вершину: 12 — черновик, 64 — начисто] [center — мир с Медным всадником и Зингером; fontanka — мост Белинского]
set -e;cd "$(dirname "$0")";T=${TMPDIR:-/tmp}/neva-bake;mkdir -p "$T";g++ -O3 -march=native -ffast-math -pthread -std=c++17 bake.cpp -o "$T/bake";S="$T/scene$2.bin";L="$T/light$2.bin";node dump.mjs "$S" $2;[ "$2" = fontanka ]&&export WL=-3.4;time "$T/bake" "$S" "$L" "${1:-96}";case "$2" in center) N=light_c;; fontanka) N=light_f;; *) N=light;; esac;python3 pack.py "$L" ../game/assets "$S.n0" $N
