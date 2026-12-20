from browser import *
samples=['café','école','caffè','pão']
for i,s in enumerate(samples,4):
 print(i,t.evaluate("""([s,i])=>[s,'123','casa','ÁÉÖ','ñ','ç','a b','A'].map(a=>{try{let c=ueb.run(a,i);return [a,c,ueb.run(c,i,true)]}catch(e){return e.message}})""",[s,i]))
