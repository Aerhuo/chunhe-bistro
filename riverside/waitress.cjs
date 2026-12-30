'use strict'
const px = require('../art/pixels.cjs')
const {make,stand} = require('./waitress_base.cjs')
const {eyelids} = require('./waitress_cloth.cjs')
const {board,trayFoot} = require('./waitress_art.cjs')
const {rear} = require('./waitress_rear.cjs')
const {serve,gather} = require('./handoff.cjs')
const {north} = require('./north_views.cjs')
const {south} = require('./south_views.cjs')

// Clockwise from north. The other seven headings reflect about the foot origin.
function direction(t,full,a){
 if(a===2||a===4)return rear(t,full,a===2?3:1)
 if(a<4)return north(t,full,a)
 if(a!==6)return south(t,full,a)
 if(t===-1)return stand(full)
 const image=px(96,72)
 image.blit(make(t,full).sprite,27,9)
 return {image,grip:full?[18,-22]:null}
}

function registerWaitress(register){
 function add(clip,n,q){
   register('s0_'+clip+'_'+n,q.image,48,62,q.grip)
   if(q.near)register('s0_'+clip+'_'+n+'_arm',q.near,48,62)
 }
 register('dishTray',board(),...trayFoot)
 const shade=px(27,12)
 shade.el(13,5,13,5,'af5e36')
 shade.el(13,5,11,5,'7d3731')
 register('trayShade',shade,13,4)
 for(let n=0;n<16;n++)add('unload',n,serve(Math.min(n,13),true))
 for(const t of [9,10,12])add('wait',t,stand(false,t))
 for(let k=0;k<=6;k++)for(let t=-1;t<20;t++){
   add('gather'+k,t,gather(t,k))
   if(t>=0)add('tuck'+k,t,rear(t,true,3,k))
 }
 for(let i=0;i<2;i++)register('lids'+i,eyelids.crop(i*9,0,9,3))
 for(const full of [false,true]){
   for(let a=0;a<=8;a++)for(let t=-1;t<20;t++){
     const q=direction(t,full,a)
     add((full?'carry':'walk')+a,t,q)
     // Preserve source identifiers used by the original art checks.
     if(a===6)add(full?'carry':'walk',t,q)
     if(a===2)add(full?'backCarry':'back',t,q)
   }
   for(let t=0;t<26;t++)add(full?'counterServe':'tableServe',t,serve(t,full))
 }
}
module.exports={registerWaitress,serve,direction}
