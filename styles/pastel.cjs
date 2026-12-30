'use strict'
const pixels=require('../art/pixels.cjs')

// Strawberry gingham and a window full of daisies.
module.exports=function draw(n){
  const d=pixels(160,112)
  const {box,el,rr,p,line,dots,bars,poly,shift}=d
  const cream='fff7d9', milk='fffdf0', sand='f9d9a7', biscuit='d69a76'
  const rose='db7272', coral='fa9583', peach='ffbca1', pink='ffd5be'
  const pine='44877b', leaf='63b398', mint='93d6ac', lime='d6ee9f'
  const gold='df9142', yellow='ffbf53', butter='ffdf79'
  const ink='673d42', brown='8b5049', cocoa='ad6351', toast='d8855a'
  const skin='ffdeae', blush='ff9785', edge='dc8265'
  const round=Math.round
  function flower(x,y,c=milk,heart=yellow){
    el(x-2,y,1,1,c);el(x+2,y,1,1,c)
    el(x,y-2,1,1,c);el(x,y+2,1,1,c);el(x,y,1,1,heart)
  }
  function sprig(x,y,dx,dy){
    const a=x+dx,b=y+dy
    line(pine,x,y,a,b)
    for(let i=1;i<=4;i++){
      const u=x+round(dx*i/5),v=y+round(dy*i/5),s=i%2?1:-1
      el(u+3*s,v,3,1,i%2?leaf:mint);el(u+4*s,v-1,2,1,i%2?mint:lime)
    }
  }
  function pot(x,y,c){
    rr(x-6,y-9,x+6,y,biscuit,3);rr(x-5,y-9,x+5,y-1,c,2)
    rr(x-7,y-10,x+7,y-7,c);box(x-5,y-9,x-2,y-9,milk)
    bars(cream,x-5,y-5,x+4);dots(milk,x-3,y-3,x,y-3,x+3,y-3)
  }

  box(0,0,159,111,'fff0c9')
  for(let x=2;x<160;x+=8)box(x,0,x,66,'ffe8bc')
  for(let y=12;y<65;y+=14)for(let x=85+(y%4)*4;x<160;x+=16){
    dots(milk,x-1,y,x+1,y,x,y-1,x,y+1);p(x,y,sand)
  }
  // Sunshine on a painted timber floor.
  box(0,58,159,79,'a8d9b4')
  for(let x=0;x<160;x+=8)box(x,58,x,79,'8fcab0')
  box(0,57,159,59,milk);box(0,60,159,61,'7fb79c')
  box(0,75,159,77,cream);box(0,78,159,111,'f5bea0')
  box(0,80,159,111,'ffd49f')
  poly('ffe7af',0,80,64,80,119,111,43,111,0,88)
  for(let y of [81,89,100,111]){
    box(0,y,159,y,'f7bc92')
    for(let x=(y*13)%43;x<160;x+=43)line('f7bc92',x,y,x+4,y+9)
    for(let x=7;x<160;x+=29)bars('ffefbc',x,y+3,x+6,x+9,y+3,x+10)
  }

  // Window, garden and striped valance.
  box(3,0,76,55,sand);box(5,0,74,54,milk);box(8,0,71,49,'b3e3dc')
  for(let [x,y] of [[14,24],[48,30],[61,17]]){
    el(x,y,8,2,milk);el(x+2,y-2,4,3,milk);el(x-3,y-1,3,2,milk)
  }
  for(let i=0;i<12;i++){
    const x=10+5*i,y=35+(i*7)%10
    el(x,y+5,6,7,'e9f6b3');el(x+1,y+8,5,7,'c1e5ad')
    dots(cream,x,y+5,x-2,y+4,x+1,y+2)
  }
  for(let x of [25,52]){box(x,9,x+3,52,'f1d9af');box(x,9,x+2,52,milk)}
  box(7,29,72,31,milk);box(1,51,78,54,milk);box(3,55,76,56,biscuit)
  for(let i=0;i<8;i++){
    const x=i*10,c=i%2?cream:peach
    rr(x,0,x+9,13,'f3ad8a',3);rr(x,0,x+9,12,c,3);box(x,0,x+9,8,c)
    box(x+1,8,x+8,8,i%2?milk:coral);bars(milk,x+3,10,x+5)
  }
  for(let x of [14,65]){
    sprig(x,42,3,-13);sprig(x,43,-5,-9)
    flower(x+3,29,coral);flower(x-4,34);pot(x,50,x===14?peach:leaf)
  }
  // Scalloped pendant, cups and trailing greenery.
  box(86,0,87,12,biscuit);rr(84,10,89,14,gold)
  el(87,20,5,5,butter);el(87,20,4,4,milk)
  poly(leaf,82,12,91,12,98,20,75,20)
  poly(mint,83,12,89,12,92,19,78,19)
  for(let x=77;x<98;x+=5)el(x,20,2,1,pine)
  bars(cream,81,16,83,83,14,84)
  for(let i of [-1,1])line(yellow,87+i*8,24,87+i*10,26)
  rr(103,22,156,25,biscuit);box(103,22,156,23,'f9c493')
  for(let x of [108,149])rr(x,26,x+3,30,'ebb086')
  for(let x of [111,123]){
    const c=x===111?coral:leaf
    el(x+4,18,3,2,c);el(x+4,18,2,1,cream)
    rr(x-4,15,x+3,21,c,2);box(x-4,15,x+3,16,milk);dots(cream,x-2,18,x,18)
  }
  sprig(143,14,-10,-12);sprig(141,14,8,-13);pot(142,21,peach)
  line(pine,147,11,154,13,155,31,151,41)
  for(let i=0;i<8;i++)el(153+(i%2?3:-2),13+i*4,2,3,i%2?mint:leaf)
  flower(151,41)

  el(14,99,18,4,'eeb08a')
  for(let x of [7,21])rr(x-1,88,x+1,99,biscuit)
  rr(1,86,26,90,biscuit);rr(1,86,26,88,sand)
  for(let dx of [-12,-5,4,11]){
    let y=50+Math.abs(dx)
    sprig(13,75,dx,y-75);flower(13+dx,y,dx>0?milk:coral)
  }
  rr(4,69,23,85,rose,4);rr(5,69,22,84,coral,4)
  rr(3,68,24,72,peach);bars(cream,6,69,14);flower(13,78,cream,rose)

  // A seated guest in a ribbed beanie.
  el(120,97,24,4,'efb58c')
  for(let x of [110,136])rr(x,84,x+4,97,pine)
  rr(125,56,143,89,pine,6);rr(126,57,142,87,leaf,6)
  rr(128,59,140,85,mint,5);rr(104,83,143,89,pine,2)
  rr(105,83,142,87,leaf,2);box(108,84,140,84,lime)
  rr(109,63,132,84,rose,5);rr(110,64,131,82,coral,5)
  rr(110,65,127,82,peach,4);rr(122,68,130,81,rose,3);rr(123,68,129,80,coral,3)
  function face(x,y,dir,blink,smile){
    rr(x-13,y-9,x+13,y+9,edge,7)
    rr(x-12,y-9,x+12,y+8,skin,6)
    for(let i of [-1,1]){
      const a=x+dir*2+i*5
      el(x+dir+i*8,y+4,3,2,blush);bars(pink,x+dir+i*8-1,y+3,x+dir+i*8)
      if(blink){
        bars(ink,a-1,y+1,a+1);p(a,y,ink)
      } else {
        rr(a-1,y-1,a+1,y+2,ink)
        p(a,y-1,milk);p(a,y+2,brown)
      }
    }
    const a=x+dir*2
    if(smile){line(brown,a-2,y+4,a-1,y+5,a+1,y+5,a+2,y+4)}
    else{el(a,y+5,1,1,brown);p(a,y+6,rose)}
  }
  const nod=n>=6&&n<=12?1:0
  shift(-nod,nod,()=>{
    rr(103,40,135,65,brown,9)
    face(116,57,-1,n===3||n===4||n>=13,n>7)
    rr(127,57,132,62,edge,2);rr(127,58,131,61,skin,2);p(129,60,blush)
    for(let x of [106,111,117,123,128])rr(x-3,47,x+3,x===128?58:53-(x%3),brown,2)
    rr(102,34,135,51,gold,9);rr(103,35,134,49,yellow,9)
    rr(106,35,130,46,butter,6)
    el(119,34,5,4,gold);el(119,33,5,4,butter);el(118,32,3,2,cream)
    for(let x of [110,116,122,128])line(yellow,x,39,x-1,45)
    rr(99,44,137,51,gold,3);rr(100,45,136,50,butter,2)
    for(let x=103;x<136;x+=4){box(x,46,x,49,yellow);p(x+1,46,cream)}
    flower(129,47,milk,coral)
  })
  // Tablecloth and lace.
  el(105,102,32,4,'edb28a')
  for(let x of [82,122]){
    rr(x,85,x+6,101,biscuit,2);box(x+1,88,x+4,99,sand)
  }
  rr(72,72,138,90,rose,5);rr(73,72,137,89,peach,4)
  for(let x=76;x<=133;x+=8)box(x,73,x+3,87,pink)
  for(let y of [74,80,86])box(73,y,137,y+1,pink)
  rr(72,71,138,81,biscuit,5);rr(73,71,137,80,cream,4)
  for(let x=75;x<137;x+=6){
    el(x,88,3,3,cream);p(x,89,coral);p(x,87,coral)
  }
  box(73,85,137,86,milk)
  rr(75,74,105,80,pink,3)
  for(let x=78;x<=102;x+=4)el(x,80,2,1,milk)
  for(let x of [109,122]){rr(x-4,68,x+4,74,edge,3);rr(x-3,69,x+3,73,skin,2)}
  el(130,77,6,1,sand);rr(126,70,134,76,leaf,2);rr(127,70,133,75,mint)
  el(130,70,4,1,cream);bars(biscuit,128,70,132);dots(milk,129,73,131,73)

  // All hand positions are relative to the bowl until its rim is released.
  const lean=[0,1,2,3,5,6,7,8,9,9,9,8,6,4,2,0][n]
  const bend=[0,0,0,0,1,1,2,2,3,3,3,2,2,1,0,0][n]
  const x=[74,75,76,77,79,80,82,84,85,86,86,86,86,86,86,86][n]
  const y=[71,70,70,70,70,71,72,74,76,78,78,78,78,78,78,78][n]
  const pull=[0,0,0,0,0,0,0,0,0,0,1,4,9,15,21,26][n]
  const sx=48+lean,sy=69+bend
  function stroke(x,y,u,v,r,c){
    const k=Math.max(Math.abs(u-x),Math.abs(v-y),1)
    for(let j=0;j<=k;j++)el(round(x+(u-x)*j/k),round(y+(v-y)*j/k),r,r,c)
  }
  function arm(a,b,h,k){
    const u=round((a+h)/2),v=Math.max(b+3,k)
    for(const [r,c] of [[3,edge],[2,skin]]){
      stroke(a,b,u,v,r,c);stroke(u,v,h,k,r,c)
    }
    stroke(a,b,u-2,v-1,4,biscuit);stroke(a,b,u-2,v-1,3,milk)
    bars(sand,u-5,v,u-3)
  }
  el(48,99,20,4,'ebb087');el(48,99,13,2,'dd987f')
  for(let a of [42,54]){
    rr(a-3,83,a+3,97,biscuit,2);box(a-2,85,a+2,95,milk)
    rr(a-4,94,a+6,99,brown,2);rr(a-3,94,a+5,97,cocoa,2)
    bars(peach,a,95,a+2)
  }
  arm(sx+5,sy-2,x+2-pull-round(pull*.3),y-3)
  const hem=88+bend
  poly(pine,sx-9,sy-4,sx+6,sy-4,61,hem,36,hem)
  poly(leaf,sx-8,sy-3,sx+5,sy-3,59,hem-1,38,hem-1)
  poly(mint,sx-4,sy-2,sx+3,sy-2,56,hem-3,43,hem-3)
  rr(sx-8,sy-6,sx+7,sy+1,cream,3)
  line(leaf,sx-5,sy-4,sx-1,sy+3,sx+4,sy-4)
  for(let a=40;a<60;a+=5)el(a,hem-2,2,1,cream)
  el(38,80,5,2,cream);el(40,82,2,4,milk);p(38,81,peach)
  flower(53,hem-7,cream,coral)
  shift(lean-3,bend,()=>{
    el(34,44,9,9,brown);el(34,43,8,8,cocoa);el(32,41,5,4,toast)
    bars(peach,29,40,31,33,39,35)
    rr(30,40,64,66,brown,10);rr(31,41,63,64,cocoa,10)
    face(50,57,1,n===8||n===9,true)
    rr(34,55,39,62,edge,2);rr(35,56,39,61,skin,2);p(37,59,blush);p(37,62,milk)
    poly(brown,31,51,38,42,53,41,61,45,64,54,60,53,56,49,54,52,48,54,43,54,41,59,38,56)
    poly(cocoa,32,50,38,42,52,41,60,45,63,52,58,49,55,46,53,50,47,52,42,52,40,56,37,53)
    bars(toast,35,48,42,38,46,49,40,44,51,53,45,56,57,47,59)
    bars(peach,39,46,42,44,45,46);p(49,45,sand)
    el(32,49,4,2,leaf);el(36,45,2,4,mint);flower(35,48,milk,yellow)
    flower(30,51,coral,cream)
  })
  if(n>=7)el(86,78,n===7?7:12,1,'e7a788')
  // Painted porcelain, noodles, an egg and spring onion.
  rr(x-6,y-3,x+6,y,rose,2)
  poly(rose,x-12,y-9,x+12,y-9,x+10,y-4,x+5,y-1,x-5,y-1,x-10,y-4)
  poly(milk,x-11,y-9,x+11,y-9,x+9,y-4,x+4,y-2,x-4,y-2,x-9,y-4)
  bars(peach,x-6,y-3,x+6);dots(coral,x-5,y-5,x,y-5,x+5,y-5)
  el(x,y-9,12,4,rose);el(x,y-9,11,3,milk);el(x,y-9,10,2,gold)
  for(let i=-7;i<5;i+=4)line(butter,x+i,y-9,x+i+2,y-11,x+i+4,y-9)
  el(x+4,y-11,4,2,milk);el(x+4,y-11,2,1,yellow)
  dots(pine,x-6,y-10,x-5,y-11,x-3,y-9,x+1,y-8,x+7,y-9)
  dots(leaf,x-7,y-11,x-4,y-11,x-2,y-9,x-4,y-8)
  for(let i of [-1,0,1]){
    const a=x+i*6,b=y-14-(i===0?3:0)
    for(let j=0;j<9;j++){
      const v=round(Math.sin((j+n*.5+i)*.7)*1.25)
      p(a+v,b-j,milk);if(j<5)p(a+v+1,b-j,cream)
    }
  }
  const handX=x-8-pull,handY=y-2+(n>=11?1:0)
  arm(sx-6,sy,handX,handY)
  rr(handX-3,handY-3,handX+3,handY+2,edge,2)
  rr(handX-2,handY-2,handX+2,handY+1,skin)
  bars(cream,handX-1,handY-2,handX+1)
  return d
}
