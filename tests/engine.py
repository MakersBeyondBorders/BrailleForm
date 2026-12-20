# Run the shipped translation module on Linux JavaScriptCore independently of Chromium.
import ctypes as c
from pathlib import Path
lib=c.CDLL('libjavascriptcoregtk-4.1.so.0')
P=c.c_void_p
def fun(name,ret,*args):
 f=getattr(lib,name);f.argtypes=args;f.restype=ret;return f
ctx=fun('JSGlobalContextCreate',P,P)(None)
script=fun('JSStringCreateWithUTF8CString',P,c.c_char_p)
run=fun('JSEvaluateScript',P,P,P,P,P,c.c_int,P)
tostring=fun('JSValueToStringCopy',P,P,P,P)
out=fun('JSStringGetUTF8CString',c.c_size_t,P,P,c.c_size_t)
js="""
globalThis.window=globalThis
globalThis.console={log(){},warn(){},error(){}}
globalThis.TextEncoder=class{encode(s){return Uint8Array.from(unescape(encodeURIComponent(s)),c=>c.charCodeAt(0))}}
globalThis.TextDecoder=class{decode(b){return decodeURIComponent(escape(Array.from(b||[],n=>String.fromCharCode(n)).join('')))}}
globalThis.performance={now:()=>Date.now()}
"""
for f in ['tables','louis']:js+=Path('brailleform/'+f+'.js').read_text()+';\n'
js+="""
JSON.stringify([[1,'Coffee','⠠⠉⠕⠋⠋⠑⠑'],[2,'the','⠮'],[4,'café','⠉⠁⠋⠮'],[5,'école','⠿⠉⠕⠇⠑'],[6,'caffè','⠉⠁⠋⠋⠮'],[7,'pão','⠏⠜⠕']].map(([g,s,c])=>{if(ueb.run(s,g)!==c||ueb.run(c,g,true)!==s)throw Error(s);return s}))
"""
exc=P()
v=run(ctx,script(js.encode()),None,None,1,c.byref(exc))
buf=c.create_string_buffer(1024)
out(tostring(ctx,exc.value or v,None),buf,len(buf))
print(buf.value.decode());assert not exc.value
