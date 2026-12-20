from pathlib import Path as P
import subprocess, json, shutil
def build(entry,out):
 subprocess.run([shutil.which('esbuild') or next(str(p) for p in [P('node_modules/.bin/esbuild'),P('../node_modules/.bin/esbuild')] if p.exists()),'src/'+entry+'.js','--bundle','--target=es2022','--define:import.meta.url="https://localhost/"','--external:node:module','--loader:.wasm=binary','--minify','--outfile='+out],check=True)
P('brailleform/tables.js').write_text('window.tables='+json.dumps({p.name:p.read_text() for p in sorted(P('vendor/tables').iterdir())}))
build('louis','brailleform/louis.js')
build('solid','worker.tmp')
P('src/kernel.json').write_text(json.dumps(P('worker.tmp').read_text()))
if P('src/app.js').exists():build('app','brailleform/app.js')
