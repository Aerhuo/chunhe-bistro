'use strict'
const assert=require('node:assert/strict')
const room=require('./world.js')
const {service,compose,cycle}=require('./play.js')
function validate(images,render){
 const {screen,point,pass,table,obstruction}=room
 // Negative controls: previous stops and a route tunnelling through a table.
 assert.equal(obstruction(point(104,73),point(104,73)),'counter')
 assert.equal(obstruction(point(96,161),point(96,161)),table.fixture.id)
 assert.throws(()=>room.route(point(40,184),point(135,184)),/Blocked/)
 assert.equal(obstruction(pass.stand,table.stand),null)
 assert.equal(room.behind(table.stand,table.fixture),true)
 assert.equal(room.behind(pass.stand,pass.fixture),false)
 for(const {fixture,dish} of [pass,table]){
   assert.equal(fixture.h,dish.z)
   assert(Math.min(dish.u-fixture.u0,fixture.u1-dish.u,dish.v-fixture.v0,fixture.v1-dish.v)>=4,'bowl base overhang')
 }
 function pixel({id,x,y,flip},X,Y){
   const {w,h,dx,dy,sprite}=images[id]
   const a=(flip?x-X:X-x)-dx,b=Y-y-dy
   return a>=0&&a<w&&b>=0&&b<h?sprite.a[a+b*w]:0
 }
 let minGap=Infinity,footChecks=0
 const poses=new Set()
 let prev=service(0)
 const rate=8
 for(let tick=0;tick<cycle*rate;tick++){
   const t=tick/rate
   const state=service(t),{x,y,ground,clip,n,flip}=state
   assert(Math.abs(x-prev.x)<=1&&Math.abs(y-prev.y)<=1,'jump '+t)
   assert.equal(obstruction(prev.ground,ground),null,'swept collision '+t)
   prev=state
   const calls=[]
   compose(t,images,(id,x=0,y=0,flip=false)=>{
     assert(images[id]&&Number.isInteger(x)&&Number.isInteger(y),id)
     calls.push({id,x,y,flip})
   })
   const bowls=calls.filter(c=>c.id.startsWith('bowl'))
   assert.equal(bowls.length,2)
   const staffIndex=calls.findIndex(c=>c.id===clip+n)
   const topIndex=calls.findIndex(c=>c.id==='table0')
   assert(calls.findIndex(c=>c.id==='pass')<staffIndex&&staffIndex<topIndex)
   const reach=calls.findIndex(c=>c.id.startsWith('reach'))
   if(reach>=0)assert(clip==='tableServe'&&reach>topIndex&&x===screen(table.stand)[0])
   const key=[clip,n,x,y,flip].join('/')
   if(poses.has(key))continue
   poses.add(key)
   // Check the actual opaque soles against the projected floor and all later
   // sprites. A valid centre point alone is insufficient to detect cut-off shoes.
   const staff=calls[staffIndex]
   const later=calls.slice(staffIndex+1)
   for(let X=x-13;X<=x+13;X++)for(let Y=y+4;Y>=y-7;Y--){
     if(!pixel(staff,X,Y))continue
     for(const item of later)assert(!pixel(item,X,Y),'shoe covered by '+item.id+' at '+t)
     const u=Y-80+(X-256)*.5,v=Y-80-(X-256)*.5
     for(const f of room.fixtures){
       const gap=Math.max(f.u0-u,u-f.u1,f.v0-v,v-f.v1)
       assert(gap>0,'sole inside '+f.id+' at '+t)
       minGap=Math.min(minGap,gap)
     }
     footChecks++
     break
   }
 }
 assert(minGap>=2,'shoe clearance too small')
 // Identical positions and unobstructed porcelain on both sides of all handoffs.
 for(const [dock,transitions] of [[pass,[6,325]],[table,[86,245]]]){
   const [x,y]=screen(dock.dish)
   for(const time of transitions)for(const t of [time-1,time,time+1]){
     const result=render(t)
     let found=0
     compose(t,images,(id,X,Y)=>{
       if(!id.startsWith('bowl')||X!==x||Y!==y)return
       found++
       const {w,h,dx,dy,sprite}=images[id]
       for(let j=0;j<h;j++)for(let i=0;i<w;i++){
         const c=sprite.a[j*w+i]
         if(c)assert.equal(result.a[(Y+dy+j)*result.w+X+dx+i],c,'bowl occluded at '+t)
       }
     })
     assert.equal(found,1,'handoff '+t)
   }
 }
 assert.deepEqual(render(0).a,render(cycle).a)
 return {sampleCount:cycle*rate,poses:poses.size,footChecks,minGap}
}
module.exports=validate
if(require.main===module){
 const {library,renderer}=require('./library.cjs')
 const images=library()
 console.log(validate(images,renderer(images)))
}
