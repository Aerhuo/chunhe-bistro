// Compare two atlas snapshots at an identical pace. The scene recording is separate.
const {canvas,px,blit}=require('../kit/core.cjs')
const steady=process.argv.includes('--steady')
const old=require(steady?'../preview/PreSteady.json':'../preview/CrewOld.json')
const paper='#f9e8c9',ink='#21413f'
function figure(d,j,k,n,back,x,y){
 const id=k?'g'+(k-1)+(back?'_back_':'_walk_'):'chef4_free_'+(back?'ne':'se')+'_'
 const key=id+(!steady&&!j&&k?Math.floor(n/2):n)
 d.el(x,y-1,12,4,'d6b48c')
 if(j)blit(d,key,x,y)
 else {const m=old[key];d.blit(m,x+m.dx,y+m.dy)}
}
for(let f=0;f<128;f++){
 const back=f>=64,n=f%16,v=canvas(1280,808)
 v.rect(0,0,1280,808,ink)
 for(let i=0;i<4;i++){
   v.label(['厨师','蓝衣青年','橙衣姑娘','青衣长者'][i],270+288*i,30,22,paper,true,'center')
   for(let j=0;j<2;j++){
    const d=px(71,85)
    d.box(0,0,70,84,j?'fae9cb':'eddfcb')
    for(let y=56;y<85;y++)for(let x=0;x<71;x++){
      const X=x-35+n,Y=y-73+Math.floor((back?-n:n)/2)
      if((2*Y+X)%32===0||(2*Y-X)%32===0)d.p(x,y,j?'efd8b8':'e1ceb7')
    }
    figure(d,j,i,n,back,35,73)
    v.draw(d,128+288*i,59+344*j,4)
   }
 }
 v.label('原版',64,230,26,paper,true,'center')
 v.label('新版',64,574,26,'#8de3be',true,'center')
 v.label('步态对照    /    '+(back?'斜后方':'斜前方')+'    ·    同速慢放    ·    第 '+String(n+1).padStart(2,'0')+' 帧',40,774,21,paper)
 for(let i=0;i<16;i++)v.rect(750+30*i,771,24,7,i===n?'#ffbe62':'#527471')
 v.save((steady?'../SteadyWalk/frame':'../CrewWalk/frame')+String(f).padStart(3,'0')+'.png')
}
const v=canvas(1280,620)
v.rect(0,0,1280,620,ink)
for(let j=0;j<2;j++){
 const d=px(320,76)
 d.box(0,0,319,75,j?'fae9cb':'eddfcb')
 for(let k=0;k<4;k++)figure(d,j,k,7,false,106+60*k,66)
 d.el(46,65,12,4,'d6b48c');blit(d,'s0_wait_10',46,66)
 v.draw(d,0,4+j*308,4)
 v.label(j?'新':'旧',39,150+j*308,23,ink,true,'center')
}
v.save(steady?'../SteadyCompare.png':'../CrewCompare.png')