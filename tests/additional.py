from browser import *
def ok():assert 'Passed' in wait()
click('new');ok()
for s,v in [('1st','⠼⠁⠎⠞'),('A','⠠⠁'),('12a','⠼⠁⠃⠰⠁'),('123','⠼⠁⠃⠉'),('Hello!','⠠⠓⠑⠇⠇⠕⠖')]:
 t.fill('#message',s);ok();assert t.inner_text('#cells')==v,(s,t.inner_text('#cells'))
print('known answers')
key('grade').select_option('2');t.fill('#message','shopping4you');ok();print(t.inner_text('#cells'))
click('manual');click('applyCells');ok();t.fill('#message','⠁⠃');ok()
click('sketch');t.click('#acceptPath');t.locator('dialog').wait_for(state='hidden');ok()
click('arrange');click('arrGroup');ok()
t.select_option('#mode','Advanced');t.locator('#right summary').last.click();key('multi').check();ok()
click('export');save('3mf','/tmp/multi.3mf');click('close')
click('projects');t.set_input_files('#open','examples/Coffee.zip');t.wait_for_function("document.querySelector('#message').value=='Coffee'");ok();print('ZIP ok')
for m in ['Pair','Ring','Countersunk','Tie slots','Registration','Adhesive recess','Magnet']:
 key('mount').select_option(m);print(m,wait().splitlines()[0])
