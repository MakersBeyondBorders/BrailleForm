from browser import *
import numpy as np,trimesh,zipfile,json,io
from pathlib import Path
out=Path('field')
for sub in ('Print','Facilitator'): (out/sub).mkdir(parents=True,exist_ok=True)
key('print').uncheck();wait()
cases=[('R4',5,'école','⠿⠉⠕⠇⠑'),('M8',1,'Coffee','⠠⠉⠕⠋⠋⠑⠑'),('B7',7,'pão','⠏⠜⠕'),('T3',6,'caffè','⠉⠁⠋⠋⠮'),('J2',4,'café','⠉⠁⠋⠮'),('D5',2,'the','⠮'),('K9',1,'tea\n12','⠞⠑⠁\n⠼⠁⠃'),('H6',1,'tea','⠞⠑⠁')]
lines=['# Facilitator key','Keep this sheet and the project files separate from the reader. The cells are regression targets for independent transcription review.','', '| ID | Table | Source | Expected cells | Dots |','|---|---|---|---|---:|']
count=0
for code,g,s,expected in cases:
 key('grade').select_option(str(g));t.fill('#message',s);assert 'Passed' in wait()
 assert t.inner_text('#cells')==expected
 save('complete','/tmp/specimen.zip')
 z=zipfile.ZipFile('/tmp/specimen.zip')
 data=json.loads(z.read('project.json'));data['name']=code
 (out/'Facilitator'/(code+'.json')).write_text(json.dumps(data,indent=2,ensure_ascii=False))
 centers=[]
 rows=expected.splitlines();columns=max(map(len,rows))
 for y,row in enumerate(rows):
  for x,ch in enumerate(row):
   for k in range(6):
    if ord(ch)&(1<<k):centers.append([(x-(columns-1)/2)*6.3+(k//3-.5)*2.4,((len(rows)-1)/2-y)*10.1+(1-k%3)*2.4])
 for ext in ['stl','3mf']:
  raw=z.read('label.'+ext);m=trimesh.load(io.BytesIO(raw),file_type=ext,force='mesh')
  assert m.is_volume and m.body_count==1 and np.allclose(m.extents,[72,32,3.15])
  peaks=m.vertices[np.isclose(m.vertices[:,2],3.15),:2]
  assert len(peaks)==len(centers)
  for pt in centers:
   assert np.min(np.linalg.norm(peaks-pt,axis=1))<.001
   ring=m.vertices[np.isclose(m.vertices[:,2],2.4),:2]
   ds=np.linalg.norm(ring-pt,axis=1)
   assert np.sum(np.isclose(ds,.775,atol=.001))>=32
  (out/'Print'/(code+'.'+ext)).write_bytes(raw)
 count+=len(centers);print(code,len(centers))
 lines.append('| '+' | '.join([code,json.loads(z.read('transcription.json'))['blocks'][0]['file'],s.replace('\n',' / '),expected.replace('\n',' / '),str(len(centers))])+' |')
(out/'Facilitator'/'Key.md').write_text('\n'.join(lines)+'\n\nA slash separates rows. All dimensions are nominal millimeters.\n')
print('checked',count)
