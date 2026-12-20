from browser import *
for w,size in [(320,100),(390,200),(320,200)]:
 t.set_viewport_size({'width':w,'height':720})
 click("access");key("a.size").fill(str(size));click("close");wait()
 print(w,size,t.evaluate("document.documentElement.scrollWidth"),t.evaluate("""()=>[...document.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>innerWidth+2).map(x=>x.id||x.tagName).slice(0,10)"""))
 for k in ['people','reviewDesk','manual','access','learn','fitshop','projects']:
  click(k);t.wait_for_timeout(250)
  print(k,t.evaluate("document.querySelector('dialog').scrollWidth-document.querySelector('dialog').clientWidth"))
  assert t.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
  t.keyboard.press('Escape')
  print('focus',t.evaluate('document.activeElement.dataset.do'))
  assert t.evaluate("document.activeElement.dataset.do")==k
