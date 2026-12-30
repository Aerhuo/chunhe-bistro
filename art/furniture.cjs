const pixels=require('./pixels.cjs')
const details=require('./details.cjs')
const {component}=require('./room.cjs')

function table(right=false){
  const d=pixels(124,76),{box,p,bars,rr,line,poly,el}=d
  const {bottle,sticks,cup,bowl,bun}=details(d)
  // Table top starts at x=13 y=16, front edge at y=47.
  rr(15,39,119,65,'f2',6);box(23,46,112,61,'f1')
  for(let x of [15,100]){
    rr(x-1,29,x+8,65,'k1');box(x,33,x+7,63,'w1');box(x+1,50,x+4,62,'w3');box(x+1,53,x+2,61,'w4')
  }
  box(20,44,104,54,'k0');box(21,46,103,53,'w2');box(23,51,102,51,'w3')
  rr(12,17,111,49,'k0',3);rr(13,18,110,48,'w2',3);box(14,41,109,45,'w4')
  rr(12,15,111,44,'k1',3);rr(13,16,110,43,'w6',3)
  for(let i of [16,25,34]){
    box(14,i+1,109,i+1,'w7');box(14,i+8,109,i+8,'w5')
  }
  bars('w5',33,20,39,31,21,42,58,31,71,61,30,67,80,22,93,93,38,100,20,39,39,51,37,59,62,40,73)
  bars('w7',28,22,43,84,29,99,80,30,87,32,38,46,18,27,24,49,35,60)
  bars('w8',15,43,107,14,42,16,17,16,61,49,19,56,16,17,17)
  bars('w3',20,46,32,52,46,84,71,47,88)
  bars('w5',27,45,45,67,45,72,90,45,108)
  for(let x of [19,103]){p(x,47,'w1');p(x+1,47,'w6')}
  // A small red cotton placemat on the guest side
  rr(69,18,106,33,'r1');box(70,19,105,31,'r3');box(70,20,105,20,'r5');box(70,30,105,30,'r5')
  for(let x=73;x<104;x+=4){p(x,19,'c5');p(x,31,'c5')}
  sticks(24,21);bottle(34,21)
  if(!right){
    el(38,34,11,3,'w4');el(38,32,11,4,'b1');el(38,32,10,3,'b7')
    bun(35,32);bun(42,33);bun(39,30);cup(54,22)
  }else{
    el(38,34,11,3,'w4');bowl(38,32);cup(57,27)
  }
  bars('w1',75,36,93,75,38,93);bars('r3',75,36,80,75,38,80);box(88,35,89,39,'b5')
  return right?d.crop(0,0,124,76,true):d
}
function chair(){
  const d=pixels(39,56),{box,rr,bars,p,el}=d
  el(20,51,18,3,'f1')
  for(let x of [4,29]){
    box(x,2,x+5,50,'k0');box(x+1,3,x+4,49,'w2');box(x+1,3,x+2,46,'w4')
  }
  rr(2,25,36,39,'k1',2);rr(3,26,35,38,'w2',2);rr(3,26,35,34,'w5');box(5,34,34,34,'w7')
  rr(1,0,37,11,'k0',3);rr(2,1,36,10,'w2',3);rr(2,1,36,8,'w4',2)
  bars('w6',4,1,33,5,2,13,18,5,26,14,6,21);p(6,6,'w1');p(32,6,'w1')
  return d
}
function sideChair(){
  const d=pixels(40,57),{box,rr,bars,el}=d
  el(21,52,19,3,'f2')
  for(let x of [6,30]){
    box(x,29,x+5,52,'k1');box(x+1,33,x+4,51,'w3');box(x+2,36,x+2,50,'w5')
  }
  rr(3,25,37,39,'k1',2);rr(4,26,36,38,'w3',2);rr(4,25,36,34,'w5',2);bars('w7',7,34,34)
  rr(1,0,10,37,'k1',2);rr(2,1,9,36,'w2');box(2,2,6,34,'w4');box(3,2,4,31,'w6')
  return d
}
function lower(){
  const d=pixels(480,54)
  const {w,h,a,shift,val,p,get,box,l,line,dots,bars,el,poly,rr,pic,copy,pal,crop,blit,replace}=d;
  // Mat and two cut-away walls framing the open doorway.
  rr(197,24,282,56,'w1',3);rr(198,25,281,55,'t1',2)
  rr(200,26,279,54,'t3');rr(202,28,277,54,'t1')
  box(204,30,275,53,'t2')
  for(let j=0;j<6;j++)for(let i=0;i<12;i++){
    let u=204+i*6,v=30+j*4
    line('t3',u,v,u+2,v+1,u+4,v);p(u+4,v+1,'t1')
  }
  for(let i of [0,1]){
    let a=pixels(195,54)
    a.box(0,31,190,53,'w0');a.box(0,33,188,48,'t1')
    for(let x=1;x<188;x+=10){
      a.box(x,33,x+6,48,'t2');a.box(x,35,x+1,47,'t3')
    }
    a.box(0,30,189,32,'w4');a.box(0,30,189,30,'w7');a.box(0,33,189,35,'k2')
    a.box(0,49,189,52,'w2')
    a.rr(178,22,193,55,'h0',2);a.box(179,24,192,54,'w2');a.box(181,24,184,54,'w5');a.box(179,24,192,30,'w6')
    a.box(180,31,191,31,'w0');a.box(179,40,192,45,'t1');a.box(179,40,192,41,'t3');a.p(184,43,'w7')
    a.rr(60,29,137,55,'k1',2);a.rr(61,30,136,53,'w3',2);a.rr(62,31,135,51,'w6',2);a.box(62,32,134,32,'w8')
    a.box(63,41,134,41,'w5');a.box(63,42,134,42,'w7')
    a.bars('w5',71,36,80,85,38,99,98,39,105,69,46,87,119,44,129)
    a.blit(component('plant',0,26,41,51),2,0)
    const kit=details(a)
    if(!i){
      kit.sticks(125,39);kit.bottle(111,40);kit.cup(71,40);kit.stack(87,43,3)
    }else{
      kit.cup(91,44);kit.cup(116,39);kit.cup(78,40);a.blit(component('tea',169,87,28,20),93,25)
    }
    d.blit(a,i?285:0,0,i===1)
  }
  return d
}
module.exports={table,chair,sideChair,lower}
