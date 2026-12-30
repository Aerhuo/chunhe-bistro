'use strict'

// I · SFC 复古高饱和等距。Hard clusters, compact 16-colour palette.
const pixels = require('../art/pixels.cjs')
const P = {
  ink:0x18243d, navy:0x273455, blue:0x3d5680, teal:0x2c8d83,
  green:0x52b788, red:0xb64845, brick:0x7c343d, orange:0xe47b48,
  gold:0xf4c95d, cream:0xffe4a5, skin:0xf0a06e, light:0xffc18a,
  brown:0x653746, dark:0x3b2635, white:0xfff2cb, shadow:0x283040
}
const box=(d,x,y,u,v,c)=>d.box(x,y,u,v,P[c]??c)
const line=(d,c,...q)=>d.line(P[c]??c,...q)
const poly=(d,c,...q)=>d.poly(P[c]??c,...q)
const rr=(d,x,y,u,v,c,r=1)=>d.rr(x,y,u,v,P[c]??c,r)
const el=(d,x,y,rx,ry,c)=>d.el(x,y,rx,ry,P[c]??c)
const dot=(d,x,y,c)=>d.p(x,y,P[c]??c)

function floor(d){
  box(d,0,58,239,167,'navy')
  // Bright 2:1 diamond tiles and dark seams.
  const cx=120, sy=68, tw=32, th=16
  for(let row=0;row<7;row++){
    const y=sy+row*th
    for(let col=-5;col<6;col++){
      const x=cx+col*tw+(row%2?16:0)
      poly(d,(row+col)%3===0?'blue':(row+col)%3===1?'teal':'cream',
        x,y,x+16,y-8,x+32,y,x+16,y+8)
      line(d,'shadow',x+16,y-8,x+32,y,x+16,y+8)
    }
  }
  line(d,'shadow',0,72,239,72,0,88,239,88,0,104,239,104,0,120,239,120,0,136,239,136,0,152,239,152)
  // Front lip.
  box(d,0,154,239,167,'ink');box(d,0,154,239,157,'brick')
  for(let x=4;x<240;x+=16) box(d,x,158,x+7,166,'red')
  box(d,0,158,239,159,'orange')
}

function wall(d){
  box(d,0,0,239,58,'ink')
  box(d,8,7,231,55,'navy')
  // Window and blue evening panels.
  box(d,18,11,88,45,'blue'); box(d,21,14,85,42,'teal')
  box(d,96,11,148,45,'blue'); box(d,99,14,145,42,'teal')
  box(d,156,11,222,45,'blue'); box(d,159,14,219,42,'teal')
  for(const x of [35,61,112,136,173,201]){box(d,x,16,x+2,40,'blue');box(d,x+3,17,x+4,26,'cream')}
  // Window silhouettes.
  for(const [x,y] of [[28,26],[54,19],[107,28],[127,18],[169,24],[195,17]]){
    el(d,x,y,5,3,'green');box(d,x-1,y+2,x+1,y+5,'teal')
  }
  // Red hanging sign.
  rr(d,103,3,137,22,'brick',2);rr(d,106,6,134,19,'red',1)
  box(d,112,9,127,16,'gold'); box(d,117,7,122,18,'cream')
  // shelves, bottles and steamers.
  box(d,12,48,228,51,'brown');box(d,12,52,228,54,'orange')
  for(const x of [25,43,64,84,151,169,190,211]){
    rr(d,x,33,x+6,49,'dark',2);box(d,x+1,37,x+5,46,(x%2?'gold':'red'))
  }
  for(const x of [31,58,183,207]){rr(d,x,39,x+13,47,'dark',2);box(d,x+2,41,x+11,44,'cream')}
}

function counter(d){
  // Chef workstation in the back.
  poly(d,'dark',83,56,119,48,156,56,156,74,119,82,83,74)
  poly(d,'red',87,57,119,51,152,57,119,67)
  poly(d,'orange',91,58,119,54,148,58,119,64)
  poly(d,'brick',83,68,156,68,156,83,83,83)
  box(d,87,71,152,78,'red');box(d,87,79,152,81,'orange')
  for(const x of [95,113,131,147]){box(d,x,72,x+7,76,'brick');box(d,x+1,72,x+5,73,'gold')}
  // cook, broad jaw and heavy brow
  el(d,119,42,13,4,'shadow');rr(d,109,31,129,53,'dark',4);rr(d,111,33,127,51,'skin',3)
  box(d,109,28,129,35,'white');rr(d,111,24,127,31,'white',3);box(d,114,23,124,26,'cream')
  box(d,113,39,118,41,'dark');box(d,123,39,128,41,'dark');dot(d,120,43,'orange')
  rr(d,115,46,125,50,'dark',2);box(d,117,46,123,47,'white')
  box(d,105,51,133,64,'red');box(d,109,52,129,61,'cream');box(d,115,54,123,61,'orange')
  // steamers and vegetables.
  for(const [x,y] of [[29,60],[48,62],[181,59],[202,61]]){rr(d,x,y,x+16,y+7,'dark',2);box(d,x+2,y+2,x+14,y+4,'cream');line(d,'gold',x+3,y+5,x+13,y+5)}
  el(d,71,63,12,3,'green');el(d,75,61,8,2,'gold');el(d,68,65,4,2,'red')
}

function table(d){
  // Foreground 2:1 table, with a clear top plane.
  poly(d,'dark',145,104,184,91,221,104,183,120)
  poly(d,'orange',149,104,184,95,217,104,183,115)
  poly(d,'gold',154,104,184,98,212,104,183,111)
  poly(d,'cream',160,104,184,100,207,104,183,108)
  // red runner, cup and empty bowl.
  poly(d,'red',177,99,193,103,185,108,170,104)
  rr(d,196,101,203,108,'dark',2);rr(d,197,102,202,106,'teal');box(d,198,102,201,103,'cream')
  rr(d,177,104,191,110,'dark',3);rr(d,179,104,189,107,'cream',2);box(d,181,105,187,106,'orange')
  // Side apron and legs.
  poly(d,'brick',145,104,183,120,221,104,221,116,184,134,145,116)
  box(d,148,108,152,145,'dark');box(d,216,107,220,143,'dark')
  box(d,150,112,153,142,'red');box(d,215,111,218,140,'red')
  line(d,'orange',150,117,182,130,216,115)
}

function bowl(d,x,y,hot=true){
  el(d,x,y,15,3,'dark');poly(d,'dark',x-14,y,x+14,y,x+10,y+9,x-10,y+9)
  poly(d,'cream',x-11,y+1,x+11,y+1,x+8,y+7,x-8,y+7)
  box(d,x-8,y+3,x+8,y+6,'red');box(d,x-5,y+3,x+6,y+4,'orange')
  if(hot){line(d,'white',x-6,y-3,x-5,y-8,x-7,y-12);line(d,'white',x+2,y-3,x+3,y-9,x+2,y-12)}
}

function service(d,n){
  const poses=[
    [78,125,0,0,109,103],[82,124,0,0,113,102],[87,123,1,1,119,101],[92,121,2,2,125,100],
    [98,119,3,3,132,99],[104,117,4,4,139,99],[110,116,5,5,146,100],[114,115,6,6,153,101],
    [117,115,7,7,162,102],[118,115,7,7,170,104],[118,115,5,4,170,104],[116,116,3,2,170,104],
    [113,118,1,1,170,104],[108,120,0,0,170,104],[103,122,-1,0,170,104],[99,123,-2,0,170,104]
  ]
  const [x,y,lean,bend,bx,by]=poses[n]
  el(d,x,y+19,14,3,'shadow')
  // broad legs and shoes
  const stride=[0,1,2,3,2,1,0,-1,0,1,1,0,-1,-2,-1,0][n]
  box(d,x-8+stride,y-2,x-2+stride,y+12,'dark');box(d,x+3-stride,y-2,x+9-stride,y+12,'dark')
  box(d,x-7+stride,y,x-3+stride,y+10,'blue');box(d,x+4-stride,y,x+8-stride,y+10,'teal')
  rr(d,x-11+stride,y+10,x-1+stride,y+15,'dark',2);rr(d,x+1-stride,y+10,x+11-stride,y+15,'dark',2)
  box(d,x-8+stride,y+11,x-2+stride,y+13,'orange');box(d,x+4-stride,y+11,x+9-stride,y+13,'orange')
  // torso, wide shoulders, apron.
  poly(d,'dark',x-14,y-27+bend,x+13,y-27+bend,x+17,y-3,x+9,y+2,x-11,y+2,x-16,y-5)
  poly(d,'teal',x-11,y-26+bend,x+10,y-26+bend,x+13,y-5,x+7,y-1,x-9,y-1,x-13,y-6)
  poly(d,'green',x-6,y-24+bend,x+9,y-23+bend,x+8,y-4,x-4,y-4)
  line(d,'cream',x-7,y-21+bend,x+6,y-21+bend,x+3,y-3)
  // square face with short hair, different from the round V2 head.
  rr(d,x-10,y-51+bend,x+10,y-31+bend,'dark',3);rr(d,x-8,y-49+bend,x+8,y-33+bend,'skin',2)
  box(d,x-8,y-50+bend,x+8,y-44+bend,'dark');box(d,x-11,y-45+bend,x-8,y-37+bend,'dark')
  box(d,x+8,y-45+bend,x+11,y-37+bend,'dark')
  box(d,x-5,y-42+bend,x-2,y-40+bend,'dark');box(d,x+3,y-42+bend,x+6,y-40+bend,'dark')
  dot(d,x-3,y-41+bend,'white');dot(d,x+5,y-41+bend,'white');dot(d,x,y-37+bend,'orange')
  box(d,x-4,y-35+bend,x+4,y-34+bend,'brick')
  // arms and tray.
  const handX=x+lean+12,handY=y-18+bend
  line(d,'dark',x+10,y-24+bend,handX,handY);line(d,'cream',x+9,y-23+bend,handX-1,handY)
  line(d,'dark',x-10,y-23+bend,x-16,y-12+bend);line(d,'skin',x-9,y-22+bend,x-15,y-13+bend)
  if(n<10){rr(d,bx-15,by-2,bx+15,by+2,'dark',1);box(d,bx-12,by-1,bx+12,by,'gold');bowl(d,bx,by-3,true)}
}

function guest(d,n){
  const x=185,y=95
  el(d,x,y+29,16,3,'shadow')
  // seated body, red jacket and yellow scarf.
  poly(d,'dark',x-15,y+6,x+16,y+6,x+17,y+30,x-14,y+30)
  poly(d,'red',x-12,y+7,x+13,y+7,x+14,y+26,x-11,y+26)
  box(d,x-8,y+8,x+8,y+13,'orange');box(d,x-5,y+13,x+5,y+25,'brick')
  // round face under a bright cap.
  rr(d,x-13,y-14,x+13,y+10,'dark',6);rr(d,x-10,y-12,x+10,y+7,'skin',5)
  rr(d,x-15,y-21,x+15,y-12,'dark',3);rr(d,x-12,y-20,x+12,y-14,'gold',3)
  box(d,x-8,y-20,x+8,y-17,'orange');box(d,x-4,y-17,x+4,y-14,'cream')
  box(d,x-7,y-4,x-3,y-2,'dark');box(d,x+3,y-4,x+7,y-2,'dark');dot(d,x-5,y-3,'white');dot(d,x+5,y-3,'white')
  dot(d,x,y,'orange');rr(d,x-4,y+3,x+4,y+6,'dark',1);box(d,x-2,y+3,x+2,y+4,'red')
  // hands resting near the table and a tiny feedback spark.
  rr(d,x-14,y+8,x-5,y+13,'dark',2);rr(d,x+5,y+8,x+14,y+13,'dark',2)
  box(d,x-11,y+9,x-6,y+11,'skin');box(d,x+6,y+9,x+11,y+11,'skin')
  if(n>=9){dot(d,x+19,y-9,'gold');dot(d,x+21,y-11,'cream');dot(d,x+23,y-9,'gold')}
}

function draw(n=0){
  n=((n%16)+16)%16
  const d=pixels(240,168)
  d.a.fill(P.navy)
  wall(d);floor(d);counter(d);table(d);guest(d,n);service(d,n)
  // plate remains on table from the release frame.
  if(n>=10)bowl(d,170,104,false)
  return d
}
draw.count=16
draw.size=[240,168]
module.exports=draw
