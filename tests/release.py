from browser import *
import zipfile,io,json,trimesh,numpy as np
def ok():assert 'Passed' in wait()
print(t.inner_text('#proof'))
click('manual');t.click('[data-dot="1"]');assert 'Review difference' in t.inner_text('#manualReading')
click('applyCells');ok();assert 'Review difference' in t.inner_text('#proof')
click('undo');ok();assert t.input_value('#message')=='Coffee'
click('new');ok()
t.fill('#message','abc def ghi');key('wrap').fill('4');ok();assert t.inner_text('#cells')=='⠁⠃⠉\n⠙⠑⠋\n⠛⠓⠊'
t.fill('#message','–');ok();assert 'Review difference' in t.inner_text('#proof')
t.fill('#message','Tea');ok()
t.select_option('#mode','Advanced');t.locator('#right summary').last.click();click('printer')
t.fill('#pr-x','19.8');t.fill('#pr-y','20.2');t.fill('#pr-z','19.9')
t.click('#useMachine');ok()
t.locator('#right summary').last.click();key('multi').check();ok()
save('complete','/tmp/machine.zip')
z=zipfile.ZipFile('/tmp/machine.zip')
a=trimesh.load(io.BytesIO(z.read('label.stl')),file_type='stl',force='mesh')
print('mesh',a.extents,a.is_volume);assert a.is_volume and np.allclose(a.extents,np.array([72,32,3.15])*20/[19.8,20.2,19.9])
xml=zipfile.ZipFile(io.BytesIO(z.read('label.3mf'))).read('3D/3dmodel.model').decode()
assert xml.count('<component ')==2 and xml.count('<item ')==1
print('profile, cells, wrapping, multi OK')
click('new');ok();t.fill('#message','Tea');ok()
key('grade').select_option('3');ok();assert t.input_value('#message')=='⠠⠞⠑⠁'
key('grade').select_option('1');ok();assert t.input_value('#message')=='Tea'
click('shapes');click('shapeRectangle');key('o.y').fill('0')
assert 'blocked' in wait();t.once('dialog',lambda d:d.accept());click('clearance');t.wait_for_function("document.querySelector('#checks').textContent.includes('Passed')");ok()
print('clearance and mode switch OK')
