'use strict'
const pixels = require('../art/pixels.cjs')
const R = Math.round
const clamp = n => Math.max(0, Math.min(15, n|0))

function isoFloor(d){
  const {poly, line, box, rr, el, p} = d
  d.box(0,0,239,167,'c2')
  // Back wall and tiled trim
  d.box(0,0,239,66,'w4')
  d.box(0,5,239,8,'w7')
  for(let x=8;x<239;x+=24){
    d.box(x,10,x+1,56,'c6'); d.box(x+1,10,x+22,11,'w6')
    d.box(x+1,30,x+22,31,'w6'); d.box(x+1,49,x+22,50,'w6')
  }
  // Isometric room plane
  poly('k0',16,63,120,28,224,63,120,165)
  poly('w3',20,64,120,34,220,64,120,157)
  poly('w5',22,64,120,39,218,64,120,152)
  for(let y=68;y<151;y+=16){
    const off=(y-68)%32/2
    for(let x=28-off;x<215;x+=24){
      line('w2',x,y,x+12,y+6)
      line('w2',x+12,y+6,x+24,y)
    }
  }
  // Floor border
  line('k1',17,63,120,28,223,63,120,165,17,63)
  line('r1',21,66,120,36,219,66)
  // kitchen counter at the back
  poly('k0',30,42,80,25,118,38,67,56)
  poly('r0',32,42,80,28,116,39,67,53)
  poly('r3',36,41,80,30,112,40,67,50)
  poly('w6',37,41,80,32,110,40,67,48)
  for(let x=41;x<105;x+=13){
    d.box(x,39,x+7,44,'g2'); d.box(x+1,40,x+6,43,'g4')
  }
  // shelf and jars
  d.box(8,18,61,20,'k1'); d.box(8,21,61,23,'w3')
  for(const [x,c] of [[13,'r3'],[24,'g4'],[35,'w5'],[47,'t3'],[55,'r4']]){
    rr(x,23,x+7,37,'k0',2); rr(x+1,24,x+6,36,c,1); d.box(x+2,25,x+5,27,'w7')
  }
  // wall lamp
  rr(198,14,216,35,'k0',4); rr(200,16,214,33,'r3',3)
  d.box(202,18,212,30,'w6'); d.box(204,20,210,28,'w7')
  line('w7',205,22,211,26); line('w7',211,22,205,26)
  // plants and window
  d.box(177,16,193,49,'t0'); d.box(179,18,191,47,'d3')
  d.box(181,20,189,45,'d4')
  for(const [x,y] of [[180,29],[187,24],[184,36],[190,40]]) d.el(x,y,4,5,'g4')
  rr(173,48,198,60,'k0',2); rr(175,49,196,58,'w3',2)
  d.box(178,52,193,55,'w7')
  // counter tools
  d.box(76,53,84,60,'k0'); d.box(77,54,83,58,'w7'); d.box(79,52,81,54,'r3')
  for(const x of [90,99,108]){d.line('k1',x,48,x,58);d.el(x,59,3,4,'d2')}
  // foreground rug and two stools
  poly('t0',73,135,120,119,170,136,120,156)
  poly('t2',79,135,120,123,162,137,120,151)
  for(const y of [134,141,148]) line('t4',89,y,120,y+9,151,y)
  stool(d,47,118); stool(d,203,119)
}
function stool(d,x,y){
  d.poly('k0',x-12,y-4,x,y-10,x+12,y-4,x,y+2)
  d.poly('r2',x-10,y-4,x,y-8,x+10,y-4,x,y-1)
  d.line('k1',x-7,y,x-9,y+13); d.line('k1',x+7,y,x+9,y+13)
  d.box(x-10,y+12,x-7,y+14,'k0'); d.box(x+7,y+12,x+10,y+14,'k0')
}
function table(d){
  const {poly,line,box,rr}=d
  poly('k0',154,87,188,76,218,88,184,101)
  poly('w3',156,87,188,79,216,89,184,98)
  poly('w6',159,87,188,81,212,89,184,95)
  line('w7',164,87,187,83,207,89)
  line('r1',184,99,184,137); line('r1',174,96,174,131); line('r1',195,94,195,130)
  box(170,132,180,135,'k1'); box(190,128,200,131,'k1')
  // red placemat and tea
  poly('r0',175,87,189,83,203,88,189,94)
  poly('r3',178,87,189,84,199,88,189,92)
  rr(200,86,207,94,'k1',2); rr(201,87,206,93,'c6',1)
  d.box(202,88,205,89,'w7')
}
function bowl(d,x,y,empty=false){
  d.el(x,y,9,2,'k0'); d.el(x,y-1,7,1,empty?'w7':'w5')
  d.poly('k1',x-8,y,x+8,y,x+5,y+7,x-5,y+7)
  d.poly('c7',x-6,y+1,x+6,y+1,x+4,y+5,x-4,y+5)
  if(!empty){d.line('g4',x-4,y+3,x+4,y+3);d.line('r3',x-3,y+1,x+1,y+4,x+5,y+1)}
}
function steam(d,x,y,n){
  const k=n%3
  d.line('w7',x,y,x-1-k,y-4,x+1,y-8,x-1+k,y-12)
  d.line('w6',x+4,y,x+5+k,y-4,x+4,y-7)
}
function guest(d){
  const {rr,box,poly,line,el}=d
  // seated guest with distinct square jaw and yellow cap
  rr(176,67,201,90,'k0',5); rr(178,69,199,89,'s5',4)
  rr(175,58,203,71,'k0',5); rr(177,59,201,69,'w5',5)
  box(181,60,197,65,'w6'); line('w3',180,64,199,64)
  box(180,68,184,72,'h1'); box(195,68,199,72,'h1')
  d.box(183,74,186,77,'k0'); d.box(194,74,197,77,'k0')
  d.p(184,74,'c7'); d.p(195,74,'c7')
  d.box(189,77,191,80,'s3'); line('r3',187,84,190,85,193,84)
  rr(170,84,206,112,'k0',6); rr(172,86,204,110,'d3',5); rr(178,89,198,106,'d4',3)
  d.box(183,104,193,110,'r3'); d.box(186,105,190,109,'r4')
  d.line('k0',179,108,174,122); d.line('k0',198,108,204,122)
  d.box(171,120,180,124,'k0'); d.box(200,120,209,124,'k0')
}
function server(d,n){
  const {rr,box,poly,line,el}=d
  const x=R(88+Math.min(1,n/4)*42-Math.max(0,n-10)*2.8)
  const y=R(126-Math.min(1,n/4)*11+Math.max(0,n-10)*.7)
  const lean=n<10?Math.round(Math.sin(Math.min(1,n/10)*Math.PI)*4):0
  const dropped=n>=9
  // shadow
  d.el(x+3,y+13,16,3,'k1')
  // legs and shoes
  const stride=n%4<2?2:-2
  d.poly('k0',x-8,y+1,x+8,y+1,x+5,y+14,x-6,y+14)
  d.poly('d1',x-6,y+3,x+6,y+3,x+4,y+13,x-4,y+13)
  d.box(x-10+stride,y+12,x-1+stride,y+16,'k0'); d.box(x+2-stride,y+12,x+11-stride,y+16,'k0')
  d.box(x-8+stride,y+12,x-2+stride,y+14,'w3'); d.box(x+4-stride,y+12,x+9-stride,y+14,'w3')
  // apron and green sash
  poly('k0',x-13,y-17+lean,x+12,y-17+lean,x+15,y+8,x-15,y+8)
  poly('c7',x-11,y-15+lean,x+10,y-15+lean,x+12,y+6,x-12,y+6)
  poly('g2',x-7,y-13+lean,x+7,y-13+lean,x+9,y+6,x-9,y+6)
  line('g6',x,y-10+lean,x,y+4); d.box(x-10,y-1+lean,x+10,y+1+lean,'g4')
  // head, high bun, flower
  const hx=x+lean, hy=y-29
  rr(hx-10,hy-4,hx+10,hy+12,'k0',4); rr(hx-8,hy-2,hx+8,hy+10,'s5',3)
  rr(hx-12,hy-15,hx+7,hy-5,'k0',4); rr(hx-10,hy-14,hx+6,hy-7,'h2',3)
  rr(hx+4,hy-15,hx+12,hy-7,'h0',3); rr(hx+5,hy-14,hx+11,hy-8,'h2',2)
  d.p(hx+8,hy-12,'w7'); d.p(hx+7,hy-10,'r3')
  // face is narrow with high eyes and a side part, deliberately unlike old round face
  d.box(hx-5,hy+2,hx-3,hy+5,'k0'); d.box(hx+3,hy+2,hx+5,hy+5,'k0')
  d.p(hx-4,hy+2,'c7'); d.p(hx+4,hy+2,'c7')
  d.line('s3',hx,hy+5,hx-1,hy+7); d.line('r3',hx-3,hy+9,hx,hy+10,hx+3,hy+9)
  // arms carry bowl, then open hands after release
  if(!dropped){
    const tx=x+19,ty=y-17+lean
    d.line('k0',x-8,y-11+lean,tx-5,ty+4); d.line('c6',x-7,y-10+lean,tx-5,ty+3)
    d.line('k0',x+8,y-11+lean,tx+5,ty+4); d.line('c6',x+7,y-10+lean,tx+5,ty+3)
    bowl(d,tx,ty,false)
  }else{
    const open=Math.min(4,n-9)
    d.line('k0',x-8,y-11+lean,x-14-open,y-4);d.line('c6',x-7,y-10+lean,x-14-open,y-5)
    d.line('k0',x+8,y-11+lean,x+14+open,y-5);d.line('c6',x+7,y-10+lean,x+14+open,y-6)
    if(n<12){d.box(x-17-open,y-6,x-14-open,y-3,'s5');d.box(x+14+open,y-7,x+17+open,y-4,'s5')}
  }
  return [x,y]
}
function draw(n=0){
  n=clamp(n); const d=pixels(240,168)
  isoFloor(d); table(d); guest(d)
  const [x,y]=server(d,n)
  // bowl becomes owned by the table at frame 9 and remains fixed
  if(n>=9){bowl(d,188,88,false);steam(d,188,84,n)}
  else steam(d,x+19,y-31,n)
  // small service bell and floor shine keep the frame alive
  d.rr(128,115,136,121,'k0',2); d.rr(130,116,134,119,'w6',1)
  if(n%4<2)d.p(132,112,'w7')
  d.box(0,162,239,167,'r1'); d.box(0,162,239,163,'w3')
  return d
}
draw.count=16
draw.size=[240,168]
module.exports=draw
