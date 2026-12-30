// Staging of one uninterrupted two-table service. Positions are foot contacts.
// Every layer is reusable. Only small sprite IDs and integer positions go into the timeline.
const pixels=require('./pixels.cjs')
const room=require('./room.cjs')
const furniture=require('./furniture.cjs')
const {actor,chopsticks}=require('./people.cjs')
const fx=require('./motion.cjs')
const W=480,H=270, fps=30,duration=28
const sprites=[],keys=new Map()
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(t,1))
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const between=(t,start,end)=>smooth((t-start)/(end-start))
const blink=(t,off=0)=>(t+off)%3.5<.14
const r=Math.round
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
function travel(t,points){
  let dist=0
  for(let i=1;i<points.length;i++){
    const [a,x,y]=points[i-1],[b,X,Y]=points[i],leg=Math.hypot(X-x,Y-y)
    if(t<=b){
      const k=Math.max(0,(t-a)/(b-a))
      return {x:r(mix(x,X,k)),y:r(mix(y,Y,k)),step:t>a&&k<1&&leg>0?Math.floor((dist+k*leg)/2)%12:-1}
    }
    dist+=leg
  }
  let [,x,y]=points.at(-1)
  return {x,y,step:-1}
}
function visitor(t){
 if(t<1.25||t>=16.85)return {seated:true}
 if(t>=8.2&&t<10.5)return {outside:true}
 const entering=t>=10.5
 let route=entering?[[10.5,240,339],[12,240,270],[13.55,292,211],[14.7,316,175],[15.17,316,175],[16.42,362,175],[16.85,362,181]]:
 [[1.25,362,181],[1.6,362,175],[2.85,316,175],[3.95,304,208],[4.9,286,231],[6.45,240,270],[8.2,240,339]]
 const pos=travel(t,route)
 return {...pos,dir:entering?(t<14.88?'up':t<16.42?'right':'left'):'left',behind:pos.x>=322}
}
function service(t){
 const right=t>=14, u=t%14,sgn=right?1:-1
 const x0=245-23*sgn, end=245+23*sgn
 const xs=right?318:161,ys=right?193:197,xe=479-xs,ye=390-ys
 const {x,y,step}=travel(u,[
   [0,x0,105],[2.15,x0,105],[3.1,r(mix(x0,xs,.31)),140],[5.1,xs,ys],[5.46,xs+sgn*9,ys],[5.75,xs+sgn*9,ys],[6.1,xs,ys],[6.2,xs,ys],
   [6.6,r(mix(xs,xe,.1)),201],[9.35,r(mix(xs,xe,.9)),201],[9.8,xe,ye],
   [10.06,xe-sgn*9,ye],[10.28,xe-sgn*9,ye],[10.55,xe,ye],[10.6,xe,ye],[12.8,r(mix(xe,end,.7)),130],[13.65,end,105],[14,end,105]])
 const face=u<6.1?sgn:-sgn
 const away=u>10.7&&u<13.58
 const bob=step<0?0:[0,0,-1,-1,-1,0][step%6]
 return {right,u,x,y,step,face,away,tx:x+23*face,ty:y-29+bob}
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
 function dish(x,y,empty=false,shadow=true){
   if(shadow)put('dishshadow',()=>{let d=pixels(22,7);d.el(11,3,10,3,'w3');d.el(10,3,7,2,'w2');return d},x-10,y)
   put('bowl'+empty,()=>fx.bowl(empty),x-11,y-11)
   if(!empty)mist(x,y)
 }
 function person(kind,dir,step,eyes,carry,sit,action,x,y){
    const id=[kind,dir,step,+eyes,+carry,+sit,r(action*8)].join('/')
    const fn=()=>actor(kind,dir,step,eyes,carry,sit,action)
    if(dir==='backleft')put(id,()=>actor(kind,'up',step,eyes,carry,sit,action).crop(0,0,105,80,true),x-52,y-68)
    else put(id,fn,x-52,y-68)
 }
 function feet(x,y){put('feet',()=>fx.shadow(16,3),x-14,y-2)}
 const {right,u,x,y,step,face,away,tx,ty}=service(t)
 put('room',room.room,0,0)
 const beat=Math.floor(t*12)%24, smile= (t%4>2.5 || blink(t))
 const passing=u>=.91&&u<1.92
 put('chef'+beat+smile+passing,()=>fx.chef(beat,smile,passing),152,26)
 put('counter',room.counter,0,0)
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
 // Hand over the finished order. At the end of each trip the empty
 // dish is slid onto the return stack before the next one is served.
 if(u<.88){
    let a=between(u,0,.42),b=between(u,.42,.88)
    dish(mix(245,287,b),mix(mix(ty,73,a),64,b),true)
 }
 if(u>=.91&&u<2.15){
   let a=between(u,.91,1.68),b=between(u,1.75,2.13)
   if(u<1.92){
     let n=r(10*a*(1-between(u,1.68,1.92)))
     put('pass'+n,()=>fx.pass(n),200,55)
   }
   dish(mix(219,245,a),mix(mix(68,73,a),ty,b))
 }
 const guest=visitor(t)
 for(let j of [0,1]){
   let dir=j?'left':'right',kind=j?4:1, sx=j?362:117,sy=185-4*j, side=j?447:32
   let age=(t+28-j*14)%28
   const here=!j||guest.seated
   let bite=0
   if(age>6.1&&age<15.05){
     const v=(age-6.1)%2.25
     bite=r(8*between(v,.12,.79)*(1-between(v,1.3,1.92)))/8
   }
   let eyes=blink(t,j*1.1)||bite>=.875
   put('chair',furniture.chair,sx-19,sy-44)
   if(j&&guest.behind){
     feet(guest.x,guest.y)
     person(4,guest.dir,guest.step,blink(t,.3),false,false,0,guest.x,guest.y)
   }
   if(here)person(kind,dir,-1,eyes,false,true,-1,sx,sy)
   put('chairS'+j,()=>furniture.sideChair().crop(0,0,40,57,!!j),side-19,sy-18)
   let sipping=((t+4*j)%7),cup=r(8*between(sipping,1.9,2.65)*(1-between(sipping,3.8,4.5)))/8
   person(j?3:2,dir,-1,blink(t,j+.42)||cup===1,false,true,cup,side,sy+26)
   put('table'+j,()=>furniture.table(!!j),j?326:30,150-j*4)
   if(j)mist(411,178,4)
   if(age>=5.65&&age<23.8) dish(j?357:122,176-4*j,age>14.85)
   if(here&&age>5.9&&age<15.35){
      put('arm'+kind+'-'+bite,()=>chopsticks(kind,dir,bite),sx-16,sy-42)
   }
   if(here&&((age>5.7&&age<6.95)||(age>13.6&&age<14.9))){
      let phase=age>13?age-13.6:age-5.7
      put('heart'+(phase<.25),()=>fx.heart(phase<.25),sx+(j?-37:15),sy-72-6*between(phase,0,.95))
   }
 }
 const drawVisitor=()=>{
    feet(guest.x,guest.y)
    person(4,guest.dir,guest.step,blink(t,.3),false,false,0,guest.x,guest.y)
 }
 const onFloor=!guest.seated&&!guest.outside&&!guest.behind
 if(onFloor&&guest.y<y)drawVisitor()
 feet(x,y)
 const dir=away?(face===1?'up':'backleft'):(face===1?'right':'left')
 const turn=u>5.94&&u<6.26
 person(0,dir,step,blink(t,.84),!turn,false,0,x,y)
 if(turn){
   const n=r((u-6.1)*60)*(right?-1:1)
   put('pivot'+n,()=>fx.pivot(n),x-29,y-29)
 }
 if(u>=2.15&&u<5.65){
   let a=between(u,5.1,5.65)
   dish(mix(tx,right?357:122,a),mix(ty,right?172:176,a)-Math.sin(a*Math.PI)*3,false,false)
 }
 if(u>=9.8){
   let a=between(u,9.8,10.5)
   dish(mix(right?122:357,tx,a),mix(right?176:172,ty,a)-Math.sin(a*Math.PI)*3,true,false)
 }
 const reach=between(u,4.91,5.48)*(1-between(u,5.68,5.94))+
      between(u,9.77,10.04)*(1-between(u,10.2,10.57))
 if(reach>0){
    const n=r(reach*8)
    put('reach'+n+'/'+face,()=>fx.reach(n,face),x-30,y-31)
 }
 if(onFloor&&guest.y>=y)drawVisitor()
 put('entry',furniture.lower,0,216)
 return frame
}
function render(list){
 let d=pixels(W,H)
 for(let i=0;i<list.length;i+=3)d.blit(sprites[list[i]],list[i+1],list[i+2])
 return d
}
module.exports={W,H,fps,duration,sprites,frame,render,service,visitor}
