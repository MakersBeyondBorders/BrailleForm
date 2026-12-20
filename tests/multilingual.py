from browser import *
import zipfile,json
t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
ctx.set_offline(True);t.reload();wait()
key('grade').select_option('6');t.fill('#message','Á');assert 'blocked' in wait()
key('grade').select_option('4');t.fill('#message','café');assert 'Passed' in wait()
click('block');t.select_option('#blockGrade','5');t.fill('#blockText','café');click('commitBlock')
t.locator('dialog').wait_for(state='hidden')
assert 'Passed' in wait()
print(t.inner_text('#cells'));assert t.inner_text('#cells')=='⠉⠁⠋⠮\n\n⠉⠁⠋⠿'
click('reviewDesk');assert t.locator('[id^=expected]').count()==2
t.set_viewport_size({'width':390,'height':844})
assert t.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
click('close');click('people')
with t.expect_download(timeout=20000) as d:t.click('#portable')
d.value.save_as('/tmp/dual.zip')
z=zipfile.ZipFile('/tmp/dual.zip');assert z.testzip()==None
assert z.read('BrailleForm.html')==pathlib.Path('brailleform/offline.html').read_bytes()
assert len(json.loads(z.read('transcription.json'))['blocks'])==2
assert json.loads(z.read('transcription.json'))['record']==None
print('dual offline OK')
