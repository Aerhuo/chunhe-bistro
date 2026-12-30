'use strict'
// Read the same atlas and registration data used by the running restaurant.
const {canvas,px,blit,meta,assert}=require('../kit/core.cjs')
const names=['柜门朝右下','柜门朝左下','背板朝右下','背板朝左下']
const where=['窗边过道','大厅中央','长桌旁','左桌旁']
const color='#143838',gold='#ffdb9d',light='#fcf3dd',teal='#91e3c2'
const four=canvas(1152,378)
four.rect(0,0,1152,378,color)
four.label('三格长边柜',25,32,26,light,true)
four.label('花瓶、猫和碗随柜体旋转',1126,32,18,teal,false,'right')
const art=meta._meta.sideboard
const slots=['flowers','cat0','sideboardDishes']
for(let i=0;i<4;i++){
 const cell=px(112,88)
 const [u,v]=art.fronts[(i+1)%4]
 const order=u+v>0?[0,1,2]:[2,1,0]
 for(const j of order){
   const x=56+(j-1)*(u-v)*26,y=60+(j-1)*(u+v)*13
   const key='sideboard_'+i+'_'+j
   assert(meta[key])
   blit(cell,key,x,y)
   blit(cell,slots[j],x,y-art.height)
 }
 const left=12+285*i
 four.rect(left,66,272,236,'#f5e6c5')
 four.draw(cell,left+24,96,2)
 four.label('0'+(i+1),left+10,338,20,teal,true)
 four.label(names[i],left+136,338,20,light,true,'center')
}
four.save('../SideboardViews.png')
for(let row=0;row<2;row++){
 const banner=canvas(1536,60)
 banner.rect(0,0,1536,60,color)
 for(let col=0;col<2;col++){
   const id=row*2+col,x=col*768
   banner.label('0'+(id+1),x+20,30,23,teal,true)
   banner.label(names[id],x+84,30,24,light,true)
   banner.label(where[id],x+744,30,22,gold,false,'right')
 }
 banner.save('../SideboardLabel'+row+'.png')
}
