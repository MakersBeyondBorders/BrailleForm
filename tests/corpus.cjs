// Pass upstream tests/braille-specs directory from Liblouis v3.40.0.
global.window=global;require('../brailleform/tables.js');require('../brailleform/louis.js')
const fs=require('fs')
for(const [file,g] of [['en-ueb-g2-dictionary_harness',2],['en-ueb-g1_harness',1]]){
 let n=0,f=0,b=0
 for(let line of fs.readFileSync(process.argv[2]+'/'+file+'.yaml','utf8').split('\n')){
 let m=line.match(/^  - \[(?:"([a-zA-Z']+)"|([a-zA-Z][a-zA-Z']*)|([°–—±¼½¾×÷])), ([⠀-⠿]+)\]$/u)
 if(!m)continue
 let word=m[1]||m[2]||m[3],expected=m[4]
 n++
 if(ueb.run(word,g)!==expected&&++f<=5)console.log('forward',word)
 if(ueb.run(expected,g,true)!==word&&++b<=5)console.log('reverse',word)
 }
 console.log(file,{n,f,b})
 if(!n||f)process.exitCode=1
}
