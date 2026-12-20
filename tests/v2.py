from browser import *
import zipfile,io,json,trimesh
def ok():assert 'Passed' in wait()
def get(id,path):
 with t.expect_download(timeout=22000) as event:t.click('#'+id)
 event.value.save_as(path)
for g,(word,cells) in enumerate([('café','⠉⠁⠋⠮'),('école','⠿⠉⠕⠇⠑'),('caffè','⠉⠁⠋⠋⠮'),('pão','⠏⠜⠕')],4):
 key('grade').select_option(str(g));t.fill('#message',word);ok()
 print(word,t.inner_text('#cells'));assert t.inner_text('#cells')==cells
 assert word in t.inner_text('#proof')
 save('complete','examples/language-'+str(g)+'.zip')
 z=zipfile.ZipFile('examples/language-'+str(g)+'.zip')
 assert json.loads(z.read('transcription.json'))['blocks'][0]['reading']==word
 for ext in ['3mf','stl']:
  m=trimesh.load(io.BytesIO(z.read('label.'+ext)),file_type=ext,force='mesh');assert m.is_volume and m.body_count==1
click('manual');assert t.input_value('#interpret')=='7';click('close')
click('reviewDesk');t.fill('#expected0','⠏⠁⠕');assert 'cell 2' in t.inner_text('#comparison0')
t.fill('#expected0',cells);assert 'Exact' in t.inner_text('#comparison0')
t.fill('#comment0','test observation');t.click('#recordProof');ok()
t.fill('#message','pão 2');ok();click('reviewDesk');assert 'Recheck' in t.inner_text('#content');click('close')
t.fill('#message','pão');ok()
click('people');t.fill('#profileName','Test');t.click('#storeProfile');get('downloadProfile','/tmp/bfprofile.json')
p=json.load(open('/tmp/bfprofile.json'));p['access']['theme']='Dark';p['access']['mode']='Linear';p['printer']['bed']=211
def put():
 t.set_input_files('#importProfile',{'name':'profile.json','mimeType':'application/json','buffer':json.dumps(p).encode()})
p['printer']['x']=0;put();t.wait_for_function("document.querySelector('#notice').textContent.includes('Invalid printer')")
p['printer']['x']=20;put();t.wait_for_function("document.querySelector('#notice').textContent.includes('Imported')")
t.click('#applyProfile');ok();assert t.input_value('#mode')=='Linear';assert key('bed').input_value()=='211'
print('profile OK')
click('people');get('portable','/tmp/travel.zip')
z=zipfile.ZipFile('/tmp/travel.zip');assert not z.testzip()
for f in json.loads(z.read('manifest.json'))['files']:assert len(z.read(f['path']))==f['bytes']
h=z.read('BrailleForm.html');assert b'test observation' not in h
assert h==pathlib.Path('brailleform/offline.html').read_bytes()
print('portable HTML exact')
pathlib.Path('/tmp/testoffline.html').write_bytes(h)
t.goto('file:///tmp/testoffline.html');ok();click('projects')
t.set_input_files('#open',{'name':'project.json','mimeType':'application/json','buffer':z.read('project.json')})
t.locator('dialog').wait_for(state='hidden');ok();assert t.inner_text('#cells')==cells
print('restored')
