'use strict'
// Grid registration lives in the atlas, never in the painter's draw calls.
// A wall panel owns a non-overlapping strip, including the roof above it.
const {px,P}=require('./iso.cjs')
const house=require('./house.cjs'),props=require('./props.cjs'),tiles=require('./tiles.cjs')
module.exports=function registerMap(register,frame){
 const anchor=(u,v)=>P(28+26*u,58+26*v)
 const parts=[]
 function part(key,d,u,v,layer,x=0,y=0){
   const [cx,cy]=anchor(u,v)
   register(key,d,cx-x,cy-y)
   parts.push({key,u,v,layer})
 }
 // Use the same half-open diamonds as the interior. Forest and distant
 // masonry stay together as a backdrop, with no collision or plant art.
 const view=require('./view.cjs'),{x:ox,y:oy,width,height}=view
 const garden=require('./garden.cjs'),bank=garden.garden(false,view)
 register('nearTrees',garden.garden(false,view,true),ox,oy)
 for(const key of ['lotus','reeds','lily'])register(key,garden.pondPlant(key),27,32)
 for(let v=-3;v<=14;v++)for(let u=-1;u<=14;u++){
   if(u>=0&&u<8&&v>=-2&&v<7 || u===5&&v>=7)continue
   const [cx,cy]=anchor(u,v)
   if(cx+ox+26<=0||cx+ox-26>=width||cy+oy-13>=height)continue
   const tile=px(52,26)
   for(let j=-13;j<13;j++)for(let i=-26;i<26;i++){
     const a=j+Math.ceil(i/2),b=a-i
     if(a< -13||b< -13||a>=13||b>=13)continue
     const x=cx+i+ox,y=cy+j+oy
     if(x<0||x>=width||y<0||y>=height)continue
     const index=y*bank.w+x
     tile.a[(j+13)*52+i+26]=bank.a[index];bank.a[index]=0
   }
   if(tile.a.some(Boolean))part('pond_'+u+'_'+v,tile,u,v,'pond',cx-26,cy-13)
 }
 part('shore',bank,0,0,'bank',-ox,-oy)
 const rim=px(512,336)
 rim.blit(frame.sprite,frame.dx,frame.dy)
 tiles.takeBridge(rim)
 const bridge=house.frontStep('deck',view)
 part('floorEdge',rim,0,0,'base')
 // Split by longitudinal ground coordinate. The bridge is a single
 // walkable lane with shoulders and an independent railing on each side.
 const sections=new Map()
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const color=bridge.get(i,j)
   if(!color)continue
   const x=i-ox,y=j-oy
   const v=Math.max(7,Math.floor((y-80-Math.floor((x-256)/2)-58+13)/26))
   if(!sections.has(v))sections.set(v,px(width,height))
   sections.get(v).p(i,j,color)
 }
 for(const [v,img] of sections)part('boardwalk'+v,img,5,v,'base',-ox,-oy)
 const wall=house.walls(14)
 for(let v=-2;v<=6;v++){
   const left=v===6?0:270-26*(v+3),right=270-26*(v+2)
   part('windowPanel'+(v+2),wall.crop(left,0,right-left,336),0,v,'window',left)
 }
 for(let u=0;u<8;u++){
   const left=270+26*u,right=u===7?512:left+26
   part('rearPanel'+u,wall.crop(left,0,right-left,336),u,-2,'rear',left)
 }
 part('backFence',house.rail('rear'),0,6,'behind')
 part('bridgePost',house.frontStep('railOnly',view),5,7,'behind',-ox,-oy)
 part('shopFlag',house.frontStep('flag'),5,8,'behind')
 part('frontFence',house.rail('front'),7,6,'front')
 part('bridgeFront',house.frontStep('front',view),5,7,'front',-ox,-oy)
 register('sideboardBody',props.cabinet('bare'),...P(18,122))
 register('sideboardDishes',props.cabinet('dishes'),...P(18,149,22))
 register('spiceRack',require('./kitchen.cjs').back('storage'),anchor(0,-2)[0]-14,anchor(0,-2)[1]+7)
 return {first:[28,58],side:26,door:[5,6],parts}
}
