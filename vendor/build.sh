#!/bin/sh
set -eu
cd "$(dirname "$0")"
sed 's/@WIDECHAR_TYPE@/unsigned int/g' liblouis/liblouis.h.in >liblouis/liblouis.h
printf '#define PACKAGE_VERSION "3.40.0"\n#define TABLESDIR "/"\n' >liblouis/config.h
python -m ziglang cc -target wasm32-wasi -mexec-model=reactor -O2 -g0 -s -Iliblouis liblouis/*.c adapter.c -Wl,-z,stack-size=2097152 -Wl,--export=convert -Wl,--export=buffer -Wl,--export=version -o louis.wasm
