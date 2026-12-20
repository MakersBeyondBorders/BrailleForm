from browser import *
import zipfile,io,trimesh,fitz,json
click('fitshop')
def check():
 t.wait_for_function("!document.querySelector('#fitState').textContent.includes('Checking')")
 print(t.inner_text('#fitState'))
 assert t.is_enabled('#fitKit')
for mode in ['Saddle','Sleeve','Open collar','Holder']:
 if mode!='Saddle':
  t.select_option('#fitKind',mode);t.click('#fitBuild')
 check()
 with t.expect_download() as event:t.click('#fitKit')
 d=event.value;f='examples/'+d.suggested_filename;d.save_as(f)
 z=zipfile.ZipFile(f);assert z.testzip()==None
 assert json.loads(z.read('project.json'))['fit']['kind']==mode
 pdf=fitz.open(stream=z.read('Assembly.pdf'),filetype='pdf')
 assert all(page.rect.contains(fitz.Rect(*a[:4])) for page in pdf for a in page.get_text('words'))
 pdf[0].get_pixmap(matrix=fitz.Matrix(.6,.6)).save('/tmp/'+mode+'.png')
 for name in z.namelist():
  ext=name.split('.')[-1]
  if ext in ('stl','3mf'):
   m=trimesh.load(io.BytesIO(z.read(name)),file_type=ext,force='mesh')
   print(name,m.is_volume,m.body_count,m.extents)
   assert m.is_volume and m.body_count==1
t.click('#fitSave');click('close');click('fitshop');check();assert t.input_value('#fitKind')=='Holder'
t.select_option('#fitKind','Open collar');t.fill('#fit_opening','82');t.click('#fitBuild');assert t.is_disabled('#fitKit')
print('settings and invalid gap OK')
