'use strict'
const {px}=require('./iso.cjs')
const house=require('./house.cjs'),water=require('./garden.cjs'),kitchen=require('./kitchen.cjs')
const decor=require('./decor.cjs'),props=require('./props.cjs'),server=require('./server.cjs')
const diner=require('./diners.cjs'),steam=require('./steam.cjs'),{compose}=require('./play.js')
const turn=require('./turn.cjs'),world=require('./world.js')
function library({plantShadows=true}={}){
 const images={}
 function add(name,d,cx=0,cy=0,grip=null){
   let x=d.w,y=d.h,r=-1,b=-1
   for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)if(d.a[j*d.w+i]){
     x=Math.min(x,i);y=Math.min(y,j);r=Math.max(r,i);b=Math.max(b,j)
   }
   if(r<0)throw Error('Empty sprite '+name)
   const w=r-x+1,h=b-y+1
   images[name]={sprite:d.crop(x,y,w,h),dx:x-cx,dy:y-cy,w,h,grip}
 }
 const base=house.base()
 const shade=(x,y,w,h,c)=>base.el(x,y,w,h,c)
 if(plantShadows)for(const {origin} of world.plants){
   const [x,y]=world.screen(origin)
   shade(x+2,y-1,12,4,'c87644');shade(x,y-1,8,3,'9b4c38')
 }
 add('garden',water.garden());add('base',base);add('walls',house.walls())
 add('jetty',house.frontStep());add('rail',house.rail());add('cabinet',props.cabinet())
 add('back',kitchen.back());add('pass',kitchen.pass())
 for(let i=0;i<24;i++){
   add('chef'+i,kitchen.chef(i));add('steam'+i,steam(i),12,31)
 }
 for(let i=0;i<8;i++){
   add('lamp'+i,decor.lantern(i),13,0)
   add('fish'+i,water.koi(i),16,10);add('glint'+i,water.shimmer(i),16,6)
 }
 for(let i=0;i<16;i++)add('cat'+i,decor.cat(i),15,17)
 for(const key of ['bamboo','orange','flowers']){
   const d=decor[key]()
   add(key,d,Math.floor(d.w/2),d.h-1)
 }
 for(let k=0;k<3;k++){
   add('bowl'+k,props.bowl(k),10,13)
   for(const key of ['table','foot','seat'])add(key+k,props.diningLayer(key,k),64,64)
   for(let n=-1;n<24;n++){
     const {body,front}=diner(k,n)
     add('guest'+k+'_'+n,body,48,62);add('hands'+k+'_'+n,front,48,62)
   }
 }
 const shadow=px(29,11)
 shadow.el(14,5,13,4,'cf8147');shadow.el(14,5,9,3,'b76139')
 add('shadow',shadow,14,5)
 const saucer=px(17,7);saucer.el(8,3,8,3,'b3623d');add('saucer',saucer,8,4)
 for(const [name,count] of Object.entries({tableServe:16,counterServe:16,walk:8,back:8,carry:8,backCarry:8,turn:6,pivot:12,rotate:4,rotateFull:4})){
   for(let n=0;n<count;n++){
     const {image,grip,overlay}=name.startsWith('rotate')?turn(name==='rotateFull',n):server(name,n)
     add(name+n,image,48,62,grip)
     if(overlay)add('reach'+name+n,overlay,48,62)
   }
 }
 return images
}
function renderer(images=library()){
 return t=>{
   const d=px(512,336)
   compose(t,images,(name,x=0,y=0,flip=false)=>{
     const {sprite,w,dx,dy}=images[name]
     d.blit(sprite,x+(flip?1-w-dx:dx),y+dy,flip)
   })
   return d
 }
}
module.exports={library,renderer}
