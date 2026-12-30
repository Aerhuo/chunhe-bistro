'use strict'
const {px,P}=require('./iso.cjs')

// Centre of the wash stroke, on the same 2:1 plane as the counter boards.
const [cx,cy]=P(23,57,22)
const ax=26,ay=24
const half=require('./interaction.cjs').metrics.depth/2-1
const layer=()=>px(52,38)
function at(u,v){
 const [x,y]=P(u,v,22)
 return [x-cx+ax,y-cy+ay]
}

function basin(){
 const d=layer()
 // A narrow timber rebate surrounds the rolled enamel. The two back
 // walls descend into shadow, leaving the front edge flush with the wood.
 // Sample the four edges in counter coordinates. Adjacent outlines share
 // exactly the same stair steps, including where they round the corners.
 const edge=['733037','e68748','2a4753','fff6d9','8fc8be']
 for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){
   const u=23+y-ay+(x-ax)/2,v=57+y-ay-(x-ax)/2
   const a=Math.min(u-12,34-u),b=half-Math.abs(v-57)
   const i=Math.floor(Math.min(a,b,(a+b-3)/1.7))
   if(i<0)continue
   const back=Math.min(u-12,v-57+half)
   const c=i<5?edge[i]:back<6?'26536a':back<7?'327e8a':'52adac'
   d.p(x,y,c)
 }
 d.line('72d3c0',...at(18,60),...at(26,60),...at(28,58))
 d.bars('b1edcf',17,21,19,22,23,26,31,25,34,28,27,30)
 d.dots('fffcee',18,22,24,21,30,24,33,26,24,25)

 // Copper gooseneck, bolted to the far left corner.
 const [x,y]=at(14,56)
 d.el(x,y,4,2,'693343')
 d.el(x,y-1,3,1,'f39c4d')
 d.bars('ffe59b',x-2,y-1,x)
 d.pic(x-2,y-12,[
   '...kkkkkk',
   '..kgggggbk',
   '.kghhbbggbk',
   '.khbkkkbhbk',
   '.kgbk..kkkk',
   '.kgbk..kggk',
   '.kgbk..kkkk',
   'kkgbkk',
   'kghggk',
   'kkbbkk',
   '.khbk',
   '.kgbk',
   '..kk'
 ].join('/'),{k:'512c38',g:'f4a34b',h:'fff3ae',b:'ad5136'})
 return d
}

function foam(n){
 const d=layer()
 const wave=Math.round(2*Math.sin(n*Math.PI/6))
 // Ripples follow the bowl's foot. Leave its centre clear for the hands.
 d.bars('338893',18+wave,25,23+wave,26+wave,26,31+wave)
 d.bars('d5f8e3',17+wave,24,21+wave,24+wave,25,28+wave,33-wave,25,35-wave)
 for(const [x,y,phase] of [[17,23,0],[20,24,5],[23,25,9],[28,26,2],[32,25,6],[35,24,10]]){
   const t=(n+phase)%12
   if(t===11)continue
   const a=x+Math.sign(x-ax)*Math.floor(t/5)
   const b=y-Math.floor(t*t/18)
   if(t>1&&t<8)d.el(a,b,1,1,'84d7ce')
   d.p(a,b,'fffef2')
 }
 return d
}

module.exports=function(add){
 const tub=basin(),lip=layer()
 // The foreground includes the waterline so only the bottom two rows
 // of the bowl dip below the surface during the scrub.
 for(let y=ay-1;y<tub.h;y++)for(let x=0;x<tub.w;x++){
   if(y<ay+3&&(x>ax+9||x<ax-10))continue
   if(y<ay-1+Math.floor(Math.abs(x-ax)/5))continue
   const c=tub.get(x,y)
   if(c)lip.p(x,y,c)
 }
 add('washTub',tub,ax,ay)
 add('washLip',lip,ax,ay)
 for(let n=0;n<12;n++)add('suds'+n,foam(n),ax,ay)
}
