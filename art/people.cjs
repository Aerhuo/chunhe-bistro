const pixels=require('./pixels.cjs')
const details=require('./details.cjs')
const {component}=require('./room.cjs')

// All actors share foot contact at (94,110). The slide of the planted shoe
// cancels the distance covered by the actor over its 12 px half-stride.
function legs(d,step,back,kind,seated){
  const {box,line,p,rr,poly,bars}=d
  const shoes=kind===3?'b4':kind===1?'d2':'w2'
  for(const i of [1,0]){
    let s=(step+i*6)%12,lift=step<0?0:[0,0,0,0,0,0,0,2,4,4,3,1][s]
    let diff=step<0?0:(s<6?6-2*s:-6+2*(s-6))
    let hip=94+(i?4:-4),x=hip+(back?0:diff)+(i?0:-1)
    let y=110-lift-(back?Math.round(diff/2):i?1:0)
    if(seated){x+=7; y-=4}
    poly('k0',hip-4,93,hip+3,93,x+3,y-2,x-3,y-3)
    poly(i?'d0':'t0',hip-3,94,hip+2,94,x+2,y-5,x-2,y-4)
    box(x-3,y-6,x+2,y-3,'k1');box(x-2,y-6,x+1,y-4,kind===0?'b6':'d2')
    let toe=back?3:6
    rr(x-4,y-4,x+toe,y,'k0');rr(x-3,y-3,x+toe-1,y-1,shoes)
    bars(i?'w3':'w5',x,y-3,x+2)
    if(kind===1||kind===3)box(x-3,y-1,x+toe-1,y-1,'b6')
  }
}
function waitressHead(d,blink,back){
  const {p,box,rr,bars,dots,line,el,poly}=d
  if(back){
    rr(78,54,107,79,'h0',8)
    rr(79,55,106,78,'h1',8)
    rr(79,55,105,75,'h2',8)
    rr(80,55,102,68,'h3',6)
    bars('h4',81,61,86,83,59,89,92,57,99,99,59,101,88,61,92,99,61,103)
    bars('h5',82,60,84,86,57,89,93,56,98)
    line('h1',87,75,95,72,100,68)
    line('h1',96,75,101,72)
    bars('h2',85,74,91,98,75,101)
    rr(93,60,107,71,'g1',4);rr(94,61,106,70,'g3',4);rr(96,62,104,68,'g5',3)
    rr(94,51,110,65,'h0',5);rr(95,52,109,63,'h2',5);rr(96,52,107,61,'h3',4)
    bars('h4',96,56,100,99,54,105,103,56,106);bars('h5',98,54,102)
    d.pic(94,61,'..xx.../.xYYx../xYWWYx./.YWRWYx/.xYWYx./..xxx..',{x:'h1',W:'c7',Y:'w7',R:'r3'})
    return
  }
  details(d).waitressFace()
  // Keep the face clear of stray hair pixels and align both eyes.
  bars('s5',89,69,104,89,70,104,89,71,104,89,72,104,90,73,103,91,74,102)
  bars('h2',91,67,94,100,67,102)
  bars('ef8860',89,73,92,90,74,92,101,73,104,101,74,103)
  dots('s6',90,73,102,73)
  if(blink){
    bars('h0',91,71,94,100,71,102);dots('h0',92,70,93,70,101,70)
  }else{
    box(92,69,94,72,'h0');p(91,69,'h0');box(100,69,102,72,'h0')
    dots('b8',93,69,101,69);dots('h4',93,72,101,72)
  }
  bars('h1',95,74,98,96,75,97);bars('r4',96,75,97);p(97,72,'s4')
}
function guestFace(d,kind,blink,eat,back){
  const {box,p,bars,dots,rr,line,poly,el}=d
  const h=kind===1?['k0','d0','d1','d2']:kind===2?['k1','b1','b2','b3']:['h1','h2','h3','h4']
  // Hair mass, collar and near ear
  rr(78,53,107,79,h[0],8);rr(79,54,106,78,h[1],8)
  rr(80,54,105,69,h[2],7);rr(82,55,102,64,h[3],5)
  if(!back){
    rr(83,59,107,80,'k0',7);rr(84,60,106,79,'s3',6);rr(86,61,106,78,'s4',6)
    rr(87,61,105,78,'s5',5);box(87,66,104,73,'s5')
    rr(80,68,86,74,h[0],2);rr(81,69,85,73,'s4');bars('s2',82,71,84,84,72,84)
    bars('ef8860',89,73,92,90,74,92,102,73,105,102,74,104)
    bars('h1',91,67,94,100,67,103)
    for(let x of [93,102]){
      if(blink){bars('h1',x-1,71,x+1);p(x,70,'h1')}
      else{box(x-1,69,x+1,72,h[0]);p(x,69,'b8');p(x,72,'h3')}
    }
    if(eat){rr(95,74,99,77,'k1');box(96,76,98,76,'r4')}
    else{bars('h2',96,75,98);p(99,74,'h2')}
    if(kind===2){
      for(let x of [92,102]){rr(x-4,68,x+4,74,'b0',2);rr(x-3,69,x+3,73,'s5');if(blink){bars('k2',x-1,71,x+1)}else box(x,70,x+1,72,'k1');bars('b8',x-2,69,x-1,x-2,70,x-2)}
      bars('b1',83,70,88,96,70,98)
      // silver temples, swept-back forelock
      poly('b1',79,62,83,56,94,53,103,57,106,62,98,61,89,65,86,72,83,67)
      poly('b3',80,62,85,56,93,54,100,56,105,61,98,59,89,63,86,69,83,65)
      bars('b5',82,59,86,85,57,90,90,55,96,87,60,90,92,58,99,83,63,84)
      bars('b6',86,57,88,91,55,94)
      bars('b2',94,74,96,99,74,101)
    }else{
      poly(h[0],79,63,86,57,98,58,105,62,107,66,101,64,97,62,94,66,93,64,89,67,87,69,86,73,84,68,80,67)
      poly(h[2],80,62,88,57,97,58,104,62,105,64,99,62,96,61,94,64,93,62,87,66,86,69,84,65)
      bars(h[3],82,61,85,85,59,91,89,61,92,99,61,101)
    }
  }
  if(kind===1){
    // Faded blue mechanic's cap
    rr(76,51,106,64,'k0',5);rr(77,52,105,63,'d1',5)
    rr(77,52,100,61,'d2',5);rr(82,52,99,58,'d3',3)
    bars('d4',82,54,85,87,52,94,95,53,96)
    box(78,59,104,62,'d2');bars('d3',78,60,82,85,59,101)
    rr(88,50,94,52,'d0');bars('d3',89,50,92)
    if(!back){
      rr(91,60,111,64,'d0');box(92,61,110,62,'d3')
      bars('d4',93,61,106,108,62,110);box(92,63,109,63,'d1')
      rr(95,54,101,59,'b7');p(97,55,'r2');box(97,56,99,57,'r3')
    }else{rr(85,60,99,64,'d0');box(86,62,98,63,'d4');bars('d2',88,62,89,93,62,94)}
  }
  if(kind===3){
    rr(73,60,81,78,'h0',4);rr(74,61,80,77,'h2',3)
    bars('h4',75,64,77,74,67,75,80,58,85,85,55,92,91,54,96)
    rr(77,61,81,66,'v1');box(78,62,80,64,'v4');p(79,62,'c7')
    dots('h5',84,57,85,57,88,56)
  }
  if(kind===4){
    // Turned-up ochre cap and scarf.
    rr(77,51,106,64,'k1',6);rr(78,52,105,63,'w3',6)
    rr(79,52,103,62,'w5',5);rr(82,52,98,59,'w6',4)
    for(let x of [83,88,93,98,103])line('w4',x,60,x+1,55)
    rr(76,59,107,64,'h1',2);rr(77,60,106,63,'w5');bars('w7',79,60,98)
    rr(84,59,88,64,'v1');box(85,60,87,63,'c6');p(86,61,'r3')
    rr(89,48,96,52,'w2');rr(90,48,95,51,'w6');p(92,48,'c7')
    if(back){rr(82,64,103,78,'h1',5);rr(83,65,101,74,'h2',4);bars('h3',86,69,95,92,70,97)}
  }
}
function guestBody(d,kind,back){
 const {rr,box,poly,line,bars,p}=d
 const c=['','d','t','v','w'][kind]
 rr(82,78,105,100,'k0',6);rr(83,79,104,99,c+1,5);rr(85,79,103,97,c+2,4)
 rr(88,79,101,95,c+3,3);box(88,90,99,96,c+2);box(90,90,91,94,c+3)
 if(back){
   rr(81,81,105,98,'d0',4);rr(82,82,104,97,'d1',4)
   box(85,85,101,88,'d2');bars('d4',87,86,98,87,87,90,95,87,98)
   line('d2',88,94,95,94,98,95)
   return
 }
 poly('b7',89,79,102,79,97,87)
 poly(c+1,87,80,89,86,91,85,97,89)
 line('b5',96,87,96,97)
 p(98,89,'b7');p(98,94,'b7')
 if(kind===1){box(87,87,93,91,'d1');box(88,87,92,90,'d3');p(90,88,'b7')}
 if(kind===3){rr(95,81,98,89,'w4');rr(95,81,98,84,'w7')}
 if(kind===4){rr(85,78,104,83,'r0');rr(86,79,103,82,'r3');box(93,82,96,92,'r2');box(94,83,95,89,'r3')}
}
function sleeve(d,kind,swing,back){
 const {poly,rr,line,box,p}=d
 const c=['b','d','t','v','w'][kind],x=85-swing
 poly('k0',84,81,89,82,x+5,94,x+1,96,x-3,93,x-4,89)
 poly(kind?c+1:'b4',84,82,88,83,x+4,93,x+1,94,x-2,92,x-3,89)
 poly(kind?c+3:'b7',84,82,88,83,x+2,90,x-2,90,x-3,88)
 rr(x-2,91,x+4,97,'k1',2);rr(x-1,92,x+3,96,'s3');rr(x,92,x+3,94,'s5')
 line(kind?c+4:'b6',x-2,90,x+3,90)
 if(back){
    const y=92+Math.round(swing*.5)
    rr(101,81,108,y+3,'k1',3);rr(102,82,107,y,kind?c+3:'b7',2)
    rr(102,y-1,107,y+2,'s3');box(103,y-1,106,y,'s5')
 }
}
function seatedArm(d,kind,action){
 const {poly,line,box,p,rr,bars}=d
 const c=['b','d','t','v','w'][kind]
 let x=92+Math.round(3*action),y=88-Math.round(10*action)
 if(kind===1||kind===4){x-=3;y=94-Math.round(17*action)}
 poly('k0',84,81,89,82,88,87,x+1,y-2,x+2,y+4,86,94,81,92,81,85)
 poly(c+2,84,82,88,83,87,89,x,y-1,x+1,y+3,86,93,82,91,82,85)
 poly(c+3,84,82,87,83,86,90,83,89,82,86);bars(c+4,83,84,85,83,85,84)
 rr(x-3,y-2,x+4,y+3,'k1',2);rr(x-2,y-1,x+3,y+2,'s3');box(x-1,y-1,x+2,y+1,'s5')
 if(kind===2 || kind===3){
   details(d).cup(x+7,y+2)
 } else {
   line('w0',x-6,y-5,x+9,y+1);line('w1',x-5,y-7,x+9,y)
   line('w6',x-4,y-6,x+8,y)
   if(action>.05){let dist=3+Math.round(9*action);line('c6',x+9,y+1,x+8,y+dist);line('w7',x+7,y+1,x+6,y+dist-1)}
 }
}
function actor(kind,dir,step=-1,blink=false,carry=false,sit=false,eating=0){
 const d=pixels(176,128),k=details(d)
 let back=dir==='up', bob=step<0?0:[0,0,-1,-1,-1,0][step%6],arm=step<0?0:Math.round(Math.cos(step*Math.PI/6)*5)
 legs(d,step,back,kind,sit)
 d.shift(0,bob,()=>{
    if(kind===0){
      if(back){
        d.rr(82,77,106,99,'k0',4);d.rr(83,78,105,97,'g2',3)
        d.box(85,78,102,87,'b7')
        d.line('g2',87,77,100,89);d.line('g2',88,77,101,89);d.line('g2',101,77,88,89);d.line('g2',102,77,89,89)
        d.box(85,88,104,89,'b7');d.rr(92,87,97,90,'b5')
        d.line('b7',97,89,101,93);d.line('b7',92,89,89,93)
      }else k.apron()
      if(carry && !back)k.carryArms()
      else if(carry){
        sleeve(d,0,arm,false)
        rrTray(d)
      }
      else sleeve(d,0,arm,back)
      waitressHead(d,blink,back)
    }else{
      guestBody(d,kind,back)
      if(!sit)sleeve(d,kind,arm,back)
      guestFace(d,kind,blink,!!(eating>.72),back)
      if(sit && eating>=0)seatedArm(d,kind,eating)
      else if(sit)sleeve(d,kind,0,back)
    }
 })
 return d.crop(42,42,105,80,dir==='left')
}
function rrTray(d){
  d.rr(102,84,131,87,'k0');d.box(103,85,130,86,'w2');d.box(103,85,130,85,'w5')
  d.rr(100,82,108,89,'k1',2);d.rr(101,83,107,88,'b7',2)
  d.rr(105,84,110,87,'k1');d.box(106,84,109,86,'s5')
}
function chopsticks(kind,dir,eating){
 const d=pixels(116,112)
 seatedArm(d,kind,eating)
 return d.crop(78,68,32,36,dir==='left')
}
module.exports={actor,chopsticks}
