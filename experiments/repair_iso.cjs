'use strict'
// A repair study for the last round. The room is isometric, while the
// existing V2 character cels are kept intact so faces, hands and feet remain
// human-readable. This file is intentionally separate from the formal art.
const pixels=require('../art/pixels.cjs')
const {waiter}=require('../v2/staff.cjs')
const {guest}=require('../v2/guests.cjs')
const round=Math.round

function draw(frame=4){
 const n=((frame%16)+16)%16,d=pixels(240,168)
 const {box,poly,line,el,rr,bars,p}=d
 // Wall and a light wooden sign
 box(0,0,239,167,'c5');box(0,0,239,50,'t1')
 for(let y=4;y<50;y+=12){box(0,y,239,y+1,'t0');box(0,y+2,239,y+3,'t3')}
 for(let x=9;x<240;x+=29){box(x,5,x+1,49,'t2');p(x,5,'t5')}
 rr(82,7,158,27,'k1',3);rr(84,9,156,25,'w4',2);box(90,13,150,20,'r2');bars('w7',96,14,102,110,14,116,124,14,130)
 // Iso floor, wall trim and a few clear tile seams
 poly('f2',6,52,120,35,234,52,120,71)
 poly('f5',6,52,120,71,234,52,120,153)
 poly('f3',6,52,120,153,234,52,120,165)
 line('f1',6,52,120,35,234,52);line('f1',6,52,120,71,234,52)
 line('f4',7,74,120,153,233,74);line('f4',7,98,120,165,233,98);line('f4',7,122,120,165)
 for(let y=78;y<153;y+=24){line('f1',12,y,120,y+39,228,y);line('f1',12,y,120,y-39)}
 // Back counter and hanging utensils
 poly('t0',12,42,120,26,228,42,120,58);poly('w4',18,41,120,30,222,41,120,53)
 box(34,28,38,47,'k1');box(39,31,41,45,'r3');box(55,31,58,47,'k1');box(59,33,62,45,'g4')
 for(const x of [73,83,93,103,113,123,133,143,153,163]){box(x,30,x+3,33,'w4');line('k1',x+1,33,x+1,39);el(x+1,41,2,3,'w2')}
 // Two chairs behind the table
 function chair(x,y){rr(x-12,y-10,x+12,y+2,'k1',2);rr(x-10,y-8,x+10,y,'r2',2);box(x-9,y+1,x-6,y+13,'k1');box(x+7,y+1,x+10,y+13,'k1')}
 chair(170,78);chair(192,86)
 // Isometric table top and front apron
 poly('k1',125,88,176,69,224,88,173,108);poly('w3',128,87,176,73,220,88,173,104)
 line('w7',136,86,174,75,210,87);line('c1',136,91,175,101,207,90)
 poly('r2',153,105,195,91,216,99,173,115);poly('r4',157,106,194,95,211,100,173,111)
 box(162,108,167,146,'k1');box(208,98,213,135,'k1');box(166,142,170,148,'w2');box(209,133,213,138,'w2')
 // A small planter establishes scale without competing with the characters.
 poly('k1',23,106,44,100,59,106,38,114);poly('g2',25,104,42,100,56,106,38,111)
 rr(27,110,49,127,'k1',3);rr(29,112,47,125,'r3',2);el(38,103,15,6,'g3');el(31,98,8,5,'g5');el(45,98,8,5,'g6')
 // Existing complete cels, including their coordinated hands and bowls.
 const server=waiter({clip:'serve',frame:n,dir:1,blink:n===10})
 d.blit(server.image,35,77)
 const diner=guest(4,'left',-1,n===7,true,-1,'',false)
 d.blit(diner.image,128,72)
 // Table plane in front of shoes preserves the depth cue.
 poly('k1',104,135,173,113,224,131,157,156);poly('w3',108,134,173,118,219,131,157,151)
 // The active dish is allowed to sit above the table only after release.
 if(n>=10){
   const meal=require('../v2/staff.cjs').meal(false)
   d.blit(meal,165,101)
 }else{
   // server tray is already part of the complete cel
   for(let i=0;i<3;i++)el(152+i*5,73-i*2,2,1,'w7')
 }
 // foreground floor edge
 box(0,157,239,167,'k1');box(0,157,239,159,'w4');box(0,161,239,162,'f4')
 return d
}
function contact(){
 const out=pixels(240*4,168*4)
 for(let n=0;n<16;n++)out.blit(draw(n),n%4*240,(n/4|0)*168)
 return out
}
draw.contact=contact
module.exports=draw
