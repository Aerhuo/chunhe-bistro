'use strict'
// Comparisons are cut on actions, not wall time. Direct mode saves the time
// of the stationary pivots, so the second walk starts seven frames earlier.
const {fs,path,root,assert,canvas,px,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const from=(folder,file)=>fs.readFileSync(path.join(root,'..',folder,file))
function read(folder){
 const [head,...rows]=from(folder,'shift.csv').toString().trim().split(/\r?\n/)
 const keys=head.split(',')
 return rows.map(s=>Object.fromEntries(s.split(',').map((v,i)=>[keys[i],v])))
}
const actual=process.argv[2]
const b=read(actual||'DirectFaces')
assert(b.length>=1041)
for(const r of b){
 assert(r.clip!=='turn'&&!r.server_pose.includes('Turn'))
 if(+r.heading>=0){
   assert([2,6,10,14].includes(+r.heading))
   assert.match(r.server_pose,/^s0_(?:walk|carry)[26]_\d+$/)
   assert.equal(+r.mirror,+(+r.heading>8))
 }
}
if(actual){
 const baseline=process.argv[3]
 if(baseline){
   const ref=read(baseline)
   assert(b.length>=ref.length)
   for(let i=0;i<ref.length;i++){
     const key='frame'+String(i).padStart(5,'0')+'.png'
     assert.deepEqual(b[i],ref[i],'unexpected state at '+i)
     assert(from(actual,key).equals(from(baseline,key)),'unexpected image at '+i)
   }
 }
 const headings=new Set(b.filter(r=>+r.heading>=0).map(r=>+r.heading))
 assert.equal(headings.size,4)
 console.log(actual,'four headings, no transition poses:',b.length)
 process.exit(0)
}
const a=read('QuickTurn')
for(const [start,end,offset] of [[781,940,7],[943,1051,10],[348,397,0]]){
 for(let i=start;i<end;i++){
   for(const key of ['x','y','pose','heading','held','server_set','server_tray','clip']){
     assert.equal(a[i][key],b[i-offset][key],key+' at '+i)
   }
 }
}
function jump(rows,i){
 const id=rows[i].server_tray
 assert(id===rows[i-1].server_tray&&+id>=0)
 const x='t'+id+'x'
 return Math.abs(rows[i][x]-rows[i-1][x])
}
console.log('Aligned routes, no intermediate turns. Tray dx at bend:',jump(a,882),jump(b,875))
const labels=['端餐过弯','空手返回','取餐转身','端餐过弯']
let t=0
for(const [i,seconds] of [6,4,4,4].entries()){
 const bar=canvas(1440,60)
 for(const k of [0,1]){
   const x=k*720
   bar.rect(x,0,720,60,k?'#18534e':'#42303e')
   bar.label(k?'B    直接切换四向':'A    保留转身过渡',x+25,31,23,'#fff4d8',true)
   bar.label(labels[i]+(i===3?'    /    0.25× 慢放':'    /    原速'),x+693,31,19,'#fff4d8',false,'right')
 }
 for(let n=0;n<seconds;n++)bar.save('../DirectFaces/title'+String(t++).padStart(2,'0')+'.png')
}
const sheet=canvas(1200,410)
for(const k of [0,1]){
 const y=k*205
 sheet.rect(0,y,1200,205,k?'#18534e':'#42303e')
 sheet.label(k?'B    直接切换四向':'A    保留转身过渡',20,y+20,19,'#fff4d8',true)
 for(let j=0;j<6;j++){
   const i=(k?875:882)+j-3
   const img=PNG.sync.read(from(k?'DirectFaces':'QuickTurn','frame'+String(i).padStart(5,'0')+'.png'))
   const part=px(98,78)
   for(let v=0;v<78;v++)for(let u=0;u<98;u++)part.p(u,v,img.data.readUIntBE(4*((v+177)*512+165+u),3))
   sheet.draw(part,j*200+2,y+41,2)
 }
}
sheet.save('../DirectFaces-Bend.png')
