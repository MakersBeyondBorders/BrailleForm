from browser import *
import zipfile,io,trimesh
def ok():assert 'Passed' in wait()
click('shapes');click('shapeRectangle')
key('o.w').fill('54');key('o.h').fill('18');key('o.pattern').select_option('Vertical');key('o.y').fill('6');ok()
assert 'Removed texture' in t.inner_text('#checks')
print('exclusion OK')
click('new');click('shapes');click('shapeRectangle');ok();click('shapes');click('shapeCircle');key('o.x').fill('5');ok()
click('arrange');click('arrSubtract');t.wait_for_function("document.querySelector('#notice').textContent.includes('Source layers kept')")
click('close');assert t.locator('#objects button').count()==2
print('tangent protection OK')
click('new');click('projects');t.set_input_files('#open','examples/Coffee.json')
t.wait_for_function('document.querySelector("#message").value=="Coffee"');ok()
print('RC3 import OK')
click('new');click('symbols');t.fill('#findSymbol','coffee');t.click('[data-fav="0"]')
with t.expect_download() as d:
 t.locator('dialog summary').click();t.click('#pack')
d.value.save_as('/tmp/symbols.json')
t.set_input_files('#packFile','/tmp/symbols.json');t.wait_for_function("document.querySelector('#notice').textContent.includes('imported')")
t.select_option('#cat','Favorites');assert 'coffee' in t.inner_text('#symbolGrid')
click('close');print('pack OK')
