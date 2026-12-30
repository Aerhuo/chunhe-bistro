'use strict'
const px=require('../art/pixels.cjs')
const {serve}=require('./handoff.cjs')

// Bound booklet. Both actors use the same cover and anchor.
function book(d,x,y){
 d.pic(x-5,y-6,`
.kkkkkkkk.
kgLLLLLLGk
kgGGGGGGgk
kgGWyWGGgk
kgGGGGGGgk
kgWWWWWGgk
kgGYYYGGgk
kgGGyGGGgk
kgGGGGGGgk
kggggggggk
.kwwWWWWwk
..kkkkkkk.
`.trim().split(/\s+/).join('/'),{k:'342334',g:'225050',G:'347b70',L:'73b79c',
   W:'fff0bc',Y:'ffc750',w:'d69455',y:'e4a053'})
}
// Symmetric so the server and the two seat orientations agree at rest.
function flat(d,x,y){
 const rows=['.......kk','.....kkLL','...kkLGGG','.kkLGGYYG','kLGGWWWWW',
             'kwgGGGYGG','.kkwgGGGG','...kkwgGG','.....kkww','.......kk']
 const colors={k:'342334',g:'225050',G:'347b70',L:'73b79c',W:'fff0bc',Y:'ffc750',w:'d69455'}
 rows.forEach((row,j)=>{
   for(let i=0;i<8;i++){
     const c=colors[row[i]]
     if(c){d.p(x-8+i,y-5+j,c);d.p(x+7-i,y-5+j,c)}
   }
 })
}
// Use the existing bow and table-height wrist path, with fixed cuffs.
const pose=[2,2,3,4,5,6,7,8,9,10,11,13,14,15,16,17,18,19,20,22,25]
const cover=[[64,39],[64,39],[65,39],[66,39],[67,40],[69,42],
 [71,45],[72,48],[73,50],[74,52],[74,53]]
function give(n){
 const {image,near}=serve(pose[n],false)
 if(cover[n]){
   const [x,y]=cover[n]
   const hand=near.crop(x-5,y+2,5,5)
   if(n>=6)flat(near,x,y)
   else book(near,x,y)
   near.blit(hand,x-5,y+2)
 }
 return {image,near}
}
function register(add){
 const prop=px(16,10)
 flat(prop,8,5)
 add('menuFlat',prop,8,5)
 for(let n=0;n<pose.length;n++){
   const {image,near}=give(n)
   add('s0_give_'+n,image,48,62)
   add('s0_give_'+n+'_arm',near,48,62)
 }
}
module.exports={book,flat,give,register}
