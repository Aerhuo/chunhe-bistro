'use strict'
const px=require('../art/pixels.cjs')
const {bowl}=require('./props.cjs')
const edge='49283a'

// All three dishes rest on the same (10,13) contact point, both on a
// table and in the server's hands. Stage 2 is full, 1 half, 0 cleared.
function omelette(d,stage){
 const {el,rr,line,bars,p,dots}=d
 rr(5,10,15,13,edge,1)
 el(10,8,10,4,edge);el(10,8,9,3,'489295')
 el(10,7,10,4,edge);el(10,7,9,3,'fff4cd');el(10,7,7,2,'82b3a3')
 el(10,8,7,2,'e5cc99');el(10,8,5,1,'fff2c1')
 bars('336876',4,11,16,7,12,13);bars('85b7b3',5,11,11,3,10,4)
 bars('fffbe5',6,10,8)
 if(!stage)return
 // The cut face of the half portion shows the fried rice.
 const half=stage===1,x=half?8:10,w=half?4:7
 el(x,6,w,3,'a34729');el(x,5,w-1,3,'e47426')
 el(x,5,w-1,2,'ffb528');el(x-1,4,w-2,2,'ffda46')
 bars('fff7a2',x-w+3,3,x, x-w+2,4,x-w+3)
 line('bd3526',x-w+2,6,x-w+4,4,x-w+5,6)
 line('ff5b30',x-w+2,5,x-w+4,3,x-w+5,5)
 if(half){
   bars('d15c2a',11,5,12,10,7,12);dots('fff2b2',11,6,12,7,13,8,15,8)
   p(10,7,'798339');p(14,7,'cb3d28')
 }else{
   line('b62824',9,6,11,4,13,6,14,5)
   line('ff5730',9,5,11,3,13,5,14,4)
   bars('ffcb3d',9,7,12,13,6,14)
   el(4,5,2,1,'38634a');dots('78a741',3,4,4,5,5,4);p(4,4,'b9d84b')
   el(16,6,1,1,'ad3028');p(16,5,'ff7c36')
 }
}
function bao(d,x,y){
 const {el,bars,dots,p}=d
 el(x,y,3,2,'9d5030');el(x,y-1,3,2,'e49c50')
 el(x,y-1,2,2,'ffdc95');el(x-1,y-1,1,1,'fff6d5')
 bars('fff1c1',x-1,y-3,x+1,x-2,y-2,x-1)
 dots('cd803f',x,y-2,x+1,y-1,x-2,y-1)
 dots('d27636',x-2,y-3,x+2,y-3)
 p(x+1,y-2,'fff0b7')
}
function steamer(d,stage){
 const {rr,el,bars,line,p,dots}=d
 rr(1,5,19,11,edge,1);el(10,10,9,3,edge)
 rr(2,6,18,10,'b35430');el(10,9,8,3,'d47632')
 bars('ffbe55',4,10,8,9,11,14,13,10,16)
 bars('984331',3,10,4,6,11,8,11,12,13,16,10,17)
 dots('ffe584',5,10,9,11,15,10)
 el(10,6,9,4,edge);el(10,6,8,3,'ffcc63');el(10,6,7,2,'b4562c')
 for(let i=5;i<=15;i+=2)line('eb9240',i,6,i+1,7)
 if(!stage)return
 if(stage===2){bao(d,7,4);bao(d,13,4)}
 bao(d,10,7)
}
module.exports=function food(food,stage){
 if(food===0)return bowl(stage)
 const d=px(21,14)
 if(food===1)omelette(d,stage)
 else steamer(d,stage)
 return d
}

// The live counter keeps one stack of shallow celadon bowls. The same rim,
// foot and empty interior survive plating, eating, clearing and washing.
module.exports.service=function service(id,stage){
 const d=px(21,14)
 omelette(d,id===1?stage:0)
 if(!stage||id===1)return d
 if(id===0){
   const soup=bowl(stage)
   d.el(10,7,7,2,'b44926')
   d.blit(soup.crop(3,3,15,5),3,4)
   d.bars('fbcf62',6,8,9,11,8,14)
 }else{
   if(stage===2){bao(d,7,5);bao(d,13,5)}
   bao(d,10,8)
 }
 return d
}

// The residue stays registered to the bowl from the last bite to the rinse.
// Keep the porcelain rim clear so it remains legible over a dark tray.
module.exports.leftovers=function leftovers(id){
 const d=module.exports.service(id,0)
 if(id===0){
   d.el(10,7,6,2,'be582c')
   d.el(10,7,5,1,'e78a3b')
   d.line('ffdb78',6,7,8,6,10,7,9,8)
   d.bars('98442b',12,7,14,7,9,9)
   d.dots('44864d',12,6,13,6,7,8,11,8)
   d.dots('fff5bc',5,7,9,6)
 }else if(id===1){
   d.bars('bf3926',5,6,9,7,7,11,10,8,13,6,8,7)
   d.bars('ef6230',6,6,9,9,7,12)
   d.bars('bf6b29',12,6,15,7,9,9)
   d.dots('ffcc46',13,5,13,6,14,6,7,8,8,8)
   d.dots('fff7c3',12,6,9,8,15,7)
   d.dots('56813e',5,7,11,8)
 }else{
   d.el(8,7,3,1,'a34e29')
   d.bars('783d33',7,7,9,12,8,15)
   d.bars('d78436',10,5,12,6,8,8)
   d.bars('f8b856',11,5,12,12,7,14)
   d.dots('fff4c4',6,6,9,7,12,6,14,7)
   d.dots('658332',10,8,14,6,15,6)
 }
 return d
}
