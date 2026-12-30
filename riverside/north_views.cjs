'use strict'
const pixels=require('../art/pixels.cjs')
const {ink,paint,foot}=require('./waitress_base.cjs')
const {rear,profile}=require('./waitress_rear.cjs')
const {arms}=require('./straight_arms.cjs')

// The back of the heel stays visible even when the toe points away.
function leg(d,t,turn,right){
 const side=right?1:-1
 const f=t<0?{x:-side,up:0}:foot(t,right)
 const stride=f.x+side
 const x=19+4*side+Math.round(turn*stride*.45)
 const y=50+turn*(right?1:0)-Math.round(stride*.7)-f.up
 const top=y-3
 const bands=right?['ttss','tssf','ssff','ywww','WiiW']:['xtts','tssf','tssf','dyww','ywww']
 for(let j=35;j<top;j++){
   const u=Math.min(1,(j-35)/Math.max(1,top-36))
   const center=Math.round((19+side*3)*(1-u)+x*u)
   paint(d,center-3,j,'K'+bands[Math.max(0,j-top+5)]+'K')
 }
 const heel=f.up?'KvrowK/KuvrvK/KBBBBK/.KKKK': 'KvrowK/KurrrK/KuvvvK/.KKKK'
 d.pic(x-3,top,heel,ink,right)
 if(turn)d.pic(x+1,top,'Kkk/ork/vvk/KK',ink)
}

function skirt(d,t,turn){
 const swing=t<0?0:Math.round(Math.sin(Math.PI*t/10)*1.5)
 for(let y=31;y<=42;y++){
   const u=Math.min(1,(y-31)/9)
   const mid=19+Math.round(u*(swing-turn))
   const r=7+Math.round(4*u)
   for(let i=-r;i<=r;i++){
     const a=Math.abs(i)
     const h=42-y-(a>9?2:a>6?1:0)
     if(h<0)continue
     const c=a===r||h===0?'K':h===1||a===4||a===r-1?'B':a===2||a===7?'z':'S'
     d.p(mid+i,y,ink[c])
   }
 }
 paint(d,14-turn,28,`
.KKK..KKK
KywwKKwwyK
KwiWywWiwK
KyywWWwyyK
.KKywwyKK
..KwyKwyK
.KwwKKywK
.KwyK.KwwK
.KyyK.KyyK
..KK...KK`)
}

const sleeve='...kk/..kOok/.kOooork/.kooorrk/krooorrk/krooorrk/kroorrvk/kroorrvk/'
function arm(d,t,loaded,turn,right){
 const swing=t<0?0:(right?1:-1)*Math.cos(Math.PI*t/10)
 const length=4+Math.round(2*swing)
 const rows=(sleeve+(loaded?'krorrruk/.krrvvuk/..kuuuk/...kkk':
   'kroorrvk/'.repeat(length)+'krrrvvuk/kuwyyyuk/kWWWWyk/kWwwwyk/.xtssk/.xsffx/.xtfsx/..kxx')).split('/')
 for(const [i,row] of rows.entries()){
   const tuck=!turn&&loaded?(right?-1:1)*Math.min(2,Math.floor(i/2)):0
   const dx=loaded?turn*Math.round(i/5)+tuck:-turn*Math.round(2*swing*i/18)
   d.pic((right?24:7)+dx,20+i,row.padEnd(8,'.'),ink,right)
 }
}

function north(t,loaded,angle){
 if(angle===3)return {...rear(t,loaded,2),behind:false}
 const image=pixels(96,72),d=pixels(52,58)
 leg(d,t,angle,false)
 leg(d,t,angle,true)
 paint(d,11,16,`
.....ktsstk
.....kxtssk
....kkttsskk
..kkoWwwwwWokk
.kooorWWWWroork
kOoooorrroooorrk
kooooorrroooorvk
krooorrrrooorvvk
.kroorrrrrorruk
.kvrrrrrrrrvvuk
.kurrrrrrvvvvuk
..kuvvvvvvvuuk
.KyyyyyyyyyyK
.KyWiiiWWWWyK
.KdywwwwwwyyK`)
 skirt(d,t,angle)
 if(angle){
   arm(d,t,loaded,angle,false)
   arm(d,t,loaded,angle,true)
 }else{
   // Close the sash behind the swing on both sides of the waist.
   d.box(11,28,13,30,ink.K)
   d.box(12,29,13,29,ink.y)
   d.box(24,28,26,30,ink.K)
   d.box(24,29,25,29,ink.y)
   arms(d,19,20,t,true,loaded)
 }
 if(angle){
   // Keep the ear in place and slide the knot closer to the nape.
   const hair=pixels(52,58)
   profile(hair,t,3)
   d.blit(hair.crop(9,0,24,8),9,0)
   d.blit(hair.crop(9,8,3,5),10,8)
   d.blit(hair.crop(5,8,16,14),7,8)
   d.blit(hair.crop(21,8,11,14),21,8)
 }else {
   profile(d,t,4)
   // Centred nape: keep the fastening still, bend the last four rows only.
   paint(d,9,7,`
KNmmNNmmnnnnnnmmNNmmK
KNmNNmnNNmmmmmNNmnNmK
KNNnnNmmnnurunnmmNnNK
.KnnNNnnurOYOruNNnnK
.KnnnnnuoYWYWYoumnK
..KnnnnuurOYoruunnK
..KnnnnKmbbamKnmnK
...KnnKmaammnKnnnK
....KKKmammmnKKKK
.....KKmmNmmnKKK
......KmmnNnnK`)
   d.box(10,18,17,19,0)
   paint(d,13,18,'kkttttttkk\nkoWwwwwWok\nrooWWWWoor')
   const dx=t<0?0:Math.round(Math.sin(t*Math.PI/10))
   paint(d,15+dx,18,'KmmnNnnK\nKnnnnnnK\n.KnnKnnK\n..KK.KK')
 }
 image.blit(d,29,12)
 return {image,grip:loaded?(angle?[13,-22]:[2,-18]):null,behind:!!loaded}
}
exports.north=north
