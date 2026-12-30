'use strict'
const room=typeof module!=='undefined'?require('./world.js'):DiningRoom
const cycle=360
function service(t){
 const {table,pass,aisle,screen}=room
 function at(clip,n,flip=false,p=pass.stand){
   const [x,y]=screen(p)
   return {clip,n,flip,x,y,ground:p}
 }
 function lane(clip,dt,outbound){
   // Four ticks accelerating, 32 cruising, four braking. Two ground units
   // per stride frame keeps the supporting shoe planted on a 2:1 diagonal.
   const ramp=dt<4?dt*dt/8:dt<36?dt-2:36-(40-dt)**2/8
   const travel=Math.round(aisle.length*ramp/36)
   const foot=(Math.floor((travel+1)/2)+2)%8
   return at(clip,foot,outbound,aisle.at(outbound?travel:aisle.length-travel))
 }
 const i=Math.floor(t),stop=table.stand
 if(t<16)return at('counterServe',15-i)
 if(t<28)return at('pivot',i-16)
 if(t<31)return at('tableServe',0,true)
 if(t<71)return lane('carry',t-31,true)
 if(t<99)return at('tableServe',Math.max(0,Math.min(15,i-76)),true,stop)
 if(t<105)return at('turn',i-99,true,stop)
 if(t<109)return at('rotate',i-105,false,stop)
 if(t<149)return lane('back',t-109,false)
 if(t<153)return at('rotate',152-i)
 if(t<185)return at('counterServe',15)
 if(t<191)return at('turn',i-185)
 if(t<194)return at('turn',5)
 if(t<234)return lane('walk',t-194,true)
 if(t<255)return at('tableServe',Math.min(15,254-i),true,stop)
 if(t<267)return at('pivot',266-i,false,stop)
 if(t<271)return at('rotateFull',i-267,false,stop)
 if(t<311)return lane('backCarry',t-271,false)
 if(t<315)return at('rotateFull',314-i)
 return at('counterServe',Math.min(15,i-315))
}
function compose(time,images,put){
 const t=time%cycle,i=Math.floor(t),tau=2*Math.PI*t/cycle
 const wave=(v,k=1,phase=0)=>Math.round(v*Math.sin(tau*k+phase))
 const anim=(len,loops,offset=0)=>(Math.floor(t*len*loops/cycle)+offset)%len
 const steam=(x,y,offset=0)=>put('steam'+anim(24,13,offset),x,y)
 const {clip,n,flip,x:sx,y:sy,ground}=service(t)
 const frame=clip+n,grip=images[frame].grip
 // The animation socket owns the bowl until the hands actually release it.
 const dish=grip?'held':t<76||t>=315?'counter':'seated'
 const portion=t<144||t>=346?2:t<204?1:0
 const noodles=(x,y,stage,hot)=>{
   if(hot)steam(x+1,y-12,3)
   put('bowl'+stage,x,y)
 }
 put('garden')
 for(const [x,y,h] of [[44,257,1],[59,270,5],[164,327,3],[387,297,2],[466,258,7],[441,241,3],[96,272,0],[342,322,5]]){
   put('glint'+anim(8,7,h),x+wave(3,2,h),y)
 }
 put('fish'+anim(8,11),56+wave(16),271-wave(7)+wave(2,3))
 put('fish'+anim(8,9,3),418-wave(19,1,2),277-wave(8,1,2)+wave(2,2),true)
 put('base');put('shadow',sx,sy);put('walls')
 const groups=[]
 function group(bounds,draw){groups.push({front:room.behind(ground,bounds),draw})}
 group(room.sideboard,()=>{
   put('cabinet');put('cat'+anim(16,5),156,126);put('flowers',181,115)
 })
 group(room.kitchen,()=>put('back'))
 group(room.counter,()=>{
   put('pass');put('chef'+anim(24,10))
   steam(250,101,13);steam(344,139);steam(339,140,9)
 })
 for(const {base,key,origin} of room.plants)group(base,()=>put(key,...room.screen(origin)))
 const bite=dt=>Math.min(23,Math.floor(dt*24/42))
 const poses=[
    t<99||t>=224?-1:t<164?bite(t-99):bite(t-164),
    bite((t+12)%90), Math.min(23,Math.floor(((t+9)%120)*24/55))
 ]
 for(const set of room.sets){
   const {id,mirror,table,stool}=set
   const [x,y]=room.screen(set.origin),[px,py]=room.screen(set.guest)
   const key=id+'_'+poses[id]
   group(table,()=>{
     put('foot'+id,x,y,mirror)
     put('guest'+key,px,py,mirror)
     put('table'+id,x,y,mirror)
     if(poses[id]<0)put('hands'+key,px,py,mirror)
     if(id===0&&images['reach'+frame])put('reach'+frame,sx,sy,flip)
     if(id===1||id===0&&dish==='seated'){
       const [bx,by]=room.screen(set.bowl)
       put('saucer',bx,by)
       noodles(bx,by,id===1?2:portion,id===1||t<144)
     }
     if(poses[id]>=0)put('hands'+key,px,py,mirror)
   })
   group(stool,()=>put('seat'+id,x,y,mirror))
 }
 // The apron, torso and legs stay together even if the actor changes sides.
 for(const layer of groups)if(!layer.front)layer.draw()
 put(frame,sx,sy,flip)
 for(const layer of groups)if(layer.front)layer.draw()
 if(dish==='counter')noodles(...room.screen(room.pass.dish),portion,portion>0)
 if(grip){
   const [dx,dy]=grip
   noodles(sx+(flip?-dx:dx),sy+dy,portion,portion===2)
 }
 for(const [x,y,k] of [[210,49,1],[91,109,4],[445,117,2],[41,139,0]])put('lamp'+anim(8,5,k),x,y)
 put('rail');put('jetty')
}
if(typeof module!=='undefined')module.exports={cycle,service,compose}
