'use strict'
const {px,P,iso}=require('./iso.cjs')
const house=require('./house.cjs')

// Keep the sprite's registration relative to the original room after cropping.
function trim(name,d,x0=0,x1=d.w){
 let x=x1,y=d.h,r=-1,b=-1
 for(let j=0;j<d.h;j++)for(let i=x0;i<x1;i++){
   if(!d.get(i,j))continue
   x=Math.min(x,i);y=Math.min(y,j);r=Math.max(r,i);b=Math.max(b,j)
 }
 if(r<0)throw Error('Empty room layer '+name)
 return {name,image:d.crop(x,y,r-x+1,b-y+1),x,y}
}

// The first plank crosses the floor rim. Use its actual projected outline,
// including the gaps between planks, rather than matching paint colors.
function takeBridge(base){
 const mask=px(base.w,base.h),{block,rule}=iso(mask)
 block(130,224,55,191,-9,8,1,1,1)
 for(let v=224;v<415;v+=8){
   block(130,v,55,7,-2,2,1,1,1)
   rule(1,130,v,0,185,v)
 }
 for(let i=0;i<mask.a.length;i++)if(mask.a[i]){
   mask.a[i]=base.a[i]
   base.a[i]=0
 }
 return trim('bridge',mask)
}

function tiles(){
 const base=house.base(),bridge=takeBridge(base),walls=house.walls(),floor=[]
 for(let v=0;v<7;v++)for(let u=0;u<7;u++){
   const [cx,y]=P(32*u,32*v),x=cx-32,image=px(64,32)
   // Each row owns a half-open span. Adjacent rows of diamonds meet on
   // complementary 2,6,...,62 pixel runs, including across the bridge seam.
   for(let j=0;j<32;j++){
     const half=1+2*Math.min(j,31-j)
     for(let i=32-half;i<32+half;i++){
       const index=(y+j)*base.w+x+i
       image.a[j*64+i]=base.a[index]||0xe09053
       base.a[index]=0
     }
   }
   floor.push({name:'floor'+u+'_'+v,image,x,y})
 }
 const parts=[trim('foundation',base),...floor,bridge]
 // Keep the central post whole. One strip moves by (±32,16) on screen.
 const [center]=P(0,0),left=center-8,right=center+8
 for(let i=0;i<7;i++){
   parts.push(trim('wallLeft'+i,walls,left-32*(i+1),left-32*i))
   parts.push(trim('wallRight'+i,walls,right+32*i,right+32*(i+1)))
 }
 parts.push(trim('wallCorner',walls,left,right))
 return parts
}

// Registration is the bottom center, matching the pots in decor.cjs.
function planter(){
 const d=px(40,43),{line,pic,el}=d
 const project=(u,v,z=0)=>[20+u-v,26+Math.floor((u+v)/2)-z]
 const {block,front,side,top,rule}=iso(d,project)
 block(0,0,16,16,0,2,'w1','w0','k1')
 block(1,1,14,14,2,10,'w2','w1','k2')
 for(let t=1;t<15;t+=4){
   front(t,15,2,2,8,'w4');front(t,15,0,3,6,'f5')
   side(15,t,2,2,8,'w2');side(15,t,0,3,6,'w3')
 }
 front(0,16,16,2,2,'w3');side(16,0,16,2,2,'w1')
 rule('f5',0,16,4,16,16);rule('w3',16,0,4,16,16)
 block(0,0,16,16,10,3,'f6','w3','w1')
 rule('w8',0,16,13,16,16);rule('f5',16,0,13,16,16)
 top(2,2,12,12,13,'h1')
 for(const t of [2,13]){
   d.p(...project(t,16,11),'w8')
   d.p(...project(16,t,11),'w6')
 }
 for(const [x,y] of [[8,14],[13,8],[21,5],[30,10],[34,16],[26,15]]){
   line('g0',20,22,x,y)
   line('g4',19,19,x-1,y)
 }
 el(20,17,10,5,'g0');el(20,14,8,5,'g2')
 const leaf='hha..../haaab../.aaabb./..aabb./....bbb'
 for(const [x,y,f,t] of [[4,13,0,3],[7,9,0,4],[11,12,0,2],[13,6,0,4],
   [19,7,1,3],[24,8,1,4],[26,13,1,3],[29,16,1,2],[9,17,0,3],[14,15,0,4],
   [20,15,1,3],[23,19,1,2],[15,20,0,3],[19,19,1,4]]){
   pic(x,y,leaf,{h:'g'+(t+2),a:'g'+t,b:'g'+(t-2)},f)
 }
 const bloom='..hh.../..haa../hhaahh./hayyaas/.ayaas./.aahas./..ss...'
 for(const [x,y,red] of [[12,8,1],[21,5,0],[29,11,1],[9,15,0],[18,13,1],[25,17,0]]){
   pic(x-3,y-3,bloom,red?{h:'v5',a:'v3',s:'v1',y:'w8'}:{h:'c8',a:'c6',s:'f4',y:'r5'})
 }
 return d
}

// Preserve the existing light and continuous grain when the room is split.
// Sample each pixel once, using the floor painter's inverse projection.
// The bridge and perimeter stay on the foundation outside the usable wood.
function foundation(base){
 const rim=px(512,336)
 rim.blit(base.sprite,base.dx,base.dy)
 // Extend the foundation to the new rear wall, keeping the original
 // front threshold, tables and bridge on their existing coordinates.
 const {block,top}=iso(rim)
 block(0,-14,224,14,-12,12,'e09053','d5753e','612f30')
 top(0,-13,224,12,0,'de985c')
 return rim
}
function registerGround(register,base){
 const rim=foundation(base)
 for(let v=-2;v<=6;v++)for(let u=0;u<8;u++){
   const [cx,cy]=P(28+26*u,58+26*v),part=px(52,26)
   for(let j=-13;j<13;j++)for(let i=-26;i<26;i++){
     const a=j+Math.ceil(i/2),b=a-i
     if(a< -13||b< -13||a>=13||b>=13||58+26*v+b>222)continue
     const index=(cy+j)*rim.w+cx+i
     part.a[(j+13)*52+i+26]=rim.a[index]
     rim.a[index]=0
   }
   register('ground_'+u+'_'+v,part,26,13)
 }
 register('groundFrame',rim)
}
module.exports={tiles,planter,registerGround,foundation,takeBridge}
