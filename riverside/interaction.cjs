'use strict'
// A local pair only knows the facing, worktop height and layer of a stack.
// Each grip is measured from the actor's feet to the base of the held item.
const side=26,depth=20,height=18,tableHeight=22,rack=2,bowlRise=4,trayRise=3
function contact(du,dv,z=height){
 if(Math.abs(du)+Math.abs(dv)!==1)throw Error('A shared edge is required')
 return [(du-dv)*side,(du+dv)*side/2-z]
}
const counter=contact(0,-1),table=contact(1,0,tableHeight),chef=contact(0,1)
const bowl=k=>contact(0,1,height+rack+k*bowlRise)
const tray=k=>contact(0,1,height+rack+k*trayRise)
const sinkPath=[[-15,-23],[-16,-23],[-17,-22],[-19,-19],[-22,-14],[-24,-9],chef,chef]
const metrics={side,depth,height,tableHeight,rack,bowlRise,trayRise,counter,table,chef}
module.exports={sinkPath,contact,metrics,counter,table,chef,bowl,tray}
