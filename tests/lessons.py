from browser import *
import zipfile,io,trimesh,json,fitz
click('learn')
def ready():
 t.wait_for_function("(!document.querySelector('#lessonBody').hidden && !document.querySelector('#lessonBody').inert) || (document.querySelector('#learningState').textContent && !document.querySelector('#learningState').textContent.includes('Checking'))")
 print(t.inner_text('#learningState')[:190])
 return t.is_visible('#lessonBody')
for mode in ['Cards','Bars','Lines','Fractions','Map']:
 t.select_option('#activity',mode);t.click('#generate')
 if not ready():continue
 t.screenshot(path='/tmp/l'+mode+'.png')
 if mode=='Cards':
  t.click('#reveal');assert 'cat' in t.inner_text('#summary')
  t.click('#correct');assert ready();assert '1 read' in t.inner_text('#score')
 if mode=='Map':
  t.click('#nextCard');assert ready();assert 'Circle' in t.inner_text('#summary')
  t.locator('#lessonBody summary').click();t.fill('#observation','test entry');t.click('#logTrial');assert '1 local' in t.inner_text('#trialCount')
  with t.expect_download() as o:t.click('#getTrials')
  assert json.load(open(o.value.path()))[0]['notes']=='test entry'
 with t.expect_download(timeout=60000) as o:t.click('#lessonZip')
 d=o.value;path='examples/'+d.suggested_filename;d.save_as(path)
 z=zipfile.ZipFile(path);assert z.testzip()==None
 assert b'test entry' not in b''.join(z.read(f) for f in z.namelist())
 pdf=fitz.open(stream=z.read('Worksheet.pdf'),filetype='pdf')
 assert all(p.rect.contains(fitz.Rect(*b[:4])) for p in pdf for b in p.get_text('words'))
 for f in z.namelist():
  ext=f.split('.')[-1]
  if ext in ['stl','3mf']:
   m=trimesh.load(io.BytesIO(z.read(f)),file_type=ext,force='mesh');assert m.is_volume and m.body_count==1
 print(mode,'OK')
