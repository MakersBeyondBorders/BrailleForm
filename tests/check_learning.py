from pathlib import Path
import zipfile,io,fitz,trimesh,json,numpy as np
from xml.etree import ElementTree
count=0
for name in ['Alphabet','Digits','Cards','Bars','Lines','Fractions','Map']:
 z=zipfile.ZipFile('examples/BrailleForm-'+name+'.zip')
 assert not z.testzip()
 pdf=fitz.open(stream=z.read('Worksheet.pdf'),filetype='pdf')
 assert all(p.rect.contains(fitz.Rect(*b[:4])) for p in pdf for b in p.get_text('words'))
 print(name,len(pdf),len([x for x in z.namelist() if x.endswith('.stl')]))
 for x in z.namelist():
  if not x.endswith('.stl'):continue
  k=x[:-4];data=json.loads(z.read(k+'.json'))
  if name=='Digits':assert data['text']==str(int(k)-1) and data['print']
  ElementTree.fromstring(z.read(k+'.svg'))
  ms=[trimesh.load(io.BytesIO(z.read(k+'.'+ext)),file_type=ext,force='mesh') for ext in ['stl','3mf']]
  assert all(m.is_volume and m.body_count==1 for m in ms)
  assert np.allclose(ms[0].extents,ms[1].extents)
  count+=1
assert count==47
print(count,'pairs OK')
