'use strict'
// Each component is registered in restaurant world space. Transparent margins
// are removed by the level builder, preserving the local anchor.
const pixels=require('../art/pixels.cjs')
const surface=()=>pixels(512,336)
const {project:P,counter,kitchen}=require('../riverside/world.js')
const ink='k1', deep='k2', brown='w2', honey='w6', milk='b7'

function tools(d){
 const {box,rr,p,dots,bars,el,poly,line}=d
 const tile=(u,v,a,b,z,c)=>poly(c,...P(u,v,z),...P(a,v,z),...P(a,b,z),...P(u,b,z))
 const wall=(u,v,a,b,z,t,c)=>poly(c,...P(u,v,z),...P(a,b,z),...P(a,b,t),...P(u,v,t))
 function block(u,v,a,b,z,t,top,left,right){
   wall(u,b,a,b,z,t,left);wall(a,v,a,b,z,t,right)
   tile(u,v,a,b,t,top)
 }
 function urn(x,y,c,slim=false){
   const r=slim?2:3
   el(x+1,y,r+1,1,brown)
   rr(x-r,y-7,x+r,y,ink,1)
   box(x-r+1,y-6,x+r-1,y-1,c)
   box(x-1,y-10,x+1,y-7,ink)
   box(x,y-9,x,y-7,c)
   bars('w5',x-1,y-10,x+1)
   box(x-r+1,y-4,x+r-1,y-3,'b6')
   p(x-r+1,y-6,'b8');p(x,y-3,'r3')
 }
 function bowls(x,y,n){
   el(x+1,y,8,2,brown)
   for(let i=0;i<n;i++){
     const b=y-i*3
     rr(x-6,b-4,x+6,b,'t0',2)
     rr(x-5,b-4,x+5,b-1,'t5')
     bars(milk,x-4,b-2,x,x-3,b-1,x-2)
   }
   const t=y-n*3-1
   el(x,t,6,2,'t0')
   el(x,t,5,1,milk);bars('b4',x-3,t-1,x+2)
   p(x-3,t,'b8')
 }
 function cabinet(u,v,a,b,t,front){
   const edge=t-4
   tile(u+1,v+2,a+4,b+5,0,'b66037')
   tile(u+2,v+2,a+2,b+3,0,'934032')
   block(u+1,v+1,a-1,b-1,0,edge,'k2','k2','k1')
   block(u,v,a,b,2,edge,'w3',front?'t1':'w3',front?'t0':'w1')
   for(let i=0;i<6;i++){
     const x=u+1+Math.floor(i*(a-u-1)/6),end=u-1+Math.floor((i+1)*(a-u-1)/6)
     const face=(start,stop,z,Z,c)=>wall(start,b,stop,b,z,Z,c)
     face(x,end,3,edge-1,front?'t0':'w1')
     face(x+1,end-1,4,edge-2,front?'t3':'w5')
     face(x+2,end-2,5,edge-3,front?'t1':'w2')
     face(x+3,end-3,5,edge-4,front?'t2':'w3')
     face(x+3,end-4,6,6,front?'t3':'w4')
     face(x,end,edge-1,edge-1,front?'t1':brown)
     const h=(x+end)>>1
     face(h-3,h+3,edge-7,edge-5,ink)
     face(h-2,h+2,edge-6,edge-5,'w6')
     face(h-2,h+1,edge-5,edge-5,'w8')
   }
   wall(a,v+2,a,b-2,4,edge-2,front?'t2':'w2')
   wall(a,v+3,a,b-3,5,edge-3,front?'t1':'w1')
   block(u,v,a,b,edge,t,deep,deep,ink)
   block(u,v,a,b,edge+1,t-1,'w7','w4','w3')
   wall(u,b,a,b,t-2,t-2,'w6')
   tile(u,v,a,b,t,brown)
   tile(u+1,v+1,a-1,b-1,t,'w7')
   tile(u+2,v+2,a-2,b-2,t,front?'f6':'w6')
   for(let j=v+6;j<=b-5;j+=6){
     line('f5',...P(u+2,j,t),...P(a-2,j,t))
     for(let i=u+6;i<a-19;i+=23){
       line('w7',...P(i,j+1,t),...P(i+9,j+1,t))
       line('w7',...P(i+15,j-3,t),...P(i+18,j-3,t))
     }
   }
   line('w8',...P(u+1,b-1,t),...P(a-1,b-1,t))
   line('w8',...P(u+1,v+1,t),...P(u+1,b-1,t))
 }
 return {tile,block,wall,urn,bowls,cabinet}
}

module.exports=function(){
 const back=[],pass=[]
 function layer(group,id,name,draw,kind='prop'){
   const d=surface()
   draw({...d,...tools(d)})
   group.push({id:'k_'+id,name,d,kind})
 }
 layer(back,'shelf','木搁架',({line,tile,block,wall})=>{
   for(const u of [20,64,125]){
     wall(u,6,u+3,6,36,44,brown)
     line('w5',...P(u+1,6,36),...P(u+1,11,44))
   }
   block(15,5,136,12,43,46,'w7',deep,ink)
   wall(15,12,136,12,45,45,'w4')
   tile(16,6,135,11,46,'f6')
 },'base')
 for(const [i,c] of [[20,'t3'],[27,'r3'],[35,'w3'],[43,'g4']]){
 layer(back,'jar_'+i,'调料瓶'+i,({urn})=>{
   urn(...P(i,9,46),c,i%2===0)
 })
 }
 layer(back,'stack_a','高碗叠',({bowls})=>{
   bowls(...P(60,9,46),3)
 })
 layer(back,'stack_b','矮碗叠',({bowls})=>{
   bowls(...P(74,9,46),2)
 })
 for(const i of [91,100,109]){
 layer(back,'tin_'+i,'调料罐'+i,({rr,bars,box})=>{
     const [x,y]=P(i,9,46)
     rr(x-4,y-8,x+4,y,ink,2);rr(x-3,y-7,x+3,y-1,i===91?'t3':'w3',1)
     box(x-3,y-7,x+1,y-2,i===91?'t4':'w5')
     rr(x-4,y-9,x+4,y-7,deep);bars('w7',x-3,y-8,x+2)
     rr(x-2,y-6,x+1,y-3,'b6');bars('r3',x-1,y-5,x)
 })
 }
 layer(back,'red','红酱瓶',({urn})=>{
   urn(...P(126,9,46),'r2')
 })
 for(const u of [51,66,78,91]){
 layer(back,'tool_'+u,({51:'铁锅',66:'锅铲',78:'漏铲',91:'铜锅'})[u],({el,rr,p,bars,box})=>{
     const [x,y]=P(u,11,43)
     box(x-1,y,x+1,y+9,ink)
     box(x,y+1,x,y+8,'w5');p(x,y+1,'w8')
     if(u===51||u===91){
       const r=u===51?6:5
       el(x,y+12,r,r,ink);el(x,y+12,r-1,r-1,u===51?'b2':'w4')
       el(x,y+12,r-2,r-2,u===51?'b0':'w2')
       bars(u===51?'b5':'w7',x-r+2,y+9,x-r+3,x-1,y+12+r-1,x+1)
     }else{
       rr(x-3,y+8,x+3,y+15,ink,u===66?2:1)
       rr(x-2,y+9,x+2,y+14,'b2')
       box(x-1,y+9,x,y+12,'b5')
       if(u===78)box(x+1,y+11,x+1,y+14,ink)
     }
 })
 }
 layer(back,'prep','备菜柜',({cabinet})=>{
   cabinet(kitchen.u0,kitchen.v0,kitchen.u1,kitchen.v1,kitchen.h,false)
 },'base')
 layer(back,'sauce','酱油瓶',({urn})=>{
   urn(...P(21,15,20),'r2')
 })
 layer(back,'board','砧板',({tile,block})=>{
   block(63,8,89,21,20,22,'w8','w3','w2')
   tile(64,9,88,20,22,'f5')
 })
 layer(back,'knife','菜刀',({line,tile})=>{
   tile(70,11,78,16,22,'b0')
   tile(71,11,78,15,22,'b5')
   line(milk,...P(78,11,22),...P(78,15,22))
   line(ink,...P(65,12,22),...P(71,12,22))
 })
 layer(back,'onion','葱花',({p,bars})=>{
   for(const [x,y] of [[322,108],[325,107],[326,109],[328,108],[321,110]]){
     bars('g3',x,y,x+1);p(x,y-1,'g6')
   }
 })
 layer(back,'crate','菜筐',({block,wall})=>{
   block(96,9,120,20,20,25,'w1',brown,deep)
   for(const z of [21,24])wall(97,20,119,20,z,z,'w6')
 })
 for(const [u,v] of [[102,13],[111,12],[117,15],[106,17]]){
 layer(back,'veg_'+u,(u>110?'番茄':'青菜')+u,({el,p,bars,line})=>{
     const [x,y]=P(u,v,27)
     const red=u>110
     el(x,y,4,4,red?'r0':'g1');el(x,y-1,3,3,red?'r3':'g4')
     el(x-1,y-2,2,1,red?'r5':'g6')
     if(red)bars('g4',x-1,y-4,x+1)
     else line('g5',x+2,y-3,x,y+1,x-2,y+1)
     p(x-2,y-2,'g7')
 })
 }
 layer(back,'stack_c','备菜小碗叠',({bowls})=>{
   bowls(...P(132,14,20),2)
 })
 layer(back,'stack_d','备菜大碗叠',({bowls})=>{
   bowls(...P(146,14,20),3)
 })
 layer(pass,'counter','出餐柜',({cabinet})=>{
   cabinet(counter.u0,counter.v0,counter.u1,counter.v1,counter.h,true)
 },'base')
 layer(pass,'tray','调料托盘',({tile})=>{
   tile(20,52,35,65,22,deep)
   tile(21,53,34,64,22,'w4')
 })
 layer(pass,'chili','辣椒瓶',({urn})=>{
   urn(...P(23,59,22),'r3')
 })
 layer(pass,'herb','香料瓶',({urn})=>{
   urn(...P(31,59,22),'g4')
 })
 layer(pass,'hob','铁炉',({el,bars,tile})=>{
   tile(39,50,73,68,22,'b0')
   tile(41,51,71,67,22,'b1')
   const [x,y]=P(55,59,22)
   el(x,y,13,6,ink);el(x,y,11,5,'b0');el(x,y,9,4,'r1')
   bars('b3',x-10,y+3,x-8,x+1,y+5,x+5)
 })
 layer(pass,'stack_e','出餐大碗叠',({bowls})=>{
   bowls(...P(80,58,22),3)
 })
 layer(pass,'stack_f','出餐小碗叠',({bowls})=>{
   bowls(...P(91,62,22),2)
 })
 layer(pass,'towel','条纹布巾',({line,tile,wall})=>{
   tile(97,53,104,65,22,'w3')
   tile(97,53,104,65,23,milk)
   line('r3',...P(97,63,23),...P(104,63,23))
   wall(96,69,104,69,13,21,'b5')
   wall(96,69,104,69,18,18,'r2')
   tile(96,64,104,69,23,'b6')
 })
 layer(pass,'steamer','竹蒸笼',({el,rr,p,bars,box})=>{
   const [u,v]=P(146,59,22)
   el(u+1,v,11,5,'w3')
   for(let j=0;j<2;j++){
     const Y=v-3-j*6
     el(u,Y,10,4,deep);box(u-10,Y-5,u+10,Y,deep)
     el(u,Y-1,9,4,'w4');box(u-9,Y-5,u+9,Y-1,'w4')
     for(let a=-8;a<=8;a+=4){
       const t=Y-1-(Math.abs(a)>>2)
       box(u+a-1,t-3,u+a+1,t+1,a<4?'w6':'w5')
       p(u+a,t-2,'w7')
     }
   }
   el(u,v-13,11,5,deep);el(u,v-13,10,4,'w6');el(u,v-13,8,3,brown)
   for(let [a,b] of [[0,-15],[-5,-13],[4,-12]]){
     rr(u+a-4,v+b-4,u+a+4,v+b+1,'w2',2)
     rr(u+a-3,v+b-4,u+a+3,v+b,'b5',2)
     rr(u+a-3,v+b-4,u+a+2,v+b-1,milk)
     p(u+a,v+b-4,'w7');p(u+a-1,v+b-3,'b8')
   }
   bars('w7',u-6,v-10,u+6,u-8,v-11,u-7,u+7,v-11,u+8)
 })
 return {back,pass}
}
