from browser import *
t.add_init_script("HTMLCanvasElement.prototype.getContext=function(){throw Error('Canvas disabled for test')}")
t.reload();assert 'Passed' in wait()
t.select_option('#mode','Linear');t.fill('#message','Desk');assert 'Passed' in wait()
save('stl','/tmp/linear.stl')
print('No canvas STL OK')
