#!/bin/sh
# Compiles the announcer's speech engine, SVOX Pico (Apache 2.0), and packs it
# with its US English voice into game/audio/voice. Run from the repository root.
# Needs git, node and, on Debian/Ubuntu: clang lld wasi-libc libclang-rt-18-dev-wasm32
set -e
work=$(mktemp -d)
git init -q "$work"
git -C "$work" fetch -q --depth 1 https://github.com/naggety/picotts.git 21089d223e177ba3cb7e385db8613a093dff74b5
git -C "$work" checkout -q FETCH_HEAD
# voice.c stands in for these.
files=$(for f in fopen fclose fread fseek ftell feof ferror fgetpos fsetpos clearerr fflush fwrite remove; do printf ' -D%s=mem_%s' $f $f; done)
clang --target=wasm32-wasi --sysroot=/usr -isystem /usr/include/wasm32-wasi -L/usr/lib/wasm32-wasi \
 -Oz -flto -w -mexec-model=reactor $files -I"$work/pico/lib" tools/voice/voice.c "$work"/pico/lib/*.c \
 -Wl,--strip-all,-z,stack-size=524288 -o "$work/voice.wasm"
node - "$work" <<'JS'
const fs=require('fs'),zlib=require('zlib'),work=process.argv[2]
const files={engine:'voice.wasm',words:'pico/lang/en-US_ta.bin',sound:'pico/lang/en-US_lh0_sg.bin'}
fs.mkdirSync('game/audio/voice',{recursive:true})
for(const [name,file] of Object.entries(files))fs.writeFileSync(`game/audio/voice/${name}.bin`,zlib.gzipSync(fs.readFileSync(work+'/'+file),{level:9}))
JS
rm -rf "$work"
