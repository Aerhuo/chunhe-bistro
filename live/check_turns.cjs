'use strict'
const {assert,fs,path,canvas,px,root,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const name=process.argv[2]||'QuickTurn'
const get=(dir,file)=>fs.readFileSync(path.resolve(root,'..',dir,file))
function read(dir){
 const [head,...rows]=get(dir,'shift.csv').toString().trim().split(/\r?\n/)
 const cols=head.split(',')
 return rows.map(line=>Object.fromEntries(line.split(',').map((c,i)=>[cols[i],c])))
}
const rows=read(name)
let bends=0,pivots=0,longest=0,free=0,ticks=0
for(const [i,r] of rows.entries()){
 const prev=rows[i-1]
 if(r.clip==='turn'){
   if(!ticks)pivots++
   ticks++
   if(r.held==='1')longest=Math.max(longest,ticks)
   else free=Math.max(free,ticks)
   if(ticks>1){
     assert.equal(r.x,prev.x)
     assert.equal(r.y,prev.y)
     assert.equal(+r.pose,+prev.pose+1)
   }
 }else ticks=0
 if(prev&&+prev.heading>=0&&+r.heading>=0&&r.heading!==prev.heading){
   assert(/Turn|_-1$/.test(r.server_pose),'unanimated reversal at '+i)
   assert(!/_\d+$/.test(prev.server_pose)||prev.server_pose.includes('Turn'),'skipped start at '+i)
   bends++
 }
}
console.log({pivots,bends,longest,free})
assert(longest<=8&&free<=3&&pivots>0&&bends>0)
function crop(dir,n,x,y,w,h){
 const data=PNG.sync.read(get(dir,'frame'+String(n).padStart(5,'0')+'.png')).data
 const d=px(w,h)
 for(let v=0;v<h;v++)for(let u=0;u<w;u++)d.p(u,v,data.readUIntBE(4*((y+v)*512+x+u),3))
 return d
}
const sheet=canvas(1152,544)
sheet.rect(0,0,1152,544,'#f9eed8')
for(const [i,dir] of ['DiningGrid',name].entries()){
 const x=i*576+12
 sheet.label(i?'调整后   /   壁架下留出过道':'调整前   /   前后柜台挤在一起',x,25,20,'#1d4543',true)
 sheet.draw(crop(dir,48,203,49,184,100),x,46,3)
 sheet.label(i?'沿过道保持朝向':'行走中突然从背面切到正面',x,371,18,'#1d4543',true)
 const n=i?798:846
 for(let k=0;k<4;k++){
   sheet.draw(crop(dir,n+k-1,266,143,68,66),x+k*139,396,2)
 }
}
sheet.save('../'+name+'-TurnReview.png')
