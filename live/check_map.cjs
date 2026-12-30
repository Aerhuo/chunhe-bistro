'use strict'
const {assert,meta,blit,px}=require('../kit/core.cjs')
const {parts}=meta._meta.mapGrid
const house=require('../riverside/house.cjs')
const garden=require('../riverside/garden.cjs')
const layer=(...names)=>{
 const d=px(512,336)
 for(const {key,u,v,layer} of parts)if(names.includes(layer))blit(d,key,226+26*(u-v),123+13*(u+v))
 return d
}
const match=(actual,expected,name)=>{
 let count=0
 actual.a.forEach((c,i)=>{if(c!==expected.a[i])count++})
 assert.equal(count,0,name)
 console.log(name,'identical')
}
const ref=px(512,336)
blit(ref,'groundFrame')
match(layer('base'),ref,'Deck + foundation')
const ground=layer('base')
for(let u=0;u<8;u++)for(let v=-2;v<7;v++)
 blit(ground,'ground_'+u+'_'+v,226+26*(u-v),123+13*(u+v))
match(ground,require('../riverside/tiles.cjs').foundation({sprite:house.base(),dx:0,dy:0}),'Bare floor without baked plant shadows')
assert(meta.potShadow)
const view=require('../riverside/view.cjs')
const wide=px(view.width,view.height)
for(const {key,u,v,layer} of parts)if(['bank','pond'].includes(layer))
 blit(wide,key,view.x+226+26*(u-v),view.y+123+13*(u+v))
match(wide,garden.garden(false,view),'Water + shore')
match(layer('rear','window'),house.walls(14),'17 wall panels')
for(const [key,side] of [['behind','rear'],['front','front']]){
 const fence=px(view.width,view.height),actual=px(view.width,view.height)
 fence.blit(house.rail(side),view.x,view.y)
 fence.blit(house.frontStep(side,view),0,0)
 for(const p of parts)if(p.layer===key)blit(actual,p.key,view.x+226+26*(p.u-p.v),view.y+123+13*(p.u+p.v))
 match(actual,fence,side+' fence')
}
