'use strict'
// Compare a no-hover viewport capture against the same tick's inventory.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {PNG}=require('../tools/.sheets/node_modules/pngjs')
const dir=path.join(__dirname,'../preview',process.argv[2]||'SmartShift')
const mode=process.argv[3]||'smart'
assert(['smart','always','hidden'].includes(mode))
const bg=[0x164240,0x553415,0x601e29],ink=[0xfff3c6,0xffdb46,0xff7263]
const events=fs.readFileSync(path.join(dir,'fixtures.csv'),'utf8').trim().split(/\r?\n/).slice(1)
const alphabet=['75557','26227','71747','71717','55711','74717','74757','71222','75757','75717']
const seen=new Set(),change=[0,0,0]
// Mid-shift footage may start with only one clean bowl in storage.
const inventory=path.join(dir,'stock_total.txt')
const limit=Math.min(12,Number(process.argv[4]||(fs.existsSync(inventory)?fs.readFileSync(inventory,'utf8'):events[0].split(',')[1])))
let last,visible=0
for(const line of events){
 const [index,...values]=line.split(',').map(Number)
 const frame=PNG.sync.read(fs.readFileSync(path.join(dir,'frame'+String(index).padStart(5,'0')+'.png')))
 const view=frame.width===512?{scale:1,x:0,y:0}:require('../riverside/view.cjs')
 assert.equal(frame.width,view.width?view.width*view.scale:512)
 const pixel=(x,y)=>frame.data.readUIntBE(4*view.scale*((y+view.y)*frame.width+x+view.x),3)
 for(let i=0;i<3;i++){
   const x=278+26*i,y=108+13*i,n=values[i]
   if(last&&last[i]!==n)change[i]++
   const level=i===1?(n===0?0:n>=limit?2:n>=Math.ceil(limit*5/6)?1:0):(n===0?2:n<=2?1:0)
   const background=pixel(x-5,y-4)
   if(mode==='hidden'||(mode==='smart'&&!level)){
     assert(!(bg.includes(background)&&pixel(x,y-5)===0x172433),'Unexpected label '+index+' / '+i)
     continue
   }
   visible++
   assert.equal(background,bg[level],'Incorrect alert on frame '+index+' / '+i)
   function digit(offset){
     let mask=''
     for(let j=-2;j<=2;j++){
       let bits=0
       for(let k=-1;k<=1;k++){
         const c=pixel(x+k+offset,y+j)
         assert(c===ink[level]||c===bg[level],'Unexpected label pixel at '+index+' / '+i+' / '+c.toString(16))
         bits=2*bits+Number(c===ink[level])
       }
       mask+=bits
     }
     return alphabet.indexOf(mask)
   }
   const pair=digit(-2)>=0
   const count=pair?10*digit(-2)+digit(2):digit(0)
   assert.equal(count,values[i],'Incorrect count on frame '+index+' / '+i)
   seen.add(count)
 }
 last=values
}
assert(events.length>0)
console.log(events.length*3,'rack checks,',visible,'readable labels. Changes',change,'values',[...seen])
