const pixels=require('./pixels.cjs')
const details=require('./details.cjs')

function component(name,x,y,w,h,mirror=false) {
  const d=pixels(202,128)
  details(d)[name]()
  return d.crop(x,y,w,h,mirror)
}

function windowBay(reverse=false) {
  const d=pixels(110,95)
  const {w,h,a,shift,val,p,get,box,l,line,dots,bars,el,poly,rr,pic,copy,pal,crop,blit,replace}=d;
  box(0,0,109,94,'k1')
  box(1,0,107,91,'t1')
  box(3,5,106,65,'a7dfd3');box(3,25,106,64,'ceebcc');box(3,48,106,67,'g6')
  // Layers of foliage behind the glazed panes.
  for(let i=0;i<8;i++){
    let x=3+i*16,y=40+Math.round(7*Math.cos(i*1.8))
    el(x,y,13,8,'g6');el(x-3,y-3,9,5,'g7');box(x-5,y+3,x+8,y+9,'g6')
  }
  for(let x=5;x<=86;x+=41){
    box(x,48,x+28,62,'c5')
    for(let j=0;j<5;j++)box(x+j-4,47-j,x+30-j,47-j,'t2')
    box(x,43,x+26,43,'t4');box(x,49,x+26,49,'c1')
    for(let i=0;i<4;i++)box(x+3+6*i,51,x+6+6*i,60,'t2')
  }
  for(let x of [15,82]){
    line('w1',x+1,66,x,35,x-14,22);line('w2',x+2,66,x+1,35,x-13,22)
    line('w1',x,37,x+17,19);line('w2',x+1,38,x+17,20)
  }
  for(let i=0;i<28;i++){
    let x=(i*37+3)%114-3,y=i<16?Math.floor(15+11*Math.cos(x*.09)+Math.sin(i)*3):58+(i*7)%9
    if(y<5)continue
    let c=i<16?(i%3===1?4:5):3
    el(x,y,10,7,'g'+(c-1));el(x-2,y-1,10,6,'g'+c)
    el(x-3,y-3,7,4,'g'+(c+1));el(x-4,y-6,4,2,'g'+(c+2))
    bars('g'+(c+2),x+1,y-4,x+3,x-6,y-1,x-5,x-3,y-2,x-2)
    dots('g'+(c+3),x-7,y-5,x-6,y-5,x,y-4)
  }
  for(let x of [0,25,52,79,105]){
    box(x,0,x+4,66,'t0'); box(x,2,x+2,64,'t2');box(x,4,x,63,'t5');box(x+2,30,x+2,57,'t3')
  }
  for(let y of [0,12,37,64]){
    box(0,y,109,y+4,'t0');box(0,y+1,108,y+3,'t2');box(1,y,108,y,'t5')
    if(y===12)for(let j=0;j<4;j++){let x=j*27+9;box(x,3,x+9,12,'t1');box(x+2,5,x+7,11,'g6');box(x+3,5,x+6,9,'g7')}
  }
  box(0,66,109,72,'w1');box(0,66,109,68,'w6');box(0,68,109,68,'w8');box(0,69,109,69,'w4')
  for(let x=0;x<108;x+=9){
    box(x,73,x+7,90,'t2');box(x,74,x+1,90,'t3');box(x+7,75,x+7,90,'t0')
  }
  box(1,90,108,93,'t0');box(1,90,108,90,'t3')
  return d.crop(0,0,110,95,reverse)
}

function board(){
  const d=pixels(108,26)
  const {w,h,a,shift,val,p,get,box,l,line,dots,bars,el,poly,rr,pic,copy,pal,crop,blit,replace}=d;
  rr(0,0,107,25,'k0',3);rr(1,1,106,23,'w3',2);rr(2,1,105,22,'w6',2)
  rr(3,2,104,21,'w2',2);rr(4,3,103,20,'w0',2);rr(5,4,102,19,'k2',2)
  bars('w8',6,1,33,54,1,78,77,2,96);bars('h1',16,6,59,67,17,83,20,16,32)
  // Hand-set sign 春和小馆
  const text=[
    ['......#......','.###########.','.....#.......','..#########..','....#...#....','#############','..#.......#..','.#.#######.#.','#..#.....#..#','...#######...','...#.....#...','...#######...','...#.....#...'],
    ['.....#.......','..###........','...#...######','######.#....#','...#...#....#','..###..#....#','..##.#.#....#','.#.#.#.#....#','#..#...#....#','...#...#....#','...#...######','...#...#....#','...#.........'],
    ['......#......','......#......','......#......','......#......','..#...#..#...','..#...#...#..','.#....#...#..','.#....#....#.','#.....#....#.','......#.....#','......#......','......#......','....###......'],
    ['.#......#....','.#.......#...','.####.#######','#..#..#.....#','#.#..#.#####.','..#....#...#.','..#....#####.','..#....#.....','..#....######','..#.#..#....#','..##...#....#','..#....######','.......#....#']
  ]
  for(let i=0;i<4;i++){
    let x=20+18*i
    pic(x,6,text[i].join('/'),{'#':'h0'});pic(x,5,text[i].join('/'),{'#':'c6'})
  }
  for(let x of [11,96]){el(x,11,3,4,'r1');el(x-1,10,2,3,'r3');bars('w7',x-1,7,x+1,x-1,15,x+1);p(x-1,10,'c5')}
  return d
}
function room(){
  const d=pixels(480,270)
  const {w,h,a,shift,val,p,get,box,l,line,dots,bars,el,poly,rr,pic,copy,pal,crop,blit,replace}=d;
  const {stack,bottle,bun}=details(d)
  // Fir boards and light falling through a divided window.
  box(0,0,479,269,'w1')
  let seed=153
  function rnd(n){seed=seed*16807%2147483647;return seed%n}
  for(let j=0;j<16;j++){
    let y=90+j*12
    for(let m=0;m<12;m++){
      for(let x=0;x<480;x++){
        let q=x-(y+m-90)*.94, sun=q>=-60&&q<89&&((q+63)%39)<34
        let s=(j%3===1?3:4)+(m===0?-2:m===1?1:0)-(j===0?2:0)+(sun?2:0)
        if(x>416||x<16||j>12)s--
        p(x,y+m,'f'+Math.max(0,s))
      }
    }
    for(let x=(j*55)%109;x<480;x+=109){
      box(x,y+1,x,y+11,'f1');box(x+1,y+1,x+1,y+10,'f5')
    }
    for(let i=0;i<11;i++){
      let x=rnd(476),v=y+3+rnd(7),c=get(x,v)
      let bright=(c===val('f6')||c===val('f5'))
      let ink=bright?'f7':rnd(2)?'f5':'f3'
      bars(ink,x,v,x+4+rnd(12),x+2,v+1,x+4+rnd(5))
      p(x-2,v,ink)
    }
  }
  box(0,95,479,97,'w2')
  d.blit(windowBay(),0,0);d.blit(windowBay(true),370,0)
  for(let x of [0,103,365,473]){
    box(x,0,x+9,96,'h0');box(x+1,0,x+7,94,'w2');box(x+2,0,x+3,94,'w4');box(x+2,22,x+2,64,'w6')
    box(x+1,84,x+8,91,'t1');box(x+1,84,x+8,85,'t4');p(x+4,88,'w6')
  }
  box(113,0,364,91,'c3')
  for(let j=0;j<6;j++)for(let x=114;x<363;x+=12){
    let y=j*11+8
    box(x,y,x+10,y+9,(j+x/12)%3===.5?'c5':'c4')
    box(x,y,x+10,y,'c6');box(x,y,x,y+8,'c5')
  }
  box(0,0,479,7,'k1');box(0,0,479,4,'w1');box(0,4,479,5,'w3');box(0,7,479,7,'k1')
  box(114,8,363,10,'c2')
  for(let x of [115,161,273,319])d.blit(component('curtain',110,0,47,19),x,6)
  d.blit(board(),186,0)
  for(let x of [86,375])d.blit(component('lantern',164,0,24,42),x,5)
  d.blit(component('hooks',114,18,40,18),254,31)
  d.blit(component('shelf',46,7,29,22),144,27)
  d.blit(component('shelf',46,7,29,22,true),315,24)
  d.blit(component('stock',44,28,26,17),164,52)
  stack(183,65,4)
  // A rack of spices and the stove.
  for(let x of [120,132,144])bottle(x,65,x===120?'r3':'g3',x===132?'w3':'h1')
  box(305,57,357,68,'w1');box(306,58,356,65,'w4')
  for(let x=312;x<356;x+=10){el(x,57,5,4,x<330?'g2':'r1');el(x-1,56,4,3,x<330?'g4':'r3');bars(x<330?'g6':'r5',x-2,54,x, x-3,55,x-2);p(x,53,'g1')}
  box(305,59,357,61,'w6')
  poly('w2',102,95,365,95,377,103,115,103)
  box(104,94,366,99,'w1')
  d.blit(component('plant',0,26,41,53),7,35)
  d.blit(component('bench',0,83,44,30),50,83)
  d.blit(component('plant',0,26,41,53,true),432,38)
  // Condiment cabinet.
  rr(382,67,429,99,'k1',2);box(383,68,428,95,'w2');box(383,69,427,72,'w5')
  for(let x of [385,406]){box(x,76,x+18,91,'w1');box(x+1,77,x+17,90,'w3');box(x+2,78,x+16,79,'w4');box(x+7,82,x+11,83,'k2');box(x+7,81,x+10,82,'w7')}
  stack(394,70,4);bottle(407,70,'g3');bottle(417,70)
  // Alcove for the lucky cat
  let s=pixels(32,32);lucky(s);d.blit(s,56,36)
  for(let [x,y] of [[149,129],[103,118],[184,187],[152,197],[113,132],[86,122],[188,166],[170,233],[219,261]]){
    bars('f8',x,y,x+5,x+4,y+1,x+10,x+13,y-2,x+15);dots('c6',x+1,y,x+6,y+1)
  }
  return d
}
function lucky(d){
 const {rr,el,pic,box,p,bars}=d
 rr(1,26,30,31,'r0',2);rr(2,26,29,29,'r3');bars('r5',4,27,24)
 rr(6,10,25,27,'k1',4);rr(7,11,24,26,'b6',3)
 pic(5,3,'..xx...........xx../..xwx.........xox../..xwwwxxxxxxxxoox../..xwwwwwwwwwoooox../.xwwwwwwwwwwwooox../xwwwwwwwwwwwwwwwwx./xwwwwwxxxxwwwwwwwxx/xwwxxwwwwwwwxxwwwxx/xwxwwxwwwwwxwwxwwwx/xwwwwwwwrwwwwwwwwwX/xwrrwwwwxwwwwwrrwwx/.xwwwwxxwxxwwwwwwx./..xwwwwwwwwwwwwwx../...xrrrrrrrrrrrx...',{x:'h1',o:'w4',w:'b7',r:'r3',X:'h1'})
 rr(3,12,8,21,'h1',2);rr(4,13,7,20,'b7');bars('s4',5,14,6)
 el(16,21,4,5,'w2');el(16,21,3,4,'w7');box(15,20,17,22,'w4');p(16,18,'b8')
}

function counter(){
  const d=pixels(480,104)
  for(let x of [102,205]) d.blit(component('counter',30,41,162,28),x,67)
  d.blit(component('rag',37,28,37,31),110,54)
  d.blit(component('buns',121,24,36,23),300,50)
  const {sticks,bottle,stack}=details(d)
  stack(288,70,3);sticks(355,71);bottle(344,71)
  d.rr(365,67,367,93,'k1');d.box(365,68,366,91,'w2')
  return d
}
module.exports={room,counter,component}
