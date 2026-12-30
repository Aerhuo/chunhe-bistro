'use strict'
// Both columns are crops of actual frames, with fixed camera positions per shot.
const {fs,root,path,canvas,px,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const names=['CellCenter','ArmShift']
const shots=[
 ['拿单与收单',853,879,59,266,92],
 ['从架上取碗',108,108,45,290,107],
 ['放下托盘',288,296,42,367,146],
 ['服务员递餐',493,506,42,162,190],
 ['清洗餐碗',1998,2045,48,238,81]
]
function art(id,n,x,y,w,h){
 const img=PNG.sync.read(fs.readFileSync(path.join(root,'..',names[id],'frame'+String(n).padStart(5,'0')+'.png')))
 const d=px(w,h)
 for(let v=0;v<h;v++)for(let u=0;u<w;u++)d.p(u,v,img.data.readUIntBE(((v+y-h/2)*img.width+u+x-w/2)*4,3))
 return d
}
const page=canvas(1224,484)
const bg='#123335',warm='#ffdfab',mint='#84ead2'
page.rect(0,0,1224,484,bg)
for(let j=0;j<2;j++){
 page.label(j?'修改后':'修改前',22,127+j*219,20,j?mint:warm,true)
 for(let i=0;i<4;i++){
   const x=122+274*i
   if(!j)page.label(['伸手取单','拿起纸条','看单','收回手'][i],x+132,26,18,'#fff3dc',true,'center')
   page.draw(art(j,[[857,869,882,901],[882,890,899,918]][j][i],267,93,66,52),x,48+j*219,4)
 }
}
page.save('../ArmShift-Ticket.png')
let frame=0
for(const [name,before,after,count,x,y] of shots){
 for(let n=0;n<count;n++){
   const v=canvas(1344,608)
   v.rect(0,0,1344,608,bg)
   v.label(name,24,34,24,'#fff3dc',true)
   v.label('Godot 实机局部    /    0.5 ×',1320,34,19,mint,false,'right')
   for(const col of [0,1]){
     const start=col?after:before
     const dx=20+col*664
     v.draw(art(col,start+n,x,y,92,68),dx,68,7)
     v.label(col?'修改后':'修改前',dx,575,21,col?mint:warm,true)
     v.label(((start+n)/25).toFixed(2)+' s',dx+644,575,18,'#e1e8db',false,'right')
   }
   v.save('../ArmShift-Compare/frame'+String(frame++).padStart(4,'0')+'.png')
 }
}
console.log(frame,'comparison frames')
