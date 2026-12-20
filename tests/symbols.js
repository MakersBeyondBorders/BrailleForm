import {trace} from '../src/graphics'
import {prepare,fresh} from '../src/model'
import icons from '../src/icons.json'
import kernel from '../src/kernel.json'
window.sweep=async function(){
const u=URL.createObjectURL(new Blob([kernel],{type:'text/javascript'}))
let names=Object.values(icons).flatMap(cat=>Object.entries(cat)),count=names.length,errors=[]
async function run(){
 while(names.length){
 let [name,svg]=names.pop()
 try{
 let o=await trace(new Blob([svg],{type:'image/svg+xml'}))
 let q=prepare({...fresh(),print:false,text:'',objects:[o]})
 const r=await new Promise(resolve=>{let w=new Worker(u);w.onmessage=e=>{resolve(e.data);w.terminate()};w.postMessage(q)})
 if(r.error)errors.push([name,r.error])
 }catch(e){errors.push([name,e.message])}
 }}
await Promise.all([run(),run(),run()]);return {count,errors}
}
