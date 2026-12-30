'use strict'
const pixels = require('../art/pixels.cjs')

module.exports = function draw(n) {
  const d = pixels(240,168)
  const {box,rr,p,dots,line,poly,el}=d
  const ink='43293b',wood='883d33',dark='622f32',light='ffd58a',cream='fff2bc'
  const point=(u,v,z=0)=>[120+u-v,48+Math.floor((u+v)/2)-z]
  function plane(u,v,w,h,z,c){
    poly(c,...point(u,v,z),...point(u+w,v,z),...point(u+w,v+h,z),...point(u,v+h,z))
  }
  function block(u,v,w,h,z,k,top,a,b){
    const q=z+k
    poly(a,...point(u,v+h,q),...point(u+w,v+h,q),...point(u+w,v+h,z),...point(u,v+h,z))
    poly(b,...point(u+w,v,q),...point(u+w,v+h,q),...point(u+w,v+h,z),...point(u+w,v,z))
    plane(u,v,w,h,q,top)
  }
  // Upright walls have their own local horizontal and vertical coordinates.
  function wall(side,a,b,z,t,col,off=0){
    const pt=(s,k)=>side<0?point(off,s,k):point(s,off,k)
    poly(col,...pt(a,z),...pt(b,z),...pt(b,t),...pt(a,t))
  }
  box(0,0,239,167,'b8dfd2')
  for(let i=0;i<110;i++){
    const x=(i*113+7)%239,y=(i*i*31+i*23+5)%167
    box(x,y,x+1,y,'aad6c9')
  }
  plane(6,0,110,110,-7,'94c9bc')
  plane(2,0,108,108,-7,'79b7ae')
  block(0,0,108,108,-7,7,wood,'994935',dark)
  block(0,0,108,108,-3,3,light,'ee9150','ca6040')
  for(let i=0;i<108;i+=9){
    plane(i,0,8,108,0,['f4ae65','f8ba71','f4b067'][i/9%3])
    for(let j=8+(i*3%25);j<108;j+=35){
      line('d48750',...point(i,j),...point(i+8,j))
      line('ffd489',...point(i+2,j-2),...point(i+2,j-6))
    }
  }
  for(const side of [-1,1]){
    const left=side<0
    block(0,0,left?3:108,left?108:3,0,43,'fee19f',wood,'974535')
    wall(side,0,108,0,42,left?'4bac9c':'f8c883',3)
    for(let j=13;j<42;j+=6){
      wall(side,0,108,j,j,left?'3a938d':'e7a16c',3)
      for(let i=j%12;i<108;i+=14){
        wall(side,i,i,j,Math.min(j+5,42),left?'3a938d':'e7a16c',3)
        if(i+13<108)wall(side,i+1,i+12,j+1,j+1,left?'65bd9f':'ffdd98',3)
      }
    }
    wall(side,2,108,0,12,'8e4537',3)
    for(let i=4;i<108;i+=5)wall(side,i,i+3,2,10,left?'b86137':'9f5439',3)
    wall(side,2,108,11,12,'643438',4)
    wall(side,2,108,12,12,'ec9050',4)
    wall(side,2,108,40,43,'a14134',3)
    wall(side,2,108,41,41,'de5935',3)
    block(0,0,left?4:108,left?108:4,43,2,'ff9762','bd4333','9a3032')
    for(let i=5;i<108;i+=6){
      if(left)plane(0,i,4,3,45,'e96442')
      else plane(i,0,3,4,45,'e96442')
    }
  }
  for(const [a,b] of [[1,1],[1,104],[104,1]]){
    block(a,b,4,4,0,44,light,'a44a37','723038')
    block(a,b,4,4,42,3,'ff9d67','d34a31','9e382e')
  }
  // Deep sill, four panes, hills and striped cafe valance.
  const pane=(a,b,c,e,f)=>wall(-1,a,b,c,e,f,4)
  pane(28,91,14,39,dark)
  pane(30,89,15,38,light)
  pane(31,88,16,37,'79d7ec')
  pane(31,88,16,28,'c9f2e2')
  pane(37,53,32,33,'fff7d4')
  pane(41,49,34,35,'fff7d4')
  pane(66,85,29,30,'fff7d4')
  for(let i=31;i<89;i++){
    const hill=23+Math.round(3*Math.sin(i/7))
    pane(i,i,16,hill,'62b793')
    pane(i,i,16,19+Math.round(2*Math.sin(i/5)),'a7d566')
  }
  for(const i of [31,50,69,88])pane(i,i+1,16,37,'ad5737')
  pane(31,88,27,27,'ac5537')
  block(3,27,5,65,13,2,'ffdc8e','c25d3c','b55332')
  for(let i=26;i<91;i+=6){
    wall(-1,i,i+5,34,39,i%12===2?'d94231':'ffe2a2',6)
    wall(-1,i+1,i+4,33,34,i%12===2?'b2342e':'ffc67e',6)
  }
  // Shelves and bottles.
  function jar(x,y,c,cap=dark){
    rr(x-2,y-6,x+2,y,dark);box(x-1,y-5,x+1,y-1,c)
    box(x-1,y-7,x+1,y-6,cap);box(x-1,y-4,x,y-3,cream)
    p(x-1,y-5,'fff8cc')
  }
  block(12,4,45,6,29,3,'ffd985',wood,dark)
  for(let i=0;i<5;i++)jar(...point(17+8*i,7,32),['r3','f6','t3','g5','r1'][i])
  block(68,4,27,7,28,3,'ffc071',wood,dark)
  for(const i of [74,86]){
    const [x,y]=point(i,8,31)
    for(let j=0;j<3;j++){
      el(x,y-1-2*j,5,2,'277181');el(x,y-2-2*j,5,1,'fff2cf')
    }
  }
  // Worktop and cupboard faces.
  plane(6,5,97,23,0,'c17b48')
  block(8,5,91,17,0,15,'t6','245056','173b42')
  for(let i=10;i<96;i+=15){
    wall(1,i,i+12,2,13,'2d9082',22)
    wall(1,i+1,i+11,3,11,'236c6c',22)
    wall(1,i+1,i+11,12,12,'6bc6a4',22)
    wall(1,i+5,i+8,9,10,'ffcc68',23)
  }
  block(7,4,94,20,15,3,'ffda88','e98947','c3693e')
  plane(15,6,27,15,18,'75505a')
  plane(16,7,25,13,18,'363242')
  function steam(x,y){
    for(let j=0;j<2;j++)for(let i=0;i<10;i++){
      const k=(i+n+6*j)%12
      if(k<9 && k!==4)p(x+4*j-2+Math.round(Math.sin((i+n)*.8)),y-k,'fff6d4')
    }
  }
  function pot(x,y){
    rr(x-8,y-8,x+8,y,ink,3);box(x-10,y-6,x+10,y-5,ink)
    rr(x-7,y-7,x+7,y-1,'6a8d96',2);box(x-5,y-6,x-3,y-2,'afdad1')
    el(x,y-8,8,3,'c2dfd4');el(x,y-8,6,2,'75393c')
    dots('ffb346',x-3,y-8,x+3,y-9,x+1,y-7)
    steam(x,y-11)
  }
  pot(...point(29,14,18))
  const [bx,by]=point(53,14,18)
  plane(45,9,19,11,18,'bb653b')
  for(let i=0;i<3;i++){
    el(bx+i*4-4,by-3+i,3,3,'4d8539')
    el(bx+i*4-5,by-4+i,2,2,'abdb58')
  }
  for(let i=0;i<3;i++)jar(...point(76+i*7,11,18),['t3','r3','w5'][i])
  function plant(x,y,k){
    el(x,y,10,4,'a85e3c')
    rr(x-6,y-10,x+6,y,wood,3);rr(x-5,y-9,x+5,y-1,'e66438',2)
    box(x-4,y-7,x-2,y-2,'ff9f48')
    rr(x-7,y-12,x+7,y-8,wood);box(x-6,y-11,x+6,y-9,'ffad5a')
    el(x,y-12,6,2,dark)
    for(let i=0;i<9;i++){
      const a=(i*5%9-4)*k,b=-(6+(i*7%9))*k
      const X=x+a,Y=y-11+Math.round(b*.8)
      line('256539',x,y-11,X,Y)
      el(X,Y,k+1,k+2,i%2?'237d57':'319053')
      el(X-1,Y-1,k,k+1,i%2?'5db545':'93cf48')
      line('cee764',X-1,Y-2,X-1,Y)
    }
  }
  plant(...point(15,95),3)
  plant(...point(14,20),2)
  // Low linen chest below the window.
  plane(5,42,24,35,0,'c8814d')
  block(6,42,20,33,0,14,'f5ab5b','bd5a35','9e4232')
  for(let i=0;i<3;i++){
    wall(-1,44,73,2+i*4,4+i*4,'da7542',26)
    wall(-1,56,61,3+i*4,3+i*4,'ffdc7e',27)
  }
  block(5,41,22,35,14,2,'ffca73','df8537','e5964b')
  for(let i=0;i<3;i++){
    const [x,y]=point(16,51,16+i*2)
    el(x,y,7,3,'2b727a');el(x,y-1,7,2,'fff0c1')
  }
  jar(...point(16,65,16),'r3')
  jar(...point(9,68,16),'t4')
  // Rug and seats.
  plane(58,34,48,49,0,'a8593e')
  plane(59,35,46,47,0,'d75037')
  plane(61,37,42,43,0,'ffc574')
  plane(62,38,40,41,0,'dc6540')
  for(let i=62;i<102;i+=4)line(cream,...point(i,82),...point(i,84))
  function chair(u,v){
    plane(u+1,v-2,18,17,0,'963e34')
    for(const i of [0,12])for(const j of [0,12])
      block(u+i,v+j,3,3,0,10,wood,wood,dark)
    block(u-1,v-1,17,17,9,3,'e49852','b86136','763535')
    block(u,v,15,15,12,2,'45a78e','237a72','245763')
  }
  chair(78,25)
  block(78,25,15,2,11,15,'ffba64',wood,dark)
  plane(67,39,36,32,0,'a53c30')
  // Customer. Hat brim shadows the forehead.
  function stroke(x,y,X,Y,size,c){
    const count=Math.max(1,Math.abs(X-x),Math.abs(Y-y))
    for(let i=0;i<=count;i++)el(Math.round(x+(X-x)*i/count),Math.round(y+(Y-y)*i/count),size,size,c)
  }
  function face(x,y,dir,blink){
    el(x,y,10,10,ink);el(x,y,9,9,'743436')
    el(x+dir,y+2,9,8,ink);el(x+dir,y+2,8,7,'ffba74')
    el(x+dir,y+3,8,6,'ffdb98')
    for(let i of [-3,3]){
      const a=x+dir*3+i
      box(a,y+2,a+1,y+(blink?2:4),ink)
      if(!blink)p(a,y+2,'fff6dd')
    }
    box(x-5*dir-(dir===1?2:0),y+5,x-5*dir+(dir===1?0:2),y+6,'fd8c64')
    box(x+dir*3-1,y+6,x+dir*3+1,y+6,'b54d36')
    el(x-8*dir,y+2,2,2,'ffbc79')
  }
  for(const x of [166,175]){
    rr(x-3,93,x+3,107,ink,2)
    box(x-2,95,x+2,103,'365168')
    rr(x-6,104,x+2,108,dark)
  }
  rr(165,83,182,97,ink,3);rr(166,84,181,96,'e04d34',3)
  box(171,86,172,96,'ffab51')
  face(173,75,-1,n===7)
  el(173,70,11,8,ink);el(173,70,10,7,'ffae25')
  el(171,68,7,5,'ffcf36');box(170,64,172,65,'ffed80')
  rr(158,70,183,74,ink,2);rr(159,71,182,73,'ed8524')
  box(161,71,173,71,'ffe672')
  for(let i of [68,96])for(let j of [40,64]){
    block(i,j,4,4,0,17,'ae633a','a44831',dark)
    block(i,j,4,4,2,1,'e99947','cf793a',wood)
  }
  block(66,38,34,30,14,4,'f2ab52','b05431','813637')
  block(65,37,36,32,18,2,'ffcf7d','ef8e3e','be5e35')
  for(const i of [74,83,92])line('f6ae62',...point(i,37,20),...point(i,69,20))
  plane(72,48,24,16,20,'af4430')
  plane(73,49,22,14,20,'ef5c36')
  plane(74,50,20,12,20,'c94531')
  for(const i of [91,93])line(cream,...point(i,51,21),...point(i,62,21))
  const [cx,cy]=point(92,43,20)
  rr(cx-3,cy-5,cx+3,cy,'29625d');box(cx-2,cy-4,cx+2,cy-1,cream)
  el(cx,cy-5,3,1,'366154')
  // Amber customer's hand on the far edge, beside the meal.
  stroke(178,86,177,91,3,ink);stroke(178,86,177,91,2,'c64832')
  stroke(177,91,170,94,3,ink);stroke(177,91,170,94,2,'e75338')
  el(169,94,3,3,ink);el(169,94,2,2,'ffca85')
  chair(77,74)
  // Serving motion. Both hands track the bowl until the table takes its weight.
  const ease=x=>x*x*(3-2*x), unit=(a,b)=>ease(Math.min(1,Math.max(0,(n-a)/(b-a))))
  const round=Math.round, lean=unit(0,7)-unit(10,15),reach=unit(0,9),back=unit(9,15)
  const X=104+round(9*lean),Y=86+round(5*lean)
  const mx=124+round(18*reach),my=96+round(5*reach-3*Math.sin(Math.PI*reach))
  const hx=mx-5-round(29*back),hy=my+round(5*back)
  el(105,121,16,5,'bb7242');el(105,120,11,4,'995437')
  for(const [x,y] of [[99,119],[110,121]]){
    stroke(104,105,x,y-3,3,ink);stroke(104,105,x,y-3,2,'323c48')
    rr(x-2,y-4,x+6,y,ink,2);box(x-1,y-3,x+4,y-2,'a24b31')
    box(x,y-3,x+2,y-3,'f09a4c')
  }
  stroke(X+4,Y+12,hx+4,hy-4,3,ink);stroke(X+4,Y+12,hx+4,hy-4,2,'ffb778')
  poly(ink,X-8,Y+7,X+5,Y+6,114,111,94,111)
  poly('fff4cc',X-7,Y+8,X+4,Y+8,112,110,95,110)
  poly(ink,X+1,Y+8,X+5,Y+7,115,111,94,111,96,106)
  poly('15755f',X+2,Y+8,X+5,Y+8,113,110,96,110,98,106)
  box(100,108,111,109,'38a56e')
  dots('a7d96e',107,108,108,108,109,108)
  // Bun, green ribbon and fringe.
  el(X-10,Y-7,7,7,ink);el(X-10,Y-7,6,6,'723437')
  el(X-12,Y-9,3,2,'ab5140')
  poly('167b57',X-11,Y-5,X-16,Y+2,X-10,Y+1,X-7,Y-4)
  el(X-10,Y-4,3,3,'49bc7b')
  face(X,Y,1,n===5)
  poly('692e31',X-9,Y+2,X-8,Y-5,X-4,Y-8,X+3,Y-8,X+9,Y-3,X+9,Y,X+5,Y-3,X+2,Y,X+1,Y-2,X-5,Y+2,X-6,Y-1)
  line('b95d40',X-6,Y-4,X-3,Y-6,X+2,Y-6)
  line('eb9653',X-4,Y-5,X-2,Y-6)
  if(n>6)el(142,102,9,3,'a24935')
  // Foot, porcelain body, scallions and two slices of tomato.
  rr(mx-5,my-2,mx+5,my,ink)
  el(mx,my-5,9,5,ink);el(mx,my-5,8,4,'7eadad')
  el(mx,my-6,8,4,'fff1c9')
  box(mx-6,my-4,mx+6,my-4,'2a827a')
  el(mx,my-7,9,3,ink);el(mx,my-7,8,2,cream);el(mx,my-7,7,2,'bf5325')
  line('ffd85c',mx-5,my-7,mx-2,my-8,mx+2,my-6,mx+4,my-7)
  el(mx+4,my-9,2,2,'f14623');el(mx-2,my-9,2,2,'419e46')
  dots('a9d74c',mx-3,my-10,mx-1,my-9,mx-4,my-8)
  steam(mx,my-13)
  const ex=X+round(1+4*lean),ey=Y+round(19-5*lean)
  stroke(X-4,Y+11,ex,ey,4,ink)
  stroke(ex,ey,hx,hy,3,ink)
  stroke(X-4,Y+11,ex,ey,3,'ffebbf')
  stroke(ex,ey,hx,hy,2,'f7ac69')
  el(hx,hy,3,3,ink);el(hx,hy,2,2,'ffcb86')
  return d
}
