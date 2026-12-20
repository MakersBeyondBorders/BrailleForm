from browser import *
import subprocess
subprocess.run(['node_modules/.bin/esbuild','tests/symbols.js','--bundle','--target=es2022','--outfile=/tmp/symboltest.js'],check=True)
t.add_script_tag(path='/tmp/symboltest.js')
print(t.evaluate('sweep()'))
