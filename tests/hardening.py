from browser import *
import zipfile,json,io
def ok():assert 'Passed' in wait()
key('grade').select_option('5');t.fill('#message','cafe\u0301');ok()
assert t.inner_text('#cells')=='⠉⠁⠋⠿';assert 'Text matches' in t.inner_text('#proof')
click('reviewDesk');t.fill('#comment0','prior review marker');t.click('#recordProof');ok()
t.fill('#message','pain');ok()
save('complete','/tmp/clean.zip')
z=zipfile.ZipFile('/tmp/clean.zip');assert all(b'prior review marker' not in z.read(f) for f in z.namelist())
print('accent + stale note OK')
click('projects')
q=json.loads(z.read('project.json'));q['objects']=[{'name':'bad layer','paths':[[[1,2]]],'x':0,'y':0,'w':2,'h':2,'angle':0,'z':1}]
t.set_input_files('#open',{'name':'outline.json','mimeType':'application/json','buffer':json.dumps(q).encode()})
t.wait_for_function("document.querySelector('#notice').textContent.includes('outline')")
click('close');assert t.input_value('#message')=='pain'
click('new');ok();click('block');t.fill('#blockText','tea');click('commitBlock');ok()
save('dots','/tmp/dots.txt');assert open('/tmp/dots.txt').read()=='⠞⠑⠁'
print('import guard + secondary-only cells OK')
t.add_init_script("HTMLCanvasElement.prototype.getContext=function(){throw Error('canvas disabled')}")
t.reload();ok();t.select_option('#mode','Linear');ok();save('complete','/tmp/linear-full.zip')
names=zipfile.ZipFile('/tmp/linear-full.zip').namelist()
assert all(f in names for f in ['label.stl','label.3mf','label.svg','Preview.txt'])
print('canvas fallback OK')
