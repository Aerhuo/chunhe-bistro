'use strict'
// Job clips supply contact times and grips. Each actor supplies their own
// body, clothes, footwear and gait, including during the walk between jobs.
const cheng=require('./cheng_service.cjs')
const chun=require('./chun_kitchen.cjs')
module.exports=function staffVariants(register,images){
  const pad=24
  for(const [key,source] of Object.entries(images)){
    const serving=key.startsWith('s0_')
    if(!serving&&(!key.startsWith('chef')||key==='chefWok'))continue
    const sprite=(serving?cheng:chun)(key,source,pad)
    register((serving?'acheng_':'xiaochun_')+key,sprite,pad-source.dx,pad-source.dy,source.grip)
  }
}
