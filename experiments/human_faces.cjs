'use strict'
// Human-proportion identity sheet. Each half-body stays readable at 1x.
const pixels=require('../art/pixels.cjs')
function eye(d,x,y,kind='normal'){
  if(kind==='round'){d.rr(x-2,y-2,x+2,y+2,'k0',1);d.box(x-1,y-1,x,y+1,'c8');d.p(x,y-1,'k0')}
  else if(kind==='sleepy'){d.line('k0',x-2,y,x,y+1,x+2,y);d.p(x+1,y-1,'h1')}
  else if(kind==='small'){d.box(x-1,y-1,x+1,y,'k0');d.p(x,y-1,'c8')}
  else {d.rr(x-1,y-2,x+1,y+1,'k0',1);d.p(x,y-1,'c8')}
}
function brow(d,x,y,kind='soft'){
  if(kind==='heavy')d.line('h0',x-4,y+1,x,y-1,x+4,y+1)
  else if(kind==='raised')d.line('h0',x-3,y-2,x,y-3,x+3,y-1)
  else if(kind==='flat')d.box(x-3,y,x+3,y,'h0')
  else d.line('h0',x-3,y,x,y-1,x+3,y)
}
function ear(d,x,y,skin){d.rr(x-2,y-3,x+2,y+4,'k0',1);d.rr(x-1,y-2,x+1,y+3,skin);d.p(x,y,'s3')}
function mouth(d,x,y,kind='smile'){
  if(kind==='smile')d.line('r2',x-3,y,x,y+2,x+3,y)
  else if(kind==='flat')d.box(x-3,y,x+3,y,'r1')
  else if(kind==='open'){d.rr(x-3,y-1,x+3,y+3,'k0',1);d.box(x-1,y+1,x+1,y+1,'r3')}
  else if(kind==='beard'){d.box(x-2,y,x+2,y,'r1')}
  else {d.p(x-1,y,'r2');d.p(x+1,y,'r2')}
}
function shoulders(d,shirt,skin,style='normal'){
 d.box(16,34,24,43,skin)
 if(style==='broad')d.poly(shirt,4,55,7,43,14,38,26,38,33,43,36,55)
 else if(style==='small')d.poly(shirt,10,55,11,43,16,38,24,38,29,43,30,55)
 else d.poly(shirt,7,55,9,42,15,37,25,37,31,42,33,55)
 d.line('k0',7,55,9,42,15,37);d.line('k0',25,37,31,42,33,55)
}
function oval(d,skin){d.rr(10,10,30,36,'k0',6);d.rr(12,11,28,35,skin,5)}
function square(d,skin){d.box(9,12,31,32,'k0');d.rr(11,11,29,35,skin,2)}
function long(d,skin){d.rr(12,7,28,38,'k0',5);d.rr(14,8,26,37,skin,4)}
function round(d,skin){d.rr(7,13,33,34,'k0',8);d.rr(9,14,31,33,skin,7)}
function pear(d,skin){d.poly('k0',11,9,29,9,32,20,29,37,20,41,11,37,8,20);d.poly(skin,14,10,26,10,29,20,27,35,20,39,13,35,10,20)}
function heart(d,skin){d.poly('k0',9,12,14,8,20,12,26,8,31,12,30,26,24,38,16,38,10,26);d.poly(skin,12,13,15,10,20,14,25,10,28,13,27,25,23,35,17,35,13,25)}
function hair(d,kind,color){
 if(kind==='bun'){d.rr(8,7,32,21,color,6);d.rr(7,3,16,13,color,4);d.box(10,17,30,22,color);d.line('h1',11,11,16,7,23,7,29,12)}
 else if(kind==='short'){d.rr(8,5,32,19,color,6);d.box(10,14,30,20,color);d.line('h1',10,12,16,7,23,7,30,12)}
 else if(kind==='side'){d.poly(color,10,22,10,9,17,3,25,5,31,11,30,22,26,16,23,10,18,10,15,18);d.line('h1',20,5,20,15,24,20)}
 else if(kind==='silver'){d.el(11,12,7,9,color);d.el(29,12,7,9,color);d.rr(13,7,27,20,color,5);d.box(13,17,27,22,color);d.line('h3',12,12,17,8,24,8,29,13)}
 else if(kind==='curls'){for(const [x,y,r] of [[9,13,6],[13,8,6],[20,7,6],[27,9,6],[31,14,6]])d.el(x,y,r,r,color);d.rr(12,12,28,22,color,4)}
 else {d.rr(8,7,32,19,color,7);d.box(11,17,29,21,color)}
}
function glasses(d,x1,x2,y){d.rr(x1-4,y-3,x1+4,y+3,'k0',1);d.rr(x2-4,y-3,x2+4,y+3,'k0',1);d.line('k0',x1+4,y,x2-4,y);d.box(x1-2,y-1,x1+1,y+1,'d5');d.box(x2-2,y-1,x2+1,y+1,'d5')}
function draw(n=0){
 const i=((n%6)+6)%6,d=pixels(40,56)
 if(i===0){ // server, oval face, high bun
  d.box(0,0,39,55,'t0');shoulders(d,'g3','f6');oval(d,'f6');hair(d,'bun','h2');ear(d,10,23,'f6');ear(d,30,23,'f6');brow(d,16,18,'raised');brow(d,24,18,'soft');eye(d,17,21,'normal');eye(d,23,21,'normal');d.p(20,24,'s3');mouth(d,20,28,'smile');d.p(13,26,'v2');d.p(27,26,'v2');d.rr(15,38,25,45,'g2',2);d.box(18,39,22,43,'g5')
 }else if(i===1){ // chef, square jaw, heavy brows, moustache
  d.box(0,0,39,55,'w1');shoulders(d,'c7','s5','broad');square(d,'s5');hair(d,'short','h1');d.rr(7,3,33,12,'c8',5);d.box(10,11,30,14,'c7');d.line('h0',14,13,19,10,25,13);ear(d,9,23,'s5');ear(d,31,23,'s5');brow(d,15,18,'heavy');brow(d,25,18,'heavy');eye(d,16,22,'sleepy');eye(d,24,22,'sleepy');d.line('s3',20,24,19,27,21,27);d.box(16,28,24,30,'h0');mouth(d,20,30,'beard');d.box(17,43,23,45,'r3')
 }else if(i===2){ // office worker, long face, glasses, side part
  d.box(0,0,39,55,'c2');shoulders(d,'b6','c7','normal');long(d,'c7');hair(d,'side','k1');ear(d,12,23,'c7');ear(d,28,23,'c7');glasses(d,16,24,21);brow(d,16,16,'flat');brow(d,24,16,'flat');d.line('s3',20,23,19,27,21,27);mouth(d,20,30,'flat');d.box(18,39,21,48,'b6');d.box(19,40,20,46,'g4')
 }else if(i===3){ // grandmother, pear face, silver curls, glasses
  d.box(0,0,39,55,'t2');shoulders(d,'g4','b7','small');pear(d,'b7');hair(d,'silver','h4');ear(d,11,24,'b7');ear(d,29,24,'b7');glasses(d,16,24,21);brow(d,16,17,'soft');brow(d,24,17,'soft');eye(d,17,22,'sleepy');eye(d,23,22,'sleepy');d.p(20,25,'s3');mouth(d,20,30,'flat');d.line('h1',15,27,17,28);d.line('h1',23,28,25,27);d.rr(16,40,24,46,'g3',2);d.box(18,41,22,44,'r3')
 }else if(i===4){ // child, broad cheeks and pigtails
  d.box(0,0,39,55,'c1');shoulders(d,'r3','f4','small');round(d,'f4');hair(d,'curls','h3');d.el(6,16,5,6,'h3');d.el(34,16,5,6,'h3');ear(d,8,24,'f4');ear(d,32,24,'f4');brow(d,15,19,'soft');brow(d,25,19,'soft');eye(d,16,23,'round');eye(d,24,23,'round');d.p(20,26,'s3');mouth(d,20,30,'open');d.p(13,28,'v4');d.p(27,28,'v4');d.box(15,42,25,45,'r4')
 }else{ // regular, heart face, beard and cap
  d.box(0,0,39,55,'d1');shoulders(d,'t2','b5','broad');heart(d,'b5');hair(d,'beard','h6');d.rr(8,4,32,14,'w2',5);d.box(6,12,34,15,'w4');ear(d,10,24,'b5');ear(d,30,24,'b5');brow(d,15,18,'heavy');brow(d,25,18,'heavy');eye(d,16,22,'small');eye(d,24,22,'small');d.p(20,25,'s3');mouth(d,20,29,'beard');d.line('h0',15,28,17,33,20,35,23,33,25,28);d.box(17,42,23,46,'t4')
 }
 d.box(0,54,39,55,'k1');return d
}
function contact(columns=6){const d=pixels(40*columns,56);for(let i=0;i<6;i++)d.blit(draw(i),i*40,0);return d}
draw.contact=contact;draw.count=6;draw.size=[40,56];module.exports=draw
