from browser import *
t.select_option('#mode','Linear')
for i in range(60):
 t.evaluate("""i=>{document.querySelector('[data-do=templates]').click();document.querySelector('[data-do=template'+i+']').click()}""",i)
 if 'blocked' in wait():print(i)
print('done')
