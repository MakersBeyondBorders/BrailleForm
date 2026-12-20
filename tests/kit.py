import zipfile,io,trimesh,fitz
from pathlib import Path
z=zipfile.ZipFile('examples/Discovery.zip')
assert not z.testzip()
for name in z.namelist():
 if name.endswith('.stl'):
  m=trimesh.load(io.BytesIO(z.read(name)),file_type='stl')
  print(name,m.is_volume,m.extents)
  assert m.is_volume and m.body_count==1
pdf=z.read('worksheet.pdf');doc=fitz.open(stream=pdf,filetype='pdf');assert len(doc)==2
for page in doc:
 print(page.rect,len(page.get_text()))
 assert all(page.rect.contains(fitz.Rect(*w[:4])) for w in page.get_text('words'))
Path('examples/Evaluation.pdf').write_bytes(pdf)
