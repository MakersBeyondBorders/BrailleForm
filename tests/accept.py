from browser import *
def ok():assert 'Passed' in wait()
def menu(k):
 t.locator('#left summary').first.click();click(k)
def collect(k,path):
 try:save(k,path)
 except Exception:
  print(t.inner_text('#notice'));raise
t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
ctx.set_offline(True);t.reload();ok();print('offline')
click('new');ok()
t.fill('#message','A 123\nthe');ok();print(t.inner_text('#cells'));assert t.inner_text('#cells')=='⠠⠁⠀⠼⠁⠃⠉\n⠞⠓⠑'
key('grade').select_option('2');ok();assert '⠮' in t.inner_text('#cells')
t.fill('#message','☃');assert 'blocked' in wait()
t.fill('#message','Room 12');key('grade').select_option('1');ok()
key('W').fill('100');key('mount').select_option('Pair');key('inset').fill('8');ok();save('stl','/tmp/mount.stl')
key('print').check();ok()
click('symbols');click('icon:coffee');t.locator('dialog').wait_for(state='hidden');ok()
click('shapes');click('shapeRectangle');key('o.x').fill('28');key('o.pattern').select_option('Waves');ok()
click('import');t.set_input_files('#source','brailleform/logo.svg');click('trace');click('use');key('o.x').fill('-25');ok()
click('save');t.reload();ok();print('recovered',t.input_value('#message'))
click('new');click('projects');click('load0');ok();assert t.input_value('#message')=='Room 12'
click('new');ok();menu('kit');click('kitplan');print(t.inner_text('#plan')[:80]);collect('kitzip','examples/Discovery.zip');click('close')
click('batch');t.set_input_files('#csv','examples/labels.csv');t.wait_for_function('document.querySelector("#list").value.startsWith("text,")');click('plan');print(t.inner_text('#plan')[:60]);collect('batchzip','/tmp/batch.zip');click('close')
t.select_option('#mode','Linear');ok();t.keyboard.press('Control+Home')
for i in range(100):
 if t.evaluate('document.activeElement.id')=='message':break
 t.keyboard.press('Tab')
assert i<99
t.keyboard.type('Tea');ok()
for i in range(100):
 if t.evaluate('document.activeElement.dataset.do')=='stl':break
 t.keyboard.press('Tab')
assert i<99
with t.expect_download() as d:t.keyboard.press('Enter')
print('keyboard',d.value.suggested_filename,t.get_by_role('textbox',name='Label text').count())
t.select_option('#mode','Easy')
for theme in ['Dark','Contrast']:
 click('access');key('a.theme').select_option(theme);click('close');ok()
 for w in [390,1366]:
  t.set_viewport_size({'width':w,'height':844});t.wait_for_timeout(200);print(theme,w,t.evaluate('document.documentElement.scrollWidth'));t.screenshot(path='/tmp/'+theme+str(w)+'.png')
print(urls)
