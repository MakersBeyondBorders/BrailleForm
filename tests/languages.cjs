global.window=global
require('../brailleform/tables.js')
require('../brailleform/louis.js')
const fs=require('fs')
for(let [id,file,start,end] of [[4,'es-g0-g1',295,679],[5,'fr-bfu-comp6',20,166],[6,'it',24,115],[7,'pt',41,203]]){
 const lines=fs.readFileSync(process.argv[2]+'/'+file+'.yaml','utf8').split('\n').slice(start-1,end)
 let n=0,f=0,b=0
 for(let [i,line] of lines.entries()){
 let m=line.match(/^  - \[['"]?([\p{L}\d ]+)['"]?,\s*['"]?([⠀-⠿ ]+)['"]?\]/u)
 if(!m&&/^  - - [\p{L}\d ]+$/u.test(line)&&/^    - [⠀-⠿ ]+$/u.test(lines[i+1]))m=[null,line.slice(6),lines[i+1].slice(6)]
 if(!m)continue
 if(lines[i+2]?.includes("typeform:"))continue // plain-text adapter has no emphasis input
 let word=m[1],expected=m[2].replaceAll(' ','⠀')
 n++
 if(ueb.run(word,id)!==expected){f++;console.log(i+start,JSON.stringify(word),JSON.stringify(expected),JSON.stringify(ueb.run(word,id)))}
 if(ueb.run(expected,id,true)!==word)b++
 }
 console.log(file,{n,f,b});if(!n||f)process.exitCode=1
}
