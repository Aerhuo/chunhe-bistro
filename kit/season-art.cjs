'use strict'
const {px,rng,iso}=require('../riverside/iso.cjs')
const edge='47263c'
const parasol=require('./polish-parasols.cjs')
function lantern(hue=0){
 const d=px(17,28),{box,rr,el,p,line,bars}=d
 const c=hue===0?['702431','c13c31','f76a33','ffb149','ffe894']:hue===1?['914634','e8802d','ffc65a','ffe886','fffad0']:['372946','82405d','de5a79','ff9694','ffe8ac']
 box(6,0,10,4,'492638');box(5,1,11,3,edge);bars(c[3],6,2,10)
 el(8,11,8,9,c[0]);el(8,11,7,8,c[1]);el(7,10,6,7,c[2]);el(7,10,5,6,c[3]);el(6,9,3,5,c[4])
 for(let y of [5,8,11,14,17]){const r=y===5||y===17?4:6;bars(c[1],8-r,y,8+r);bars(c[3],5,y,9)}
 box(5,19,11,21,edge);bars(c[2],6,20,10);box(7,22,9,26,c[1]);p(8,22,c[3]);line(c[2],8,24,8,27)
 return d
}
function stand(length,h,kind){
 const d=px(length+12,h+Math.floor(length/2)+13)
 const {block,front,top,rule}=iso(d,(u,v,z=0)=>[u-v+6,h+2+Math.floor((u+v)/2)-z])
 const dark='492838'
 if(kind==='divider'){
   block(0,1,length,2,3,h-6,dark,dark,'753d35')
   front(1,3,length-2,7,h-12,'f6c884')
   front(1,3,length-2,13,h-20,'ffe8b0')
   for(let a=4;a<length-1;a+=7)front(a,3,1,7,h-12,'ab5d37')
   for(let z of [11,19,27,35,43])if(z<h-5)rule('bd7848',1,3,z,length-1,3)
   block(0,0,length,4,1,5,'ad633b','7c3632','55263a')
   for(let a=4;a<length-5;a+=6)front(a,4,2,1,4,'c2753f')
 }else{
   for(let a=3;a<length;a+=7)block(a,1,2,2,0,h-2,'c98042','82412d','4b2837')
   block(0,1,length,3,3,2,'e28944','ad5037','713736')
 }
 block(0,0,length,4,h-5,4,'f5a553','914035','61313b')
 rule('ffd77b',0,3,h-1,length,3)
 for(const u of [0,length-3]){
   block(u,0,4,5,0,h,'ae6438','863830','522637')
   block(u-1,-1,6,7,h-2,2,'ffd579','ed8948','832f36')
   block(u-1,-1,6,7,0,4,'ad5c39','773332','592537')
 }
 return d
}
function rug(w,l,kind){
 const d=px(w+l+3,Math.ceil((w+l)/2)+3)
 const {top,rule}=iso(d,(u,v)=>[l+1+u-v,1+Math.floor((u+v)/2)])
 const tones=kind===1?['704046','9a4b4d','e8bc78','cd665b','ad5051','c36159']:kind===2?['243549','3c5a72','f7cb83','427486','285e73','477e86']:['514537','296767','ffe4ac','b9bc76','c9c580','d6d796']
 tones.forEach((c,i)=>{const a=[0,1,3,4,6,7][i];top(a,a,w-2*a,l-2*a,0,c)})
 if(!kind)for(let v=8;v<l-7;v+=3)rule(tones[4],7,v,0,w-7,v)
 for(let a=6;a<w-5;a+=6)for(let b of [2,l-2])d.p(l+1+a-b,1+Math.floor((a+b)/2),'fff3c1')
 return d
}
function banner(col=0){
 const d=px(24,52),{p,line,bars,box,el}=d
 const c=col?['39263f','245162','367b7d','54a8a0']:['6c2536','a32e33','d53a36','fe5739']
 for(let i=0;i<20;i++){
   let y=2+Math.floor(i/2)
   box(i+2,y,i+2,y+37,c[i===0||i===19?0:i%8<2?1:2])
   p(i+2,y+3,'ffac61');p(i+2,y+34,'ffbe61')
 }
 line('412436',0,1,23,12);line('f3a856',0,0,23,11)
 const sign=['..o..o..o..','.o..o..o...','..o..o..o..','...o..o..o.','..o..o..o..','...........','ooooooooooo','.ooooooooo.','.o.ooooooo.','..ooooooo..','...ooooo...','...........','...ooooo...']
 sign.forEach((s,j)=>[...s].forEach((v,i)=>{if(v==='o')p(i+6,15+j+(i>>1),'fff1b7')}))
 return d
}
function hotpot(){
 const d=px(36,27),{el,box,line,p,rr,bars}=d
 el(17,22,12,4,'853c32');rr(9,11,25,24,edge,3);box(10,17,24,22,'a54d36')
 for(let x of [12,17,22]){el(x,20,2,3,'712936');el(x,20,1,2,'ff9d2d');p(x,21,'fff1a2')}
 for(let x of [4,30]){el(x,9,4,3,edge);el(x,9,3,2,'db8851');el(x,9,2,1,edge)}
 el(17,13,13,7,edge);el(17,12,12,6,'905047');el(16,12,9,6,'ce7342')
 el(17,10,14,7,edge);el(17,10,13,6,'ffd276');el(17,10,12,5,'923b2e');el(17,11,11,4,'dc5028')
 for(let [x,y,c] of [[10,10,'729339'],[14,12,'f7c57e'],[22,10,'fff0c1'],[23,13,'87c04a'],[15,7,'f3ce80'],[19,12,'dd5831'],[9,13,'fcdf82']]){
    el(x,y,3,2,'a84d2b');el(x-1,y-1,2,2,c);p(x-2,y-2,'fff1b7')
 }
 box(15,2,19,10,'7a4439');box(16,2,17,9,'cf8657');el(17,2,4,2,'592d33');el(17,1,3,1,'ffe293');bars('603233',16,1,18)
 return d
}
function cord(w,drop){
 const d=px(w,drop+3)
 for(let i=0;i<w;i++){const p=i/(w-1),y=Math.round(4*p*(1-p)*drop);d.p(i,y,'281f38');d.p(i,y+1,'663343')}
 return d
}
module.exports={parasol,lantern,stand,rug,banner,hotpot,cord}

