import threading,http.server
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
import os,sys,pathlib
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
ctx=browser.new_context(viewport={'width':1400,'height':850})
t=ctx.new_page()
t.set_default_timeout(15000)
t.on('pageerror',lambda e:print('ERROR',str(e)[:300]))
t.on('console',lambda e:print(e.text[:150]) if e.type=='error' else None)
urls=set()
t.on('request',lambda r:urls.add(r.url.split(':')[0]+':'+r.url.split('/')[2] if '//' in r.url else r.url[:10]))
t.goto(os.getenv('SITE',f'http://127.0.0.1:{srv.server_port}/brailleform/'))
def wait():
 t.wait_for_function("document.querySelector('#checks')?.textContent.includes('Passed')||document.querySelector('#checks')?.textContent.includes('blocked')")
 s=t.inner_text('#checks')
 if 'blocked' in s:print('BLOCK',s)
 return s
def click(k):t.locator(('dialog ' if t.locator('dialog[open]').count() else '')+'[data-do="'+k+'"]').first.click()
def key(k):return t.locator('[data-key="'+k+'"]')
def save(k,path):
 with t.expect_download(timeout=120000) as d:click(k)
 d.value.save_as(path)
print(wait(),t.inner_text('#cells'),t.inner_text('#status'))
t.screenshot(path='/tmp/desk.png')
if __name__=='__main__':
 save('complete','examples/Coffee.zip')
 click('projects');click('json')
 click('close');click('new');wait();t.fill('#message','Room 12');wait()
 print(t.inner_text('#cells'))
 save('stl','examples/Room.stl')
 click('export');save('3mf','examples/Room.3mf');click('close')
 print(urls)
