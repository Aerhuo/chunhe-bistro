'use strict'
const {px,iso,sheet,P}=require('./iso.cjs')
const {sets,halfTable,halfSeat}=require('./world.js')
const ink='49283a'
function diningLayer(layer,kind,leaveSpace=false){
 const d=px(128,104)
 const {top,block,rule,front,side}=iso(d,(u,v,z=0)=>[64+u-v,64+Math.floor((u+v)/2)-z])
 const {el,p,box,rr,bars,line}=d
 const accent=['22918d','df4d38','43827d'][kind]
 const dark=['164458','982d33','254950'][kind]
 function stool(x,y){
   top(x-7,y-7,16,16,0,'c57845')
   for(let i of [-6,3])for(let j of [-6,3]){
     block(x+i,y+j,3,3,0,11,ink,ink,ink)
     front(x+i+1,y+j+3,1,2,7,'b75830')
     side(x+i+3,y+j+1,1,1,8,'7d3c2c')
   }
   block(x-halfSeat,y-halfSeat,2*halfSeat,2*halfSeat,10,3,ink,'864235',ink)
   block(x-halfSeat,y-halfSeat,2*halfSeat,2*halfSeat,11,2,'e99246','cf6536','914132')
   block(x-7,y-7,14,14,13,2,accent,dark,dark)
   rule('ffce75',x-6,y+5,15,x+5,y+5)
   rule('fff2b9',x-5,y-5,15,x-5,y+5)
   rule('ffce75',x+5,y-5,15,x+5,y+5)
   rule('ffce75',x-5,y-5,15,x+5,y-5)
 }
 if(layer==='foot'){
   top(-18,-16,40,39,0,'d78849')
   top(-15,-14,34,34,0,'c4753f')
   stool(...sets[kind].rearSeat)
   for(let i of [-15,10])for(let j of [-15,10]){
     block(i,j,5,5,0,16,ink,ink,ink)
     block(i+1,j+1,4,4,2,13,'7e3830','ae5030','6e3431')
     front(i+1,j+5,1,2,13,'ee8c42')
     block(i+1,j+1,4,4,3,1,ink,'e8984a','b56332')
   }
   block(-16,-16,32,32,12,5,'834135','914131','5b2a31')
   rule('dd7739',-15,16,13,15,16)
   rule('b55732',16,-15,13,16,15)
 }
 if(layer==='table'){
   block(-halfTable,-halfTable,2*halfTable,2*halfTable,15,4,ink,ink,ink)
   block(-halfTable,-halfTable,2*halfTable,2*halfTable,16,3,'c36233','de6c36','9f4835')
   rule('ffaf51',-17,18,18,17,18);rule('df833c',18,-17,18,18,17)
   top(-halfTable,-halfTable,2*halfTable,2*halfTable,sets[kind].table.h,'7b3831');top(-17,-17,34,34,20,'ffcb75')
   top(-16,-16,32,32,20,'f5a453')
   for(let j=-15;j<15;j+=6){
     rule('ed9141',-14,j,20,15,j);rule('ffb75c',-14,j+1,20,15,j+1)
   }
   // Woven linen and decorative edging are aligned with the wood grain.
   top(-15,-5,32,12,20,dark);top(-15,-4,32,10,20,accent)
   rule('ffdfa0',-15,4,20,17,4);rule('ffdfa0',-15,-3,20,17,-3)
   side(18,-5,12,12,7,dark);side(18,-4,10,12,7,accent)
   side(18,-3,8,12,0,'ffe09d')
   for(let j=-5;j<7;j+=3)side(18,j,1,10,1,'ffe09d')
   if(kind===2&&!leaveSpace){
     const x=79,y=42
     el(x+1,y+2,10,4,'a65534')
     el(x,y,10,5,ink);el(x,y,9,4,'bbe3c3');el(x,y-1,9,3,'fff7cf')
     el(x,y-1,7,2,'639899');el(x,y-1,6,2,'fff2bb')
     for(let [a,b] of [[x-3,y-4],[x+3,y-3],[x-1,y-1]]){
       el(a,b,4,3,'ad5830');el(a,b-1,3,3,'ffdd8e');el(a,b-2,2,2,'fffae2')
       p(a+1,b-3,'d9a15e')
     }
   }
   // Keep the cup clear of the tray, also when mirrored.
   el(68,55,5,2,'a55534')
   rr(64,48,72,54,'673235',2);rr(65,49,71,53,'298c88',1)
   box(66,49,67,52,'93dbb6');p(69,51,'ffe089')
   el(68,48,4,2,ink);el(68,48,3,1,'fff6c5');bars('b95d24',66,48,70)
   if(kind===2&&!leaveSpace){
     el(44,46,8,3,'a95a34')
     el(47,39,6,4,ink);el(47,39,5,3,'27716d');el(47,39,4,2,'ee9148')
     line(ink,43,42,36,37,33,37,37,42,44,44)
     line('77bb88',43,42,36,38,39,41,43,43)
     el(43,40,6,6,ink);el(43,40,5,5,'317972');el(42,39,4,4,'6bb186')
     el(43,35,5,2,ink);el(43,35,4,1,'a0cf96');box(42,32,44,34,ink);p(43,32,'fffac0')
   }
 }
 if(layer==='seat')stool(...sets[kind].frontSeat)
 return d
}
function bowl(stage){
 const d=px(21,14),{el,box,p,bars,rr,line}=d
 rr(6,10,14,13,ink,1);bars('639297',7,12,13)
 el(10,6,8,6,ink);el(10,6,7,5,'68a7a3');el(9,6,6,4,'fff3cf')
 bars('31778d',5,9,7,7,10,13,13,9,15)
 el(10,6,9,4,ink);el(10,5,8,4,'fff8dc');el(10,5,7,3,'7fbeb7')
 el(10,6,7,2,stage===0?'ffefc2':'b44926')
 if(stage>0){
   el(10,5,7,2,'ea8034')
   line('ffdf80',5,6,6,5,7,6,8,5,9,6,10,5,12,7)
   if(stage>1){
     el(13,4,3,2,'fff2c1');el(13,4,1,1,'ffad26')
     box(5,3,8,4,'4a843d');p(6,3,'beec65');p(9,4,'41934c')
     p(11,6,'fb3c20');p(15,6,'40913c')
   }
 }
 return d
}
function cabinet(layer='all'){
 return sheet((d,{block,top,side,rule})=>{
   const {line,el,p}=d
   if(layer!=='dishes'){
   top(8,85,24,78,0,'bf6b3a')
   for(let i of [88,118,152])block(22,i,5,6,0,6,ink,'ad5634',ink)
   block(7,85,21,75,4,16,'ea9443','904138','632f33')
   for(let v=86;v<157;v+=18){
     side(28,v,16,5,14,'c66937');side(28,v+1,14,6,12,'8b3a2f')
     side(28,v+2,12,7,10,'aa4d30')
     side(28,v+3,10,7,0,'ed8a42')
     side(28,v+6,4,14,2,ink);side(28,v+7,2,14,1,'ffce58')
   }
   block(6,84,24,77,19,3,'8d3b2f','cd5933','743030')
   block(6,84,24,77,21,1,'ffd277','f6a74b','ec883a')
   top(7,85,22,75,22,'f5a950')
   top(7,102,22,31,22,'cc3532');top(7,104,22,27,22,'ef6540')
   for(let v of [105,129])rule('ffd277',7,v,22,29,v)
   }
   if(layer==='bare')return
   for(let a=0;a<2;a++){
     const [x,y]=P(15+7*a,151-5*a,22)
     for(let i=0;i<3;i++){
       el(x,y-i*3,7,3,ink);el(x,y-i*3,6,2,'86bdb4');el(x,y-1-i*3,6,2,'fff8d2')
     }
   }
 })
}
module.exports={diningLayer,bowl,cabinet}
