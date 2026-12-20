from pathlib import Path as P
import zipfile,json
def write(name,files):
 with zipfile.ZipFile('../'+name+'.zip','w',zipfile.ZIP_DEFLATED) as z:
  for k,d in files.items():z.writestr(k,d)
 with zipfile.ZipFile('../'+name+'.zip') as z:
  assert not z.testzip()
  assert all(z.read(k)==d for k,d in files.items())
  print(name,len(files),P('../'+name+'.zip').stat().st_size)
files={str(p):p.read_bytes() for p in P('.').rglob('*') if p.is_file() and not set(p.parts)&{'node_modules','__pycache__','kernel.json','worker.tmp','test.cjs'}}
write('BrailleForm-v2.0.0-rc.2',files)
with zipfile.ZipFile('/tmp/dual.zip') as z:usb={k:z.read(k) for k in z.namelist() if k!='manifest.json'}
assert usb['BrailleForm.html']==files['brailleform/offline.html']
for k in ['WORKSHOP.md','VERIFICATION.md','FORMCORE.md','LICENSE','THIRD-PARTY.md','MANUFACTURING.md','ACCESSIBILITY.md']:usb[k]=files[k]
for k,d in files.items():
 if k.startswith(('vendor/','licenses/','src/')) or k in ['build.py','pack.py','package-lock.json','package.json','README.md'] or k.startswith('brailleform/') and not k.endswith(('.js','offline.html')):usb['source/'+k]=d
usb['source/brailleform/sw.js']=files['brailleform/sw.js']
for i,lang in enumerate(['Spanish','French','Italian','Portuguese'],4):usb['Examples/'+lang+'.zip']=files['examples/language-'+str(i)+'.zip']
usb['START.txt']+=b'\n\nThe demonstration label compares Spanish and French readings of the word cafe with an acute accent. See WORKSHOP.md for the exercise. Additional examples are in Examples. Extract each example or open its ZIP in Projects. Rebuild files and translation tables are in source.\n'
field={k[6:]:v for k,v in files.items() if k.startswith('field/')}
write('BrailleForm-Field-Trials-v2.0.0-rc.2',field)
usb.update({'field/'+k:v for k,v in field.items()})
usb['manifest.json']=json.dumps(dict(type='FormCore-workshop-1',app='BrailleForm',version='2.0.0-rc.2',units='mm',files=[dict(path=k,bytes=len(v)) for k,v in usb.items()]),indent=2).encode()
write('BrailleForm-USB-v2.0.0-rc.2',usb)
