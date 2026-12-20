from browser import *
import zipfile,io,trimesh
def ok():assert 'Passed' in wait()
click('new');ok()
for mode in ['Silhouette','Outline','Photo edges','Grayscale relief']:
 click('import');t.set_input_files('#source','examples/Relief-study.svg');t.select_option('#conversion',mode);click('trace');t.wait_for_selector('#traceCount')
 print(mode,t.inner_text('#traceCount'))
 if mode!='Grayscale relief':click('close');continue
 t.locator('#tracePreview summary').click();t.click('#paint');t.click('#stepBack');click('use');ok()
 save('complete','examples/Relief-study.zip')
 z=zipfile.ZipFile('examples/Relief-study.zip')
 m=trimesh.load(io.BytesIO(z.read('label.stl')),file_type='stl');print(m.extents,set(m.vertices[:,2].round(3)))
 assert m.is_volume and len(set(m.vertices[:,2].round(3)))>=6
click('new');click('vector');t.set_input_files('#svgSource','examples/Relief-study.svg');t.wait_for_function('document.getElementById("pathData").value.includes("360")')
print('path import OK')
