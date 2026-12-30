'use strict'
const px=require('../art/pixels.cjs')
const assert=require('node:assert/strict')
const {metrics}=require('./interaction.cjs')
const {board,trayFoot}=require('./waitress_art.cjs')
const ink='432334'
const post=18,height=28
const hook=[-10,-height-4]
function frame(){
 const d=px(51,49),x=25,y=43
 for(const s of [-1,1]){
   // Opposite corner sockets. Keep the two entrance edges open for service.
   const u=s*10,v=-s*8
   assert(Math.abs(u)+1<metrics.side/2&&Math.abs(v)+1<metrics.depth/2)
   assert(post-2>board().w-1-trayFoot[0])
   const a=x+s*post,b=y+s
   d.el(a,b,2,1,ink)
   d.box(a-1,b-height,a+1,b-1,ink)
   d.box(a,b-height,a,b-1,'bf5e2a')
   d.box(a,b-height+2,a,b-height+7,'e8964d')
   d.bars('fbb65c',a-1,b-1,a+1,a,b-3,a,a,b-height+4,a)
   d.p(a-1,b-1,'fff0ac')
 }
 // The timber follows the two rear edges of the isometric cabinet.
 const z=y-height
 for(let i=0;i<=4;i++){
   const col=[ink,'88402b','d87739','ffd076',ink][i]
   d.line(col,x-post-1,z-1-i,x-2,z-9-i,x+post+1,z+1-i)
 }
 for(const s of [-1,1]){
   const a=x+s*post,b=z+s
   d.rr(a-2,b-4,a+2,b,ink)
   d.box(a-1,b-3,a+1,b-1,'af522e')
   d.bars('f9b553',a-1,b-3,a+1)
   d.p(a,b-2,'ffdf8a')
 }
 return d
}
function sideFrame(){
 const d=px(51,49),x=25,y=43
 // Along the left edge, not across the chef's approach. The back foot
 // projects above the tray and sits behind the dish.
 const u=-10,z=26
 for(const v of [8,-8]){
   const a=x+u-v,b=y+(u+v)/2
   assert(Math.abs(u)+1<metrics.side/2&&Math.abs(v)+1<metrics.depth/2)
   d.el(a,b,2,1,ink)
   d.box(a-1,b-z,a+1,b-1,ink)
   d.box(a,b-z,a,b-1,'bf5e2a')
   d.box(a,b-z+2,a,b-z+7,'e8964d')
   d.bars('fbb65c',a-1,b-1,a+1,a,b-3,a,a,b-z+4,a)
   d.p(a-1,b-1,'fff0ac')
 }
 for(let j=0;j<=4;j++){
   d.line([ink,'88402b','d87739','ffd076',ink][j],x-20,y-z-j,x,y-z-10-j)
 }
 for(const v of [8,-8]){
   const a=x+u-v,b=y+(u+v)/2-z
   d.rr(a-2,b-4,a+2,b,ink)
   d.box(a-1,b-3,a+1,b-1,'af522e')
   d.bars('f9b553',a-1,b-3,a+1)
   d.p(a,b-2,'ffdf8a')
 }
 return d
}
function bracket(){
 const d=px(32,28)
 // Backplate and projecting arm on the kitchen wall.
 d.poly('914430',13,2,24,7,24,20,13,15)
 d.poly(ink,12,1,23,6,23,19,12,14)
 d.poly('ba6536',13,3,22,7,22,17,13,13)
 d.poly('713334',14,5,21,8,21,15,14,12)
 d.line('f4ab57',13,3,22,7)
 d.line(ink,17,11,12,8,8,6,8,10)
 d.line(ink,18,10,10,5,7,6,7,10)
 d.line('ffbf57',17,10,10,6,8,7)
 d.dots('ffe5a1',20,9,20,14,14,6)
 return d
}
function hanging(n,limit=3){
 const d=px(27,22),x=13,y=5
 const swing=[0,-1,-2,-3,-2,0,2,3,2,1,0,-1,-2,-1,0,1,1,0,0,0][n]
 const sway=Math.max(-limit,Math.min(limit,swing))
 const s=Math.sign(sway),h=+(Math.abs(sway)>1)
 const a=x+s,b=x+sway,t=y+10-h
 // Each row rotates about the ring. The clapper trails the bell.
 d.line(ink,x,y-1,x,y+2,a,y+3)
 d.p(x,y+1,'ffda78')
 const clapper=b-s
 d.rr(clapper-1,t,clapper+1,t+3,ink)
 d.bars('ffb934',clapper,t+1,clapper,clapper,t+2,clapper)
 for(let j=0;j<9;j++){
   const c=x+Math.round(sway*(j+1)/9),r=[1,2,3,4,4,4,5,6,5][j]
   for(let u=-r;u<=r;u++){
     const row=t-8+j+Math.round(sway*u/14)
     let col=ink
     if(j>0&&j<8&&Math.abs(u)<r){
       col=j===7?'ffca53':u>=r-2?'b14b24':u>0?'e47b22':'ffb92f'
       if(j===6)col='913627'
       if(u===-2&&j>=3&&j<=5||j===2&&u===-1||j===7&&u<0)col='fff6ad'
     }
     d.p(c+u,row,col)
   }
 }
 d.bars('9a2831',a-1,y+2,a+1)
 d.p(a-1,y+2,'f94b32')
 if(n>0&&n<12){
   const k=Math.floor((n-1)%6/3)
   for(const dir of [-1,1]){
     const c=b+dir*(7+k),m=y+4+k
     d.line('b85423',c,m,c+dir*2,m-2)
     d.line('fff6af',c,m-1,c+dir*2,m-3)
     d.line('fff6af',c+dir,m+2,c+dir*3,m+2)
   }
 }
 return d
}
module.exports=function register(add){
 add('passArch',frame(),25,43)
 add('passSideFrame',sideFrame(),25,43)
 add('bellBracket',bracket(),8,10)
 for(let n=0;n<20;n++){
   add('hangBell'+n,hanging(n),13,5)
   add('shortBell'+n,hanging(n,2),13,5)
 }
}
module.exports.hook=hook
module.exports.sideHook=[-10,-31]
