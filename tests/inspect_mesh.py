import trimesh,zipfile,io,numpy as np
for f in ['examples/Room.stl','examples/Room.3mf','label.stl','label.3mf']:
 m=trimesh.load(f if '/' in f else io.BytesIO(zipfile.ZipFile('examples/Coffee.zip').read(f)),file_type=f.split('.')[-1],force='mesh');print(f,m.extents,m.is_volume,m.body_count,m.volume)
 assert m.is_volume and m.body_count==1 and np.allclose(m.extents,[72,32,3.15 if '/' in f else 3.2])
