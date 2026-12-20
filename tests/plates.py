import trimesh,zipfile,io
for f in ['/tmp/batch.zip','examples/Discovery.zip']:
 z=zipfile.ZipFile(f);assert z.testzip()==None
 print(f)
 for path in z.namelist():
  if path.endswith('.3mf'):
   m=trimesh.load(io.BytesIO(z.read(path)),file_type='3mf',force='mesh')
   print(path,m.is_volume,m.body_count,m.extents);assert m.is_volume
