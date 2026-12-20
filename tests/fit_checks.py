from browser import *
import zipfile,io,trimesh,numpy as np
for f in ['Saddle','Sleeve','Open-collar']:
 z=zipfile.ZipFile('examples/BrailleForm-'+f+'.zip')
 m=trimesh.load(io.BytesIO(z.read('fitted.stl')),file_type='stl')
 # Bottom section includes the cylinder seat as well as the label stock.
 bed=m.vertices[np.abs(m.vertices[:,2])<.0001]
 assert np.ptp(bed[:,1])>10
 print(f,'bed contact span',np.ptp(bed[:,1]))
z=zipfile.ZipFile('examples/BrailleForm-Sleeve.zip')
m=trimesh.load(io.BytesIO(z.read('gauge.stl')),file_type='stl')
rad=np.linalg.norm(m.vertices[:,:2]-[42.35,42.35],axis=1)
bore=2*trimesh.proximity.closest_point_naive(m,[[42.35,42.35,3]])[1][0]
print("bore",bore,rad.min());assert abs(bore-80.7)<.001
click('projects');t.set_input_files('#open','examples/BrailleForm-Sleeve.zip')
t.locator('dialog').wait_for(state='hidden');wait()
t.set_viewport_size({'width':390,'height':844})
click('fitshop');assert t.input_value('#fitKind')=='Sleeve'
for mode,diam in [('Sleeve',38),('Saddle',120),('Open collar',67)]:
 t.select_option('#fitKind',mode);t.fill('#fit_diameter',str(diam));t.fill('#fit_wall','2.6');t.fill('#fit_play','0.5');t.click('#fitBuild')
 t.wait_for_function("!document.querySelector('#fitKit').disabled")
 print(mode,t.inner_text('#fitState'))
 assert t.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
t.screenshot(path='/tmp/checkmobile.png')
