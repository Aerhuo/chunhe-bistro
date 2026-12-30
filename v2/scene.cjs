'use strict'
// Scene staging uses the same 28 s clock as V1, so both takes can play in sync.
const pixels=require('../art/pixels.cjs')
const room=require('../art/room.cjs')
const furniture=require('../art/furniture.cjs')
const fx=require('../art/motion.cjs')
const {guest,visitor}=require('./guests.cjs')
const {waiter,meal}=require('./staff.cjs')
const {chef,trayAt}=require('./chef.cjs')
const W=480,H=270, fps=30,duration=28
const sprites=[],keys=new Map(),painted=new Map()
const r=Math.round
const clamp=k=>Math.max(0,Math.min(1,k))
const mix=(a,b,k)=>a+(b-a)*clamp(k)
const smooth=k=>clamp(k)**2*(3-2*clamp(k))
const between=(t,a,b)=>smooth((t-a)/(b-a))
const blink=(t,off=0)=>(t+off)%3.5<.14
const exposure=(v,a,b,n)=>Math.min(n-1,Math.floor(clamp((v-a)/(b-a))*n+1e-7))
function cached(id,make){
  if(!painted.has(id))painted.set(id,make())
  return painted.get(id)
}
function sprite(key,make){
 if(!keys.has(key)){
    const d=make(),id=sprites.length
    let x=d.w,y=d.h,X=-1,Y=-1
    for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)if(d.a[j*d.w+i]){
      x=Math.min(x,i);y=Math.min(y,j);X=Math.max(X,i);Y=Math.max(Y,j)
    }
    if(X<x)throw Error('Empty sprite '+key)
    keys.set(key,{x,y,id})
    sprites.push(d.crop(x,y,X-x+1,Y-y+1))
 }
 return keys.get(key)
}
// A very short ease at each end, with the shoe exposure driven by distance.
function walk(t,a,b,x,y,X,Y){
 const v=clamp((t-a)/(b-a)), k=.12
 const u=v<k?v*v/(2*k*(1-k)):v>1-k?1-(1-v)**2/(2*k*(1-k)):(v-k/2)/(1-k)
 const dist=Math.hypot(X-x,Y-y)*u
 return {x:r(mix(x,X,u)),y:r(mix(y,Y,u)),step:(v<.04||v>.96)?-1:Math.floor(dist/2)%16}
}
function service(t){
 const right=t>=14, u=r(t%14*1e6)/1e6, s=right?1:-1
 const clean=236-22*s,dirty=236-58*s, other=236+58*s
 const x1=right?330:149,y1=right?193:197,x2=479-x1,y2=390-y1
 const play=(clip,x,y,dir,n,empty=false)=>({x,y,step:-1,clip,frame:n,dir,empty,u,right})
 const go=(clip,a,b,x,y,X,Y,dir,empty=false)=>({...walk(u,a,b,x,y,X,Y),clip,frame:0,dir,empty,u,right})
 if(u<.47)return play('dock',dirty,100,s,exposure(u,-.35,.47,12),true)
 if(u<1.48)return go('walk',.47,1.48,dirty,100,clean,100,s)
 if(u<2.3)return play('lift',clean,100,s,exposure(u,1.48,2.3,12))
 if(u<4.85)return go('carry',2.3,4.85,clean,100,x1,y1,s)
 if(u<5.85)return play('serve',x1,y1,s,exposure(u,4.85,5.85,16))
 if(u<6.39)return play('turn',x1,y1,s,exposure(u,5.85,6.39,12))
 if(u<9.45)return go('walk',6.39,9.45,x1,y1,x2,y2,-s)
 if(u<10.45)return play('collect',x2,y2,-s,exposure(u,9.45,10.45,16),true)
 if(u<13.65){
   const stage=go('return',10.45,13.65,x2,y2,other,100,-s,true)
   const edge=Math.min(u-10.45,13.65-u)
   stage.rotation=edge<.2?1+exposure(edge,0,.2,3):4
   if(stage.rotation<4)stage.step=-1
   return stage
 }
 return play('dock',other,100,-s,exposure(u,13.65,14.47,12),true)
}
function cookPhase(u){
  if(u>=.36&&u<2.52)return 24+exposure(u,.36,2.52,24)
  const v=u<.36?u+14:u
  return Math.floor((v-2.52)*144/11.84)%24
}
function cookCell(n){
  const d=chef(n),pos=trayAt(n)
  if(pos){
    d.blit(meal(),pos[0]-140-12,pos[1]-20-11)
    if(n<30)d.box(0,47,d.w-1,d.h-1,0)
  }
  return d
}
function tabletop(right,used){
 const d=furniture.table(right)
 if(used){
    // Pick up the waiting chopsticks with the first bite.
    const x=right?30:74
    d.box(x,35,x+20,39,'w6');d.box(x+5,38,x+9,38,'w7')
 }
 return d
}
function frame(t){
 const frame=[]
 function put(key,make,x,y){
   const s=sprite(key,make)
   frame.push(s.id,r(x)+s.x,r(y)+s.y)
 }
 function mist(x,y,shift=0){
    const tick=Math.floor(t*10+shift)%20
    put('steam'+tick,()=>fx.steam(tick),x-11,y-28)
 }
 function tableMeal(x,y,empty){
   put('meal-shadow',()=>{const d=pixels(25,5);d.el(12,2,12,2,'r0');return d},x-12,y+5)
   put('meal'+empty,()=>meal(empty),x-12,y-11)
   if(!empty)mist(x,y)
 }
 function customer(kind,dir,step,eyes,sit,action,x,y,pose,lowering=false){
    const id=['guest',kind,dir,step,+eyes,+sit,r(action*8),pose,+lowering].join('/')
    const art=cached(id,()=>guest(kind,dir,step,eyes,sit,action,pose,lowering))
    put(id,()=>art.image,x-52,y-68)
    return ()=>{if(art.front)put(id+'front',()=>art.front,x-52,y-68)}
 }
 function feet(x,y){put('feet',()=>fx.shadow(16,3),x-14,y-2)}
 const s=service(t),{u,x,y,clip,dir,step,frame:n,empty}=s
 put('room',room.room,0,0)
 put('counter',room.counter,0,0)
 const cn=cookPhase(u)
 // Keep the dish part of the cook cel until the handoff. From that instant
 // it is baked into the server cel; dropped dishes belong to the table.
 const hasLifted=(clip==='lift'&&n>=6)||u>=2.3
 const passing=cn>=28&&!hasLifted
 put('chef'+cn+passing,()=>passing?cookCell(cn):chef(cn),140,20)
 if(passing&&cn>=29)mist(...trayAt(cn))
 // Return wells let the empty tray settle below the counter lip.
 for(const q of [-1,1]){
   const bx=236+q*36
   put('return-port',()=>{
     const d=pixels(29,8)
     d.rr(0,0,28,7,'w4',2);d.rr(1,0,27,5,'w1');d.box(2,1,26,4,'h1');d.box(2,6,26,6,'w7')
     for(let x=4;x<26;x+=4){d.box(x,2,x+1,4,'w2');d.p(x,2,'w4')}
     d.bars('w5',1,0,27,1,5,27);d.bars('w8',3,6,10,20,6,23)
     return d},bx-14,69)
   if(u<1&&q===(s.right?-1:1)&&(clip!=='dock'||n>=6)){
      const sink=r(15*between(u,.49,.98))
      if(sink<14)put('sink'+sink,()=>meal(true).crop(0,0,25,17-sink),bx-12,57+sink)
   }
 }
 mist(163,66,5);mist(316,54,7)
 // A calico asleep in the sun. Tail has its own pivot.
 let breathing=t%2>=1, wake=t%14>8.2&&t%14<10.2
 put('cat'+breathing+wake,()=>fx.cat(breathing,wake),50,75)
 const tip=r(3*Math.sin(t*Math.PI)+1)
 put('tail'+tip,()=>{let d=pixels(12,19);for(let [color,rad] of [['k1',3],['w5',2]]){
   for(let j=0;j<12;j++)d.el(5+r(Math.pow(j/11,1.6)*tip),j+3,rad,rad,color)}
   d.el(5+tip,14,2,2,'b7');return d},82,84)
 for(let i=0;i<10;i++){
   const a=(t/7+i*.394)%1,j=r(2*Math.sin(a*Math.PI)**10)
   if(a>.1&&a<.9)put('glint'+j,()=>fx.sparkle(j),19+(i*37)%110+Math.sin(a*6)*4,74+(i*29)%98-a*24)
 }

 const visitorPose=visitor(t)
 const drawVisitor=()=>{
   const a=visitorPose
   feet(a.x,a.y)
   return customer(4,a.dir,a.step,blink(t,.3),false,0,a.x,a.y,a.pose)
 }
 for(let j of [0,1]){
   const dir=j?'left':'right',kind=j?4:1, sx=j?362:117,sy=185-4*j, side=j?447:32
   const age=r(((t+28-j*14)%28)*1e6)/1e6
   const here=!j||visitorPose.seated
   const eating=age>=6.18&&age<14.98
   let bite=-1,down=false
   if(eating){
     const v=(age-6.18)%2.2
     bite=r(8*between(v,.15,.83)*(1-between(v,1.32,1.95)))/8
     down=v>=1.1
   }
   const eyes=blink(t,j*1.1)||bite>=.875
   put('chair',furniture.chair,sx-19,sy-44)
   const front=[]
   if(j&&visitorPose.behind)front.push(drawVisitor())
   if(here)front.push(customer(kind,dir,-1,eyes,true,bite,sx,sy,undefined,down))
   put('chairS'+j,()=>furniture.sideChair().crop(0,0,40,57,!!j),side-19,sy-18)
   let sipping=(t+4*j)%7, cup=r(8*between(sipping,1.9,2.65)*(1-between(sipping,3.8,4.5)))/8
   front.push(customer(j?3:2,dir,-1,blink(t,j+.42)||cup===1,true,cup,side,sy+26))
   put('table'+j+eating,()=>tabletop(!!j,eating),j?326:30,150-j*4)
   if(j)mist(411,178,4)
   if(age>=5.475&&age<23.825)tableMeal(j?357:122,176-4*j,age>=14.92)
   for(let draw of front)draw()
   if(here&&age>7.05&&age<8.33){
     const k=age-7.05
     put('heart'+(k<.25),()=>fx.heart(k<.25),sx+(j?-37:15),sy-72-6*between(k,0,.95))
   }
 }
 const onFloor=!visitorPose.seated&&!visitorPose.outside&&!visitorPose.behind
 if(onFloor&&visitorPose.y<y)drawVisitor()()
 feet(x,y)
 const eyes=blink(t,.84)
 const id=['waiter',clip,n,step,dir,+eyes,+empty,s.rotation].join('/')
 const actor=cached(id,()=>waiter({...s,blink:eyes}))
 put(id,()=>actor.image,x-52,y-68)
 if(actor.dish&&!empty)mist(x+actor.dish.x,y+actor.dish.y)
 if(onFloor&&visitorPose.y>=y)drawVisitor()()
 put('entry',furniture.lower,0,216)
 return frame
}
function render(list){
 let d=pixels(W,H)
 for(let i=0;i<list.length;i+=3)d.blit(sprites[list[i]],list[i+1],list[i+2])
 return d
}

module.exports={W,H,fps,duration,sprites,frame,render,service,visitor,cookCell}
