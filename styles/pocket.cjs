// Four inks, one 120x84 tile. All coordinates are native LCD pixels.
const pixels=require('../art/pixels.cjs')
module.exports=function draw(n){
  const d=pixels(120,84), [K,B,G,Y]=[0x142342,0x246676,0x76c79b,0xffedac]
  const {p,box,el,line,rr,poly,dots}=d, r=Math.round
  const stamp=(x,y,s)=>d.pic(x,y,s,{x:K,b:B,g:G,o:Y})
  const ease=(a,b)=>{const u=Math.min(1,Math.max(0,(n-a)/(b-a)));return u*u*(3-2*u)}
  const lean=ease(0,8)*(1-ease(10,15)), slide=ease(0,9), drop=ease(2,9),release=ease(9,15)
  const hx=29+r(11*lean),hy=28+r(5*lean)
  const bx=55+r(15*slide),by=50+r(15*drop)
  function hatch(x,y,u,v,c){
    for(let j=y;j<=v;j++)for(let i=x+((x+j)&1);i<=u;i+=2)p(i,j,c)
  }
  function segment(x,y,u,v,a,c){
    let len=Math.max(1,Math.abs(x-u),Math.abs(y-v))
    for(let i=0;i<=len;i++)el(r(x+(u-x)*i/len),r(y+(v-y)*i/len),a,a,c)
  }

  // Shopfront beyond the open kitchen, bamboo blinds and split curtains.
  box(0,0,119,83,B)
  box(4,8,114,45,G)
  hatch(5,12,113,18,B)
  box(4,9,76,12,B)
  for(let x of [2,20,74,111]){
    box(x,0,x+5,46,K);box(x+1,10,x+3,45,B)
  }
  box(6,19,18,42,Y); box(23,16,46,38,Y); box(80,12,110,45,Y)
  for(let i=30;i<46;i+=4)box(i,17,i,40,G)
  for(let j=0;j<3;j++){
    let x=48+j*8,y=30+j%2*3
    box(x,y,x+5,38,B);box(x+1,y-2,x+4,y-2,B);box(x+2,y+2,x+3,y+5,G)
  }
  box(0,38,119,44,K);box(1,39,118,40,G);box(0,42,119,42,B)
  for(let x=0;x<120;x+=10){box(x,47,x+7,59,G);line(B,x+2,49,x+2,59)}
  box(0,0,119,2,K)
  for(let i=0;i<6;i++){
    const x=i*21-6, y=[13,10,10,12,9,11][i]
    rr(x,-3,x+19,y,K,2);box(x+1,1,x+18,y-2,B)
    box(x+2,y-3,x+17,y-3,G);box(x+2,0,x+3,y-4,K)
    stamp(x+7,1,'..gg../g.gg.g/gg..gg/..oo../gg..gg/g.gg.g/..gg..')
  }
  // Pleated paper lantern.
  line(K,6,0,6,17);box(2,12,10,35,K);rr(-2,14,14,33,K,5)
  rr(-1,15,13,31,Y,4)
  for(let j=0;j<5;j++){
    let y=17+j*3
    line(G,0,y,11,y);box(10,y+1,12,y+1,G);p(12,y,B)
  }
  line(K,6,34,6,37);box(4,37,8,42,K);line(B,5,38,5,41)
  box(0,55,119,83,K)
  for(let x=0;x<120;x+=9)box(x,58,x+6,82,B)

  // The hungry guest, with a double-folded fisherman's cap.
  let joy=ease(6,12),gx=96-r(2*joy),gy=39-r(2*joy)+r(2*ease(13,15))
  function guest(x,y){
    el(98,64,22,20,K);el(98,64,20,18,B)
    for(let i=0;i<3;i++)line(G,102+i*4,52,108+i*4,60)
    el(95,50,16,6,K);el(95,50,14,4,G);el(93,49,12,3,B)
    el(x,y-3,18,16,K)
    rr(x-16,y-7,x+13,y+11,K,7)
    rr(x-15,y-6,x+12,y+10,G,6);rr(x-15,y-6,x+8,y+9,Y,6)
    el(x+10,y-4,5,7,K)
    stamp(x+8,y-1,'..xxxx./.xoooox/xoobbox/xooogox/.xoggx./..xxx..')
    line(K,x-6,y-9,x-4,y-4,x-2,y-9,x+3,y-5,x+6,y-10)
    poly(K,x,y-10,x+6,y-1,x+9,y-2,x+9,y-11)
    if(n>=10){
      stamp(x-14,y-1,'..xx.......xx../.xxxx.....xxxx./xx..xx...xx..xx')
      stamp(x-10,y+4,'xxxxxx/xbbbx./.xggx./..xx..')
    }else{
      for(let u of [-12,-3]){
        rr(x+u,y-2,x+u+2,y+2,K);p(x+u+1,y-1,Y)
      }
      rr(x-9,y+4,x-6,y+7,K)
    }
    stamp(x,y+3,'.b.b.b/b.b.b.')
    el(x+3,y-29,6,6,K);el(x+3,y-29,5,5,G)
    stamp(x-1,y-33,'..ooo.g./.oooooo./oo.oo.o./.o.oggg./..ggbgb./gbgbgbb.')
    rr(x-17,y-25,x+17,y-7,K,10)
    rr(x-16,y-24,x+16,y-8,B,9)
    rr(x-15,y-24,x+9,y-8,G,8)
    line(Y,x-12,y-17,x-8,y-21,x-4,y-22)
    for(let i=-13;i<10;i+=7)stamp(x+i,y-18,'..xxx../.xxoxx./xxoooxx/.xxoxx./..xxx..')
    rr(x-19,y-13,x+18,y-6,K,2);rr(x-18,y-12,x+17,y-7,G)
    box(x-17,y-12,x+14,y-12,Y);box(x+9,y-11,x+17,y-7,B)
    for(let i=-16;i<17;i+=3)line(i>=9?K:B,x+i,y-10,x+i-1,y-7)
    if(n>=9){
      const u=x-29,v=y-18-r(4*joy)
      stamp(u,v,'.xxx..xxx./xoooxoooox/xobggbbbbx/xobbbbbbbx/.xbbbbbbx./..xbbbbx../...xbbx.../....xx....')
      dots(Y,u-3,v+5,u+2,v-2,u+10,v-1)
    }
  }
  guest(gx,gy)
  // Counter, long reflections, and a folded linen mat.
  poly(K,45,56,119,56,119,83,36,83)
  poly(G,46,57,119,57,119,74,39,74)
  poly(Y,48,58,119,58,119,67,43,67)
  line(Y,42,69,68,69,68,70,83,70)
  line(Y,96,69,119,69);line(Y,87,72,112,72)
  hatch(41,73,119,74,B)
  box(39,76,119,77,B);box(39,76,119,76,Y)
  for(let i=43;i<120;i+=17)box(i,79,i+14,83,B)
  poly(B,57,59,84,59,88,69,52,69)
  line(G,56,67,85,67)
  // Knuckles wrapped round a pair of chopsticks.
  el(102,61,9,2,G);rr(94,53,110,61,K,3);rr(95,54,109,60,B,3)
  rr(92,53,102,61,K,3);rr(93,54,101,60,G,2);rr(93,54,100,58,Y,2)
  let up=r(2*joy)
  line(K,78,53-up,102,60);line(K,79,50-up,103,59)
  stamp(94,55,'..xxx../.xooox./xoooogx/.xxoogx/...xxx.')
  // Cup with two porcelain rings.
  el(113,67,7,2,B)
  stamp(108,55,'.xxxxxxxxx./xgggggggggx/xbxxxxxxxbx/xgbbbbbbbgx/xogggggggbx/xooogggggbx/xbbbbbbbbbx/xooogggggbx/xooogggggbx/.xggggggbx./.xbbbbbbbx./..xxxxxxx..')

  // Dress and the apron tie. The waist stays centred over the feet.
  const sx=hx-2,sy=hy+17
  poly(K,13,83,19,55,sx-6,sy-6,sx+7,sy-7,40,67,46,83)
  poly(B,16,83,21,54,sx-4,sy-5,sx+6,sy-6,37,66,43,83)
  poly(G,20,83,25,66,sx+4,sy+1,sx+9,sy+1,40,67,45,83)
  poly(Y,25,83,28,67,sx+6,sy,sx+8,sy,39,65,41,83)
  poly(G,sx+6,sy-5,sx+9,sy-5,sx+13,sy+3,40,66,34,66)
  poly(Y,sx+6,sy-4,sx+8,sy-4,sx+11,sy+3,38,65,35,65)
  segment(sx-5,sy-6,sx+7,sy+5,2,K)
  segment(sx-5,sy-6,sx+7,sy+5,1,Y)
  poly(K,19,62,9,58,10,66,17,67,11,74,15,76,21,68)
  poly(Y,18,64,11,61,12,65,17,66,14,72,19,66)
  segment(19,65,38,66,2,K);segment(19,65,38,66,1,Y)
  line(B,30,71,28,83);line(B,37,71,38,80)
  // Bun, knotted scarf, curls, cheek and lashes.
  function server(x,y){
    el(x-13,y-15,10,9,K);el(x-14,y-16,8,6,B)
    stamp(x-21,y-20,'...gggg.../..ggggbb../.ggggbb.../.gg.bb..xx/.gb.b..xxx/bb.b..xxxx')
    el(x,y-1,17,16,K)
    el(x+3,y+3,13,12,K);el(x+3,y+3,12,11,G);el(x+6,y+3,9,10,Y)
    rr(x+9,y-1,x+16,y+7,K,3);rr(x+3,y-3,x+14,y+8,Y,4)
    box(x+13,y+1,x+15,y+4,Y)
    poly(K,x-15,y-4,x-9,y-13,x+5,y-13,x+15,y-10,x+17,y-4,x+11,y-5,x+7,y-9,
      x+9,y-4,x+3,y-5,x,y-8,x-2,y+2,x-4,y+4,x-6,y+9,x-10,y+8,x-9,y+12,x-14,y+10)
    stamp(x-10,y+1,'..xxx../.xooox./xobboox/xooogox/.xoggx./..xxx..')
    stamp(x-9,y-13,'.....ggggggbb../...ggggggbbbbb./..gggggbgbb.bb./.gbgggb.b.b..b./.bbgbb..b....../b.bbb........../..b............')
    stamp(x-21,y-14,'.xxx...xx../xooox.xoox./xogooxooox./.xggoxggx../..xxooxx.../.xogxxogx../xogx..xogx./.xx....xx..')
    line(K,x+3,y-3,x+6,y-4,x+8,y-3)
    if(n===6||n===7||n>=14)stamp(x+3,y,'..xxx./xx..xx')
    else stamp(x+2,y-1,'xx.xx./.xxxxx/..xoxx/..xxxx/..xxx.')
    stamp(x-2,y+4,'.b.b.b/b.b.b.')
    stamp(x+7,y+6,'x...x/.xxx./.xgx./..x..')
  }
  server(hx,hy)
  // Steam curls are redrawn in phase as the bowl travels to the mat.
  for(let i=0;i<2;i++){
    const x=bx-4+i*8, y=by-14-i*3
    for(let j=0;j<14;j++){
      const dx=r(1.8*Math.sin(j*.49+n*.27+3*i))
      if(j<11||j%2===1)box(x+dx,y-j,x+dx+Number(j<8),y-j,Y)
    }
  }
  if(n>=6)el(70,65,4+r(drop*8),1+r(drop),K)
  function noodles(x,y){
    rr(x-6,y-4,x+6,y,K);box(x-4,y-1,x+4,y-1,G)
    poly(K,x-13,y-10,x+13,y-10,x+10,y-4,x+5,y-1,x-5,y-1,x-10,y-4)
    poly(Y,x-11,y-9,x+11,y-9,x+9,y-5,x+5,y-3,x-5,y-3,x-9,y-5)
    poly(G,x+4,y-8,x+11,y-9,x+9,y-5,x+5,y-3,x+2,y-3)
    el(x,y-10,13,4,K);el(x,y-10,12,3,Y);el(x,y-10,10,2,B)
    stamp(x-9,y-15,'..xxx..../.xooox.../xooggoox./xogggogo./.oooooogo/gggggoggo')
    stamp(x,y-16,'.......xx/..xx..xxx/.xgxxxxbx/xgggxxbx./bgogoox../bobgogo../ggogoog..')
    line(B,x-6,y-5,x+5,y-5);dots(K,x-3,y-4,x+3,y-4,x,y-4)
  }
  noodles(bx,by)
  // Elbow and wrist return separately, leaving the bowl fixed at frame 9.
  const wx=bx-9-r(23*release),wy=by-3-r(7*release)
  const ex=sx+1+r(6*lean),ey=sy+12+r(3*lean)
  for(let z=0;z<2;z++){
    segment(sx-2,sy+2,ex,ey,6-z,z?B:K)
    segment(ex,ey,wx,wy,4-z,z?G:K)
    el(wx,wy,5-z,4-z,z?Y:K)
  }
  segment(ex+1,ey-1,wx,wy-1,2,Y)
  line(K,wx+1,wy-1,wx+4,wy-1);line(B,wx+2,wy+1,wx+4,wy+1)
  segment(ex-5,ey-2,ex+4,ey-6,2,K)
  segment(ex-5,ey-2,ex+4,ey-6,1,Y)
  line(G,sx-5,sy+1,sx-4,sy-1,sx-2,sy-1)
  // Foreground pile of matching bowls.
  for(let j=0;j<3;j++){
    const y=77-j*6
    el(4,y,13,8,K);el(4,y,11,7,G);el(4,y,8,6,Y)
    el(4,y,13,4,K);el(4,y,11,3,B)
    line(Y,1,y-2,9,y-2,12,y-1)
    dots(B,1,y+5,5,y+5,9,y+5)
  }
  return d
}
