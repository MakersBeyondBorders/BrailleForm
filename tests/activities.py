from browser import *
import io,zipfile,json,trimesh
click('learn')
t.set_viewport_size({'width':390,'height':844})
def preview():
 t.click('#generate')
 t.locator('#lessonBody').wait_for(state='visible')
 assert t.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
 print(t.inner_text('#learningState'))
for mode,v in [('Map','S..\n..E'),('Map','S#E\n...\nL..'),('Fractions','9/2'),('Bars','a'),('Lines','2')]:
 t.select_option('#activity',mode);t.fill('#dataEntry',v);t.click('#generate');t.wait_for_timeout(150)
 print(t.inner_text('#learningState'));assert t.is_hidden('#lessonBody')
t.select_option('#activity','Cards');t.select_option('#deck','Alphabet');preview()
with t.expect_download(timeout=150000) as o:t.click('#lessonZip')
o.value.save_as('examples/BrailleForm-Alphabet.zip')
z=zipfile.ZipFile('examples/BrailleForm-Alphabet.zip')
assert z.testzip()==None
for i in range(26):
 name=str(i+1).zfill(2)
 assert json.loads(z.read(name+'.json'))['text']==chr(i+97)
 m=trimesh.load(io.BytesIO(z.read(name+'.stl')),file_type='stl');assert m.is_volume and m.body_count==1
print('Alphabet OK')
t.click('#configure summary');t.select_option('#deck','Numbers');t.check('#answerPrint');preview()
t.click('#configure summary');t.set_input_files('#loadLesson',{'name':'lesson.json','mimeType':'application/json','buffer':z.read('lesson.json')})
t.wait_for_function("document.querySelector('#counter').textContent==='1 of 26'")
t.click('#toEditor');wait();assert t.input_value('#message')=='a';click('undo');wait();assert t.input_value('#message')=='Coffee'
print('restore and undo OK')
