'use strict'
const {px,iso,rng}=require('./iso.cjs')

function lantern(){
 const d=px(44,60),{el,poly,line,bars,box}=d
 const {block}=iso(d,(u,v,z)=>[22+u-v,51+Math.floor((u+v)/2)-z])
 const tier=(r,z,h)=>block(-r,-r,2*r,2*r,z,h,'ccd399','829777','536b67')
 el(23,52,18,6,'276858')
 tier(8,0,4);tier(6,4,3);tier(3,7,12);tier(5,18,2);tier(8,20,3)
 block(-5,-5,10,10,23,12,'413747','793e36','533338')
 for(let i=-8;i<=8;i++){
   const y=26-Math.floor(Math.abs(i)/2)
   if(i&&Math.abs(i)!==5)box(22+i,y-7,22+i,y,i<0?'ffdb64':'ffa947')
   if(i<-1&&i!==-5)box(22+i,y-5,22+i,y-2,'fff4ac')
 }
 for(let k=0;k<2;k++){
   const y=20-k*3
   poly(k?'61776b':'344a4c',4,y,12,y-3,22,y-10,32,y-3,40,y,22,y+8)
   line('92a47a',5,y,22,y+6,39,y)
 }
 poly('b9c995',4,17,13,13,22,5,22,22)
 line('eff0b6',5,17,14,13,22,5)
 el(22,6,5,3,'425d57');el(22,5,4,3,'94a67b');el(21,4,2,2,'e5e8a7')
 bars('e6e9a9',9,16,14,13,14,16,16,12,18,17,11,18)
 return d
}

// A bamboo awning follows the long axis of the hull. The three hoops
// wrap around the same cross section as the woven slats.
function skiff(){
 const d=px(112,94),{poly,line,bars,p,el,box}=d,R=rng(12)
 poly('217d87',6,84,36,56,80,34,107,33,96,55,41,83)
 for(let i=0;i<26;i++){
   const x=R(81)+10,y=87-Math.floor(x/2)+R(9)
   bars(i%3?'48b6af':'8bdcc4',x,y,x+R(9))
 }
 poly('49283a',4,68,23,56,88,24,108,23,102,41,88,53,40,77,20,81)
 poly('995032',6,68,49,58,106,26,99,41,86,51,39,75,19,79)
 line('d77d38',11,73,34,71,92,42,103,32)
 line('5e2e2c',15,76,36,73,88,47,100,38)
 poly('ffbd63',4,68,24,51,76,25,107,23,89,39,35,66)
 poly('6a3433',10,66,25,53,77,27,102,25,87,37,35,63)
 poly('af6036',20,64,31,56,80,30,96,29,86,36,34,62)
 line('ffe493',4,68,35,66,89,39,107,23)
 for(let i=0;i<4;i++)line('df8a4d',26+i*4,54-i*2,38+i*4,60-i*2)
 for(let x of [34,44]){
   const y=x===34?57:53
   el(x,y,7,4,'683336');el(x,y-3,7,4,'dd8544');el(x,y-4,7,3,'ffd071');el(x,y-4,6,2,'773935')
   for(let i=0;i<8;i++){
     const a=x+R(10)-5,b=y-R(4)-4
     el(a,b,2,2,x===34?'e84d29':'38834f');p(a-1,b-1,x===34?'ffc34f':'c9e86d')
   }
 }
 poly('4c2a35',44,44,44,33,50,25,60,28,70,39,70,57)
 const section=[[0,0],[0,-10],[3,-17],[8,-20],[15,-19],[21,-15],[26,-7],[28,2],[28,14]]
 for(let i=0;i<=32;i++){
   const x=44+i,y=44-Math.floor(i/2)
   for(let j=1;j<section.length;j++){
     const [a,b]=section[j-1],[c,e]=section[j]
     const color=['','583336','85462f','ef9b4b','ffcf76','f7b65b','e99547','ce7538','a25330'][j]
     const ink=i%15===1?'58303a':i%15===2?'ffe496':color
     line(ink,x+a,y+b,x+c,y+e)
     line(ink,x+a,y+b+1,x+c,y+e+1)
   }
 }
 for(const [x,y] of [[58,28],[63,33],[68,40],[71,48],[72,54]]){
   line('8a462c',x,y,x+32,y-16);line('ffd47f',x,y-1,x+32,y-17)
 }
 line('5b3030',13,67,13,39,24,34);line('ffa54a',14,65,14,40,24,35)
 box(20,36,21,55,'783535')
 el(21,46,6,7,'922730');el(21,45,5,6,'ec4926');el(20,45,3,5,'ff973c')
 bars('ffe485',17,43,24,17,47,24,18,52,23,18,38,23)
 return d
}
module.exports=function(register){
 register('stoneLight',lantern(),22,51)
 register('riverSkiff',skiff(),56,57)
}
