const pixels=require('./pixels.cjs')
const details=require('./details.cjs')
const {component}=require('./room.cjs')
const tau=Math.PI*2

function chef(beat,blink,passing){
  const d=pixels(132,58)
  const {w,h,a,shift,val,p,get,box,l,line,dots,bars,el,poly,rr,pic,copy,pal,crop,blit,replace}=d;
  const k=details(d)
  const phase=beat*tau/24,turn=Math.cos(phase),rise=Math.sin(phase)
  const nod=Math.round(rise*1.3), swing=Math.round(turn*3)
  const i=Math.round(114+turn*6),j=Math.round(32+rise*5)
  k.chefBody()
  shift(Math.round(-turn),nod,()=>{
    k.chefHead()
    if(!blink){
      box(82,23,86,24,'s5');box(93,23,96,24,'s5')
      box(85,23,86,25,'h0');box(95,23,96,25,'h0')
    }
  })
  // The wok and both handles remain connected while the far hand stirs.
  line('k1',70,35,57,41);line('w3',71,35,58,41)
  rr(69,33,81,43,'k1',3);rr(70,34,80,42,'b6',3);rr(69,33,75,40,'k1',2)
  rr(70,34,74,39,'s4');box(71,35,74,37,'s6')
  if(!passing){
  line('k0',104,39,i,j,i+1,j);line('b1',104,40,i+1,j)
  rr(98,35,106,43,'b0',2);rr(99,36,105,42,'b7',2)
  rr(100,34+nod,108,40+nod,'k1',2);rr(101,35+nod,107,39+nod,'s4');box(102,35+nod,105,37+nod,'s5')
  el(i,j,3,3,'b0');el(i,j,2,2,'b2');p(i-1,j-1,'b8');p(i,j-2,'b6')
  }
  // Wok and greens
  el(53,42,16,6,'k1');el(53,41,15,5,'b0');el(53,40,13,3,'r1')
  for(let n=0;n<9;n++){
    let x=44+n*2,y=39-((n+beat)%3)-Math.max(0,Math.round((rise-.5)*(n%3+1)*7))
    el(x,y,2,1,n%2?'g3':'r3');p(x-1,y-1,n%2?'g6':'w7')
  }
  box(40,42,66,43,'b1');box(41,42,59,42,'b3')
  return d.crop(35,0,94,49)
}
function steam(beat){
  const d=pixels(22,22),{p}=d
  for(let col=0;col<2;col++){
    for(let j=0;j<19;j++){
      let k=(j+beat+col*9)%20
      if(k>13)continue
      let u=6+col*7+Math.round(1.5*Math.sin((k+beat*.33)*.54+col*3))
      p(u,19-j,j<7?'b8':j<13?'c7':'c5')
      if(k<6&&j<13)p(u-1,19-j,j<8?'c7':'c6')
    }
  }
  return d
}
function bowl(empty=false){
 const d=pixels(22,16)
 details(d).bowl(11,11)
 if(empty){
    d.box(5,3,17,6,0);d.el(11,6,8,3,'k1');d.el(11,6,7,2,'b8')
    d.el(11,6,6,1,'b4');d.bars('b6',7,6,14,9,7,14);d.dots('g3',12,6,10,7)
 }
 return d
}
function cat(breathe,wake){
 const d=pixels(46,94)
 details(d).cat()
 if(breathe){
  d.blit(d.crop(23,76,17,7),23,75)
 }
 if(wake){
   d.box(9,84,11,86,'h0');d.p(9,84,'b8');d.box(17,84,19,86,'h0');d.p(17,84,'b8')
 }
 return d.crop(0,73,44,18)
}
function heart(big){
 const d=pixels(23,24)
 d.rr(1,0,21,17,'h1',5);d.rr(2,1,20,16,'b7',5)
 d.poly('h1',7,16,13,16,7,21);d.poly('b7',8,15,12,15,8,19)
 d.pic(6,5,'.xxx..xxx./xXrrxxrrrx/xrrrrrrrrx/xrrrrrrrrx/.xrrrrrrx./..xrrrrx../...xrrx.../....xx....',{x:'r1',X:'r6',r:'r3'})
 if(big)d.dots('w7',0,3,20,17,22,15)
 return d
}
function shadow(rx,ry){
 const d=pixels(rx*2+2,ry*2+1)
 d.el(rx+1,ry,rx,ry,'f2');d.el(rx-1,ry,rx-3,Math.max(1,ry-1),'f1')
 return d
}
function sparkle(i){
  const d=pixels(7,7)
  d.p(3,3,'b8')
  if(i>=1){d.box(2,3,4,3,'c7');d.box(3,2,3,4,'c7')}
  if(i>=2){d.box(1,3,5,3,'b8');d.box(3,0,3,6,'b8')}
  return d
}
function reach(n,face){
 const d=pixels(61,24),{p,rr,poly,line,box}=d
 // Keeping the wrist in front of the near rim avoids a disappearing hand.
 const x=39+Math.round(n*1.45),y=10-Math.round(n*.26)
 poly('k1',22,8,27,7,31,10,x,y-2,x+1,y+3,30,15,24,13)
 poly('s3',23,9,26,8,31,11,x,y-1,x,y+2,30,14,24,12)
 poly('s5',24,9,26,8,31,11,x,y-1,x,y+1,30,12)
 rr(20,5,28,12,'k1',2);rr(21,6,27,11,'b6',2);box(22,6,26,9,'b8')
 rr(x-1,y-3,x+4,y+2,'k1',2);rr(x,y-2,x+3,y+1,'s5')
 p(x+3,y,'s3');line('s6',x,y-2,x+2,y-2)
 return d.crop(0,0,61,24,face<0)
}
function pivot(n){
 const d=pixels(59,18),x=29+n
 d.rr(x-16,5,x+16,11,'h1',2);d.rr(x-15,6,x+15,10,'w3');d.box(x-13,6,x+13,8,'w5')
 for(let j of [-1,1]){
   const a=x+j*12
   d.rr(a-3,8,a+3,13,'k1',2);d.rr(a-2,9,a+2,12,'s4');d.box(a-1,9,a+1,10,'s5')
 }
 return d
}
function pass(n){
 const d=pixels(48,24),{rr,poly,line,box}=d
 const x=14+n*2
 poly('k0',4,3,13,1,x+2,14,x-2,19,3,12)
 poly('b5',5,4,12,2,x+1,14,x-2,17,4,11)
 poly('b8',6,4,11,3,x,13,x-2,15,5,10)
 line('b3',x-6,14,x-3,11)
 rr(x-3,12,x+4,18,'s0',2);rr(x-2,13,x+3,17,'s4')
 box(x-1,13,x+2,15,'s5')
 return d
}
module.exports={chef,steam,cat,heart,bowl,shadow,sparkle,reach,pivot,pass}
