'use strict'
const pixels=require('../art/pixels.cjs')

// 和风木版等距小店。所有画面都是不透明原生像素，帧号 0–15。
module.exports=function draw(n=0){
  n=((n%16)+16)%16
  const d=pixels(240,168),{box,rr,p,line,poly,el,bars,dots}=d
  const ink='243149',indigo='30445b',blue='426b75',paper='f5e7bd'
  const wood='895043',wood2='b9674c',red='bd4b3e',vermilion='e16b45'
  const jade='3e7566',jade2='6e9b78',skin='e7a776',skin2='f3c18b'
  const gold='e5a653',dark='643b43'
  const point=(u,v,z=0)=>[120+u-v,48+Math.floor((u+v)/2)-z]
  const plane=(u,v,w,h,z,c)=>poly(c,...point(u,v,z),...point(u+w,v,z),...point(u+w,v+h,z),...point(u,v+h,z))
  const block=(u,v,w,h,z,k,top,a,b)=>{
    poly(a,...point(u,v+h,z+k),...point(u+w,v+h,z+k),...point(u+w,v+h,z),...point(u,v+h,z))
    poly(b,...point(u+w,v,z+k),...point(u+w,v+h,z+k),...point(u+w,v+h,z),...point(u+w,v,z))
    plane(u,v,w,h,z+k,top)
  }
  const wall=(side,a,b,z,t,c,off=0)=>{
    const pt=(s,k)=>side<0?point(off,s,k):point(s,off,k)
    poly(c,...pt(a,z),...pt(b,z),...pt(b,t),...pt(a,t))
  }
  // 茶色纸张底和斑驳颗粒。
  box(0,0,239,167,'d8b58e')
  for(let i=0;i<150;i++){
    const x=(i*73+11)%240,y=(i*i*17+23*i)%168
    box(x,y,x+(i%5===0?1:0),y,'c99d78')
  }
  plane(0,0,112,112,-8,'99a9a0')
  block(0,0,108,108,-8,8,wood,'a94f42','633d49')
  block(0,0,108,108,0,3,'e8c47f','bd7854','8d4d46')
  for(let i=0;i<108;i+=8){
    plane(i,0,7,108,4,i%16?'eacb85':'f0d895')
    for(let j=7+(i*3%13);j<108;j+=19){
      line('d99e6f',...point(i,j,4),...point(i+7,j,4))
      line('f5dda1',...point(i+2,j-1,4),...point(i+2,j-3,4))
    }
  }
  // 深靛蓝两面墙、木梁和朱红暖帘。
  wall(-1,0,108,0,49,indigo,3); wall(1,0,108,0,49,'394a60',3)
  for(let side of [-1,1]){
    for(let j=5;j<46;j+=9) wall(side,4,106,j,j+1,j%18?'476578':'5b7d7b',3)
    wall(side,3,106,47,52,wood,3)
    wall(side,3,106,48,49,wood2,3)
  }
  wall(-1,13,96,14,40,'e4b46f',5)
  for(let i=15;i<95;i+=16){
    wall(-1,i,i+11,16,37,'e9c987',5)
    wall(-1,i+1,i+10,18,36,'f1d9a3',5)
    wall(-1,i+1,i+10,26,27,vermilion,5)
  }
  // 暖帘、灯笼和窗格。
  wall(-1,28,73,39,46,red,4); wall(-1,30,71,40,43,'e48a56',4)
  for(let i=31;i<72;i+=8) wall(-1,i,i+5,40,46,paper,4)
  const lantern=(u,v)=>{
    const [x,y]=point(u,v,44)
    rr(x-5,y-9,x+5,y+6,ink,2);rr(x-4,y-8,x+4,y+5,vermilion,2)
    box(x-2,y-6,x+2,y+3,gold);bars('f5ddb0',x-1,y-5,x+1,x-1,y-1,x+1)
    line(ink,x-3,y+5,x+3,y+5);line(ink,x,y-11,x,y-9)
  }
  lantern(20,7); lantern(98,4)
  const shelf=(u,v,w)=>{
    block(u,v,w,4,34,3,gold,wood,dark)
    for(let i=0;i<4;i++){
      const [x,y]=point(u+5+i*(w-8)/4,v+2,38)
      rr(x-2,y-6,x+2,y,dark,1);box(x-1,y-5,x+1,y-1,[red,jade,gold,blue][i]);p(x-1,y-4,paper)
    }
  }
  shelf(9,5,38);shelf(69,4,33)
  // 厨房后柜与蒸笼。
  block(6,5,95,20,51,3,jade,indigo,'233c4d')
  for(let i=10;i<98;i+=15){
    wall(1,i,i+11,53,66,'315a61',26)
    wall(1,i+2,i+9,55,63,jade2,26)
    box(120+i-3,66,120+i+2,68,gold)
  }
  plane(9,5,91,19,68,wood2); plane(11,7,87,15,69,'f2c878')
  const steam=(x,y)=>{
    for(let j=0;j<10;j++){
      if((j+n)%5!==3) p(x+Math.round(Math.sin((j+n)*.7)),y-j,paper)
      if((j+n)%7===2) p(x+4,y-j,paper)
    }
  }
  const steamer=(x,y)=>{
    rr(x-8,y-7,x+8,y+1,ink,2);rr(x-7,y-6,x+7,y,jade2,2)
    bars(paper,x-5,y-4,x+5);line(ink,x-7,y-1,x+7,y-1)
    steam(x,y-9)
  }
  steamer(...point(27,13,70));steamer(...point(47,12,70))
  // 右侧餐桌，先画顾客身体，再画桌面形成遮挡。
  plane(67,38,38,31,5,'7b4a45')
  block(67,38,38,31,8,22,wood2,wood,dark)
  plane(69,40,34,27,31,red);plane(71,42,30,23,32,'e4945d')
  for(let i=75;i<99;i+=8) line('efbf7c',...point(i,43,33),...point(i,64,33))
  const tableEdge=()=>{line(dark,148,103,183,120);line(dark,183,120,209,107)}
  // 顾客：圆脸、胡子、蓬松黑发，与服务员窄脸形成明确对比。
  const cx=178,cy=83
  el(cx,119,15,3,dark)
  poly(ink,166,105,190,105,193,135,164,135)
  poly('4c6370',169,106,188,106,190,130,167,130)
  rr(170,71,187,94,ink,5);rr(172,72,186,93,skin2,5)
  el(169,78,4,6,ink);el(187,78,4,6,ink)
  el(169,70,11,8,ink);el(180,69,10,8,ink);el(172,68,6,5,ink)
  bars('h2',171,72,177,179,71,184,184,73,187)
  bars(ink,174,79,176,181,79,183)
  box(174,81,176,83,'k0');box(181,81,183,83,'k0')
  line('s3',178,84,177,87,179,87)
  rr(174,88,183,93,dark,3);box(176,88,181,89,red);bars(paper,176,91,181)
  // 深色胡子、耳朵和领巾。
  poly(dark,171,88,174,91,177,90,179,93,182,90,186,88,184,95,171,95)
  box(178,91,179,93,skin)
  rr(164,107,191,114,red,2);box(168,109,187,112,'e8a252')
  line(gold,174,110,181,110)
  // 桌后椅背和茶杯。
  block(91,70,7,7,0,16,jade,indigo,dark)
  const [cupx,cupy]=point(84,51,34);rr(cupx-4,cupy-3,cupx+4,cupy+3,ink,2);box(cupx-3,cupy-2,cupx+3,cupy+2,paper);box(cupx-2,cupy-1,cupx+2,cupy+1,jade)
  tableEdge()
  // 服务员动作：低马尾、窄脸、细眼、朱红围裙。
  const ease=t=>t*t*(3-2*t), forward=ease(Math.min(1,n/9)), retreat=ease(Math.max(0,(n-9)/7))
  const sx=Math.round(102+34*forward-9*retreat), sy=Math.round(117-4*forward+2*retreat)
  const lean=Math.round(7*forward-5*retreat), bend=Math.round(5*forward-3*retreat)
  el(sx,143,12,3,dark)
  // shoes, legs and jade skirt
  rr(sx-8,131+Math.max(0,bend),sx-1,140,ink,2);rr(sx+3,130+Math.max(0,bend),sx+10,140,ink,2)
  box(sx-6,133+Math.max(0,bend),sx-2,138,indigo);box(sx+4,132+Math.max(0,bend),sx+8,138,indigo)
  poly(ink,sx-13,115+Math.max(0,bend),sx+10,113,sx+15,134,sx-12,134)
  poly(jade,sx-11,116+Math.max(0,bend),sx+8,115,sx+12,132,sx-10,132)
  poly('a8b88a',sx-7,116,sx+3,115,sx+7,123,sx-5,124)
  line(red,sx-7,116,sx+5,130)
  // narrow face and low ponytail
  el(sx-11,98,7,8,ink);el(sx-11,98,5,7,'543747')
  poly(ink,sx-7,94,sx+7,95,sx+10,106,sx+5,115,sx-7,113,sx-12,105)
  poly(skin,sx-5,96,sx+5,97,sx+7,106,sx+3,112,sx-5,111,sx-9,105)
  el(sx-14,103,3,4,skin);el(sx+8,103,3,4,skin)
  // swept fringe and low ponytail
  poly('403142',sx-9,96,sx-5,91,sx+5,92,sx+9,98,sx+2,98,sx-2,101,sx-7,100)
  el(sx-16,100,5,5,ink);el(sx-16,100,4,4,'543747');line(red,sx-15,99,sx-13,103)
  box(sx-3,102,sx-2,104,ink);box(sx+3,102,sx+4,104,ink)
  if(n===7||n===8){line(ink,sx-4,104,sx-1,104);line(ink,sx+2,104,sx+5,104)}
  else {box(sx-4,103,sx-2,106,ink);box(sx+2,103,sx+4,106,ink)}
  line('s3',sx,106,sx-1,109,sx+1,109)
  line(red,sx-2,109,sx+4,109)
  // arms and bowl, with two hands moving as one unit
  const bowlX=Math.round(158-7*retreat), bowlY=Math.round(103-3*forward+2*retreat)
  const elbowX=Math.round(sx+10+4*forward), elbowY=Math.round(113-5*forward)
  const handX=bowlX-7, handY=bowlY-1
  line(ink,sx+6,116,elbowX,elbowY,handX,handY)
  line(skin2,sx+6,116,elbowX,elbowY,handX,handY)
  line(ink,sx-6,116,elbowX-4,elbowY+2,handX+2,handY+1)
  line(skin,sx-6,116,elbowX-4,elbowY+2,handX+2,handY+1)
  // tray and noodle bowl remain in the hands through frame 9.
  if(n<10){
    poly(ink,bowlX-14,bowlY+3,bowlX+12,bowlY+3,bowlX+7,bowlY+8,bowlX-10,bowlY+8)
    poly(paper,bowlX-11,bowlY+3,bowlX+9,bowlY+3,bowlX+5,bowlY+6,bowlX-8,bowlY+6)
    rr(bowlX-7,bowlY-2,bowlX+7,bowlY+4,ink,2);rr(bowlX-6,bowlY-1,bowlX+6,bowlY+3,paper,2)
    line(vermilion,bowlX-4,bowlY,bowlX+4,bowlY);dots(jade,bowlX-3,bowlY-1,bowlX+2,bowlY+1)
    steam(bowlX,bowlY-4)
  }else{
    const tx=160,ty=101
    rr(tx-7,ty-2,tx+7,ty+4,ink,2);rr(tx-6,ty-1,tx+6,ty+3,paper,2)
    line(vermilion,tx-4,ty,tx+4,ty);dots(jade,tx-3,ty-1,tx+2,ty+1);steam(tx,ty-4)
  }
  // 小木版纹样收尾，帧数会带来微小灯光变化。
  const glint=n%4
  for(let i=0;i<5;i++)if(i!==glint){p(20+i*37,25+(i*11)%17,paper)}
  return d
}
