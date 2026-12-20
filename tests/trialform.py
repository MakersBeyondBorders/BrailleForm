from browser import *
import json,fitz
t.goto(pathlib.Path('field/Trial-record.html').resolve().as_uri())
t.set_viewport_size({'width':320,'height':680})
assert t.evaluate('document.documentElement.scrollWidth')<=320
pdf=t.pdf(format='A4',path='field/Trial-record.pdf',margin={k:'12mm' for k in ['top','bottom','left','right']})
pages=fitz.open(stream=pdf,filetype='pdf')
print('pages',len(pages));assert len(pages)==1
pages[0].get_pixmap(matrix=fitz.Matrix(.65,.65)).save('/tmp/bfrecord.png')
for k,v in [('trial','demo'),('sample','T3'),('diameter','1.56'),('reading','caffè')]: t.fill('[name="'+k+'"]',v)
with t.expect_download() as d:t.click('button:first-child')
r=json.load(open(d.value.path()))
assert r['reading']=='caffè' and r['diameter']=='1.56'
print('field form OK')
