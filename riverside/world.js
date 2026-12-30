'use strict'
// Ground units follow the two diagonal floor axes. Heights are measured in pixels.
// This module is shared by the sprite builder, the runtime and the collision tests.
const DiningRoom=(()=>{
 const point=(u,v,z=0)=>({u,v,z})
 const project=(u,v,z=0)=>[256+Math.round(u-v),80+Math.floor((u+v)/2)-z]
 const screen=p=>project(p.u,p.v,p.z)
 const rect=(id,u0,v0,u1,v1,h)=>({id,u0,v0,u1,v1,h})
 const centered=(id,p,r,h)=>rect(id,p.u-r,p.v-r,p.u+r,p.v+r,h)
 const halfTable=18,halfSeat=8,bodyRadius=9
 const counter=rect('counter',6,46,163,69,22)
 const sideboard=rect('sideboard',6,84,30,161,22)
 const kitchen=rect('kitchen',14,5,157,24,20)
 function diningSet(id,u,v,mirror=false){
   const origin=point(u,v)
   const relative=(a,b,z=0)=>point(u+(mirror?b:a),v+(mirror?a:b),z)
   const table=centered('table'+id,origin,halfTable,20)
   const rearSeat=id===0?[-11,-19]:[-13,-21],frontSeat=[26,-1]
   const chair=centered('chair'+id,relative(...rearSeat),halfSeat,15)
   const stool=centered('stool'+id,relative(...frontSeat),halfSeat,15)
   // Seated sprite registration is a drawing origin, separate from the chair footprint.
   const guest=id===0?relative(-12,-6):relative(-11,-17)
   // The guest sprite reaches 18 pixels sideways and 12 pixels up to the bowl base.
   const bowl=point(guest.u-1,guest.v+17,table.h)
   if(mirror){bowl.u=guest.u+17;bowl.v=guest.v-1}
   return {id,origin,mirror,table,chair,stool,guest,bowl,rearSeat,frontSeat}
 }
 const sets=[diningSet(0,88,184,true),diningSet(1,193.5,78.5),diningSet(2,181.5,174.5)]
 const plants=[['bamboo',24.5,171.5],['orange',28,208],['bamboo',204,28]].map(([key,u,v],idx)=>{
   const origin=point(u,v)
   return {key,origin,base:centered('plant'+idx,origin,7,45)}
 })
 const fixtures=[counter,sideboard,kitchen,...plants.map(p=>p.base),
    ...sets.flatMap(s=>[s.table,s.chair,s.stool])]
 const pass={fixture:counter,stand:point(105,counter.v1+12),dish:point(109,63,counter.h)}
 const table={fixture:sets[0].table,stand:point(sets[0].table.u1-1,sets[0].table.v0-13),dish:sets[0].bowl}
 // The actor is a square in ground space. Expand furniture by its half-width,
 // then clip the entire centre-line against each obstacle, including between ticks.
 function obstruction(a,b,r=bodyRadius){
   for(const p of [a,b])if(Math.min(p.u,p.v)<8+r||Math.max(p.u,p.v)>219-r)return 'wall'
   for(const obstacle of fixtures){
     let enter=0,exit=1
     for(const axis of ['u','v']){
       const lo=obstacle[axis+'0']-r,hi=obstacle[axis+'1']+r
       const x=a[axis],delta=b[axis]-x
       if(!delta){if(x<lo||x>hi){exit=-1;break}}
       else{
         const t0=(lo-x)/delta,t1=(hi-x)/delta
         enter=Math.max(enter,Math.min(t0,t1));exit=Math.min(exit,Math.max(t0,t1))
       }
     }
     if(enter<=exit)return obstacle.id
   }
   return null
 }
 function route(a,b){
   const hit=obstruction(a,b)
   if(hit)throw Error('Blocked service path: '+hit)
   const length=Math.hypot(b.u-a.u,b.v-a.v)
   return {length,at(distance){
     const t=Math.max(0,Math.min(1,distance/length))
     return point(a.u+(b.u-a.u)*t,a.v+(b.v-a.v)*t)
   }}
 }
 // For a projected overlap a figure beyond either near edge is in front.
 // If two footprints are diagonally separated, use foot depth to break the tie.
 function behind(p,b){
   const far=p.u<b.u0||p.v<b.v0,near=p.u>b.u1||p.v>b.v1
   return far===near?2*(p.u+p.v)<b.u0+b.u1+b.v0+b.v1:far
 }
 const aisle=route(pass.stand,table.stand)
 return {point,project,screen,counter,kitchen,sideboard,fixtures,sets,plants,pass,table,aisle,
   obstruction,route,behind,bodyRadius,halfTable,halfSeat}
})()
if(typeof module!=='undefined')module.exports=DiningRoom
