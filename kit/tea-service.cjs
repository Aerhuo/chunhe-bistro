'use strict'
// Aligned to the seated body's (48,62) pivot. Cup pixel (5,0) is the rim.
const {px}=require('./core.cjs')
const {arm}=require('../riverside/diners.cjs')
const {cup}=require('./polish-food.cjs')
const rest={dx:-10,dy:-14}
const palette=[
 [0x425f91,0x568bc3,0x8ccae5,0xbbe7ed],
 [0xba4534,0xe96436,0xffad46,0xffdb75],
 [0x2c435e,0x36687b,0x5a9297,0x91b8ac],
 [0x527657,0x78a66f,0xb4cf83,0xdce5aa],
 [0x75518b,0xa077b3,0xc6a3d2,0xe6cfeb],
 [0x755461,0xa4787b,0xc69c91,0xe3c4a6]
]
// The first and last frames match the resting arms. The rim stays on the
// tabletop until both hands close around the cup and returns before release.
function sip(kind,n){
 const d=px(96,72),k=kind%3
 const t=Math.min(n,23-n),mug=px(13,13)
 const x=48+rest.dx+5+[0,0,0,0,0,1,1,0,-1,-2,-2,-2][t]
 const y=62+rest.dy-[0,0,0,0,1,4,7,11,14,16,16,16][t]
 const left=[[44,44],[42,46],[40,50]][t]||[x-4,y+5]
 const right=[[50,45],[50,47],[49,51]][t]||[x+5,y+5]
 const el=[42,44,46,47,47,46,44,42,41,40,40,40][t]
 arm(d,k,45,39,45-Math.min(4,t),el,...left)
 cup(mug,t<=3)
 d.blit(mug,x-5,y)
 arm(d,k,54,39,55-Math.min(2,t),Math.max(el,43)+(t<2?1:0),...right)
 if(kind>=3)d.replace(Object.fromEntries(palette[k].map((c,i)=>[c,palette[kind][i]])))
 return d.crop(32,28,32,34)
}
module.exports={sip,rest}
