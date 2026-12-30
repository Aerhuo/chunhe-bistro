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
match(layer('bank','pond'),garden.garden(false),'Water + shore')
match(layer('rear','window'),house.walls(14),'17 wall panels')
for(const [key,side] of [['behind','rear'],['front','front']]){
 const fence=house.rail(side)
 fence.blit(house.frontStep(side),0,0)
 match(layer(key),fence,side+' fence')
}
