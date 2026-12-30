'use strict'
const {meta,assert}=require('./core.cjs')
const actor=require('./polish-actors.cjs')
const meal=require('./polish-food.cjs')
const memory=new WeakMap()
// Raw atlas cells can be shared by unrelated clips. Always work on a copy.
module.exports=function retouch(key,raw){
 if(key==='shadow'||key==='saucer'){
   const d=raw.crop(0,0,raw.w,raw.h)
   d.alpha=new Uint8Array(d.a.length)
   d.a.forEach((c,i)=>{
     if(!c)return
     d.a[i]=0x472137
     d.alpha[i]=key==='saucer'?95:c===0xcf8147?63:98
   })
   return d
 }
 const isActor=meta[key] && /^(?:s0_|g[0-5]_|chef)/.test(key)
 if(!isActor && !/^(food\d_|t_side|t_cup|saucer)/.test(key))return raw
 if(!memory.has(raw))memory.set(raw,new Map())
 const cache=memory.get(raw)
 if(!cache.has(key)){
   const d=(isActor?actor:meal)(key,raw.crop(0,0,raw.w,raw.h),meta[key])
   assert(d.w===raw.w&&d.h===raw.h,'Invalid bounds for '+key)
   cache.set(key,d)
 }
 return cache.get(key)
}
