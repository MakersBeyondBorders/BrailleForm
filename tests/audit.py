from browser import *
t.add_script_tag(path=os.environ.get('AXE','../temp/node_modules/axe-core/axe.min.js'))
def audit():
 print(t.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(x=>[x.id,x.nodes.length,x.nodes.slice(0,3).map(n=>n.target)])"""))
audit()
t.select_option('#mode','Linear');wait();audit()
click('manual');audit()
for k in ['block','symbols','vector','import','fitshop','people','reviewDesk','learn']:
 click('close');click(k);print(k);audit();t.screenshot(path='/tmp/'+k+'.png')
t.click('#generate')
t.locator('#lessonBody').wait_for(state='visible')
audit()
