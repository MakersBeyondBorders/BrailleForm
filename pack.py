from pathlib import Path as P
import base64,re
r=P('brailleform')
s=(r/'index.html').read_text().replace('<link rel="manifest" href="app.webmanifest">','').replace('logo.svg','data:image/svg+xml;base64,'+base64.b64encode((r/'logo.svg').read_bytes()).decode())
s=s.replace('<link rel="stylesheet" href="style.css">','<style>'+(r/'style.css').read_text()+'</style>')
import html
s=s.replace('<a href="NOTICES.txt" target="_blank">Licenses</a>', '<details><summary>Licenses</summary><pre style="white-space:pre-wrap">'+html.escape((r/'NOTICES.txt').read_text())+'</pre></details>')
import json
tags=''.join('<script src="'+f+'.js"></script>' for f in ['tables','louis','app'])
assert tags in s
shell=s.replace(tags,'<!--BF_SCRIPTS-->')
scripts={'shell':'window.offlineShell='+json.dumps(shell)+';',**{f:(r/(f+'.js')).read_text() for f in ['tables','louis','app']}}
s=shell.replace('<!--BF_SCRIPTS-->',''.join('<script id="bf-'+k+'">'+re.sub('</script',lambda _:r'<\/script',v,flags=re.I)+'</script>' for k,v in scripts.items()))
(r/'offline.html').write_text(s)
P('../BrailleForm-v2.0.0-rc.2.html').write_text(s)
