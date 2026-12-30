'use strict'
const px=require('../art/pixels.cjs')
const assert=require('node:assert/strict')
const {metrics}=require('./interaction.cjs')
const {board,trayFoot}=require('./waitress_art.cjs')

// Reserve an inset socket on the worktop, measured in local floor units.
// The centre of the meal remains at (0,0). The plunger has no lateral travel.
const socket={u:10,v:-8}
const x=socket.u-socket.v,y=(socket.u+socket.v)/2
const base=[[-1,1],[-3,3],[-1,1]]
const tray=board()
for(const [j,[a,b]] of base.entries())for(let i=a;i<=b;i++){
 const u=socket.u+i/2+j-1,v=socket.v-i/2+j-1
 assert(Math.abs(u)<metrics.side/2&&Math.abs(v)<metrics.depth/2,'Bell foot outside worktop')
}
assert(x-3>tray.w-1-trayFoot[0],'Bell intrudes on serving area')
function register(add){
 for(let i=0;i<16;i++){
   const d=px(15,16),c=7,h=13
   // Recessed bronze base, ivory highlight, and a sprung push button.
   for(const [j,[a,b]] of base.entries())d.bars('472635',c+a,h+j-1,c+b)
   d.bars('63303a',c-2,h,c+2)
   d.rr(c-3,h-3,c+3,h-1,'412432',1)
   d.rr(c-2,h-5,c+2,h-2,'412432',1)
   const push=i<3?1:0
   d.bars('402234',c-1,h-7+push,c+1,c,h-6+push,c)
   d.p(c,h-6+push,'be6429')
   d.bars('dd6d21',c-1,h-4,c+1,c-2,h-3,c+2,c-2,h-2,c+2)
   d.p(c+2,h-2,'a93a20')
   d.bars('ffbd3d',c-1,h-4,c+1,c-1,h-3,c,c-2,h-1,c+2)
   d.bars('fff7b4',c-1,h-3,c-1,c-2,h-1,c-1)
   if(i>0&&i<10){
     const k=Math.floor((i-1)/4)
     d.line('fffee3',c+3+k,h-6-k,c+4+k,h-7-k)
     d.line('fff7a6',c-3-k,h-6-k,c-4-k,h-7-k)
     d.bars('fff9bd',c,h-10-k,c,c,h-9-k,c)
   }
   add('passBell'+i,d,c-x,h-y)
 }
}
register.socket=socket
module.exports=register
