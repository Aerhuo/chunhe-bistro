'use strict'

// Eight deliberately different identity studies. Each drawing is a complete
// 40 x 40 opaque portrait so it can be placed in a contact sheet or used as a
// face layer without changing the body animation.
const pixels = require('../art/pixels.cjs')
const clamp = n => Math.max(0, Math.min(39, n))

function eye(d,x,y,kind='dot'){
  if(kind==='wide'){
    d.rr(x-2,y-2,x+2,y+2,'k0',1); d.box(x-1,y-1,x+1,y+1,'c8'); d.p(x,y,'k0')
  }else if(kind==='narrow'){
    d.box(x-2,y,x+2,y,'k0'); d.p(x,y,'c7')
  }else if(kind==='closed'){
    d.line('k0',x-2,y,x,y+1,x+2,y); d.p(x+1,y-1,'h1')
  }else{
    d.box(x-1,y-1,x+1,y+1,'k0'); d.p(x,y-1,'c8')
  }
}
function brow(d,x,y,dir=0){
  d.line('h0',x-3,y+dir,x,y-1+dir,x+3,y+dir)
}
function ear(d,x,y,skin){
  d.rr(x-2,y-3,x+2,y+4,'k0',1); d.rr(x-1,y-2,x+1,y+3,skin)
  d.p(x,y,'s3')
}
function mouth(d,x,y,kind='smile'){
  if(kind==='smile') d.line('r2',x-3,y,x,y+2,x+3,y)
  else if(kind==='flat') d.box(x-3,y,x+3,y,'r1')
  else if(kind==='open'){d.rr(x-3,y-1,x+3,y+2,'k0',1);d.box(x-1,y+1,x+1,y+1,'r3')}
  else {d.p(x-1,y,'r2');d.p(x+1,y,'r2')}
}
function neckShoulders(d,skin,shirt){
  d.box(16,28,24,35,skin); d.poly(shirt,7,39,9,34,15,30,25,30,31,34,33,39)
  d.line('k0',7,39,9,34,15,30); d.line('k0',25,30,31,34,33,39)
}
function faceOval(d,skin,outline='k0'){
  d.rr(10,8,30,31,outline,6); d.rr(12,9,28,30,skin,5)
}
function faceSquare(d,skin){
  d.box(10,10,30,28,'k0'); d.rr(11,9,29,31,skin,2)
}
function faceLong(d,skin){
  d.rr(12,6,28,34,'k0',5); d.rr(14,7,26,33,skin,4)
}
function faceWide(d,skin){
  d.rr(7,10,33,30,'k0',7); d.rr(9,11,31,29,skin,6)
}
function faceChild(d,skin){
  d.rr(9,10,31,33,'k0',8); d.rr(11,11,29,32,skin,7)
}
function faceDiamond(d,skin){
  d.poly('k0',20,7,30,15,27,31,20,35,13,31,10,15)
  d.poly(skin,20,9,28,15,25,30,20,33,15,30,12,15)
}
function faceTri(d,skin){
  d.poly('k0',12,8,28,8,31,17,26,33,14,33,9,17)
  d.poly(skin,14,9,26,9,29,17,24,31,16,31,11,17)
}
function hairCap(d,color,shape='round'){
  if(shape==='crop'){
    d.rr(8,5,32,18,color,6); d.box(10,14,30,19,color); d.line('h0',10,12,15,9,21,8,29,11)
  }else if(shape==='part'){
    d.poly(color,8,18,9,9,16,3,25,4,31,10,31,18,26,12,22,8,19,7,15,13)
    d.line('h1',20,4,20,15); d.line('h2',21,5,23,13)
  }else if(shape==='curly'){
    for(const [x,y,r] of [[9,10,5],[13,6,5],[19,5,5],[25,6,5],[30,11,5],[10,16,5],[30,16,5]])
      d.el(x,y,r,r,color)
    d.rr(12,10,28,21,color,4)
  }else if(shape==='beard'){
    d.rr(10,5,30,17,color,6);d.box(12,14,28,19,color);d.line('h3',12,9,19,6,28,10)
  }else{
    d.rr(9,5,31,19,color,7); d.box(11,14,29,19,color)
    d.line('h1',10,12,16,7,24,7,30,12)
  }
}
function glasses(d,x1,x2,y){
  d.rr(x1-4,y-3,x1+4,y+3,'k0',1);d.rr(x2-4,y-3,x2+4,y+3,'k0',1)
  d.line('k0',x1+4,y,x2-4,y);d.box(x1-2,y-1,x1+1,y+1,'d5');d.box(x2-2,y-1,x2+1,y+1,'d5')
}
function draw(n=0){
  const i=((n%8)+8)%8, d=pixels(40,40)
  if(i===0){
    d.box(0,0,39,39,'t0');neckShoulders(d,'f6','g3')
    d.rr(5,13,13,22,'h0',4);d.rr(27,13,35,22,'h0',4)
    faceOval(d,'f6');hairCap(d,'h2','part')
    ear(d,10,20,'f6');ear(d,30,20,'f6')
    brow(d,16,17,-1);brow(d,24,17,0);eye(d,17,20,'dot');eye(d,23,20,'dot')
    d.p(20,23,'s3');mouth(d,20,26,'smile');d.p(13,25,'v2');d.p(27,25,'v2')
  }else if(i===1){
    d.box(0,0,39,39,'c2');neckShoulders(d,'b7','d3')
    faceSquare(d,'b7');hairCap(d,'h0','crop');ear(d,9,20,'b7');ear(d,31,20,'b7')
    brow(d,15,17,-1);brow(d,25,17,-1);eye(d,16,20,'narrow');eye(d,24,20,'narrow')
    d.line('s3',20,21,19,24,21,24);mouth(d,20,27,'flat');d.line('h0',16,29,24,29)
  }else if(i===2){
    d.box(0,0,39,39,'w1');neckShoulders(d,'s5','r3')
    faceLong(d,'s5');hairCap(d,'h3','part');ear(d,12,20,'s5');ear(d,28,20,'s5')
    glasses(d,16,24,19);brow(d,16,14,-1);brow(d,24,14,-1)
    d.line('s3',20,21,19,26,21,26);mouth(d,20,29,'smile');d.p(15,24,'v1');d.p(25,24,'v1')
  }else if(i===3){
    d.box(0,0,39,39,'t2');neckShoulders(d,'c5','r1')
    faceWide(d,'c5');hairCap(d,'h5','curly');ear(d,7,20,'c5');ear(d,33,20,'c5')
    brow(d,14,17,0);brow(d,26,17,0);eye(d,15,20,'wide');eye(d,25,20,'wide')
    d.el(20,23,2,1,'s3');mouth(d,20,26,'open');d.p(11,24,'v3');d.p(29,24,'v3')
    d.p(8,23,'w7');d.p(32,23,'w7')
  }else if(i===4){
    d.box(0,0,39,39,'c1');neckShoulders(d,'f4','g4')
    d.rr(4,15,12,24,'h0',4);d.rr(28,15,36,24,'h0',4)
    faceChild(d,'f4');hairCap(d,'h1','round');ear(d,9,21,'f4');ear(d,31,21,'f4')
    brow(d,15,17,0);brow(d,25,17,0);eye(d,16,20,'wide');eye(d,24,20,'wide')
    d.p(20,23,'s3');mouth(d,20,26,'open');d.p(13,25,'v4');d.p(27,25,'v4')
  }else if(i===5){
    d.box(0,0,39,39,'d1');neckShoulders(d,'b5','t2')
    faceDiamond(d,'b5');hairCap(d,'h6','beard');ear(d,11,20,'b5');ear(d,29,20,'b5')
    glasses(d,16,24,19);brow(d,16,15,-1);brow(d,24,15,-1)
    d.p(20,24,'s3');mouth(d,20,28,'flat')
    d.line('h0',15,26,17,30,20,31,23,30,25,26)
    d.p(17,27,'h1');d.p(23,27,'h1')
  }else if(i===6){
    d.box(0,0,39,39,'g0');neckShoulders(d,'c3','b6')
    faceTri(d,'c3');d.rr(8,3,32,12,'d2',4);d.box(6,11,34,14,'d2');d.box(8,13,32,15,'d4')
    ear(d,10,20,'c3');ear(d,30,20,'c3')
    brow(d,15,18,0);brow(d,25,18,0);eye(d,16,21,'dot');eye(d,24,21,'dot')
    d.poly('s3',20,22,23,24,20,26,18,24);mouth(d,20,29,'smile')
  }else{
    d.box(0,0,39,39,'w2');neckShoulders(d,'f2','r4')
    faceOval(d,'f2');d.rr(7,4,33,17,'h0',5);d.box(9,14,31,18,'h0')
    d.line('h3',10,11,16,7,24,7,31,11);ear(d,10,20,'f2');ear(d,30,20,'f2')
    brow(d,15,17,0);brow(d,25,17,0);eye(d,16,20,'closed');eye(d,24,20,'closed')
    d.p(20,23,'s3');mouth(d,20,27,'open')
    d.poly('h2',14,26,17,27,19,31,20,33,21,31,23,27,26,26,25,33,15,33)
    d.box(17,28,23,30,'h1')
  }
  d.box(0,38,39,39,'k1')
  return d
}

function contact(columns=4){
  const d=pixels(40*columns,40*Math.ceil(8/columns))
  for(let i=0;i<8;i++)d.blit(draw(i),(i%columns)*40,Math.floor(i/columns)*40)
  return d
}

draw.contact=contact
draw.count=8
draw.size=[40,40]
module.exports=draw
