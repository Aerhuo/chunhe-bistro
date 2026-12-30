'use strict'
const px=require('../art/pixels.cjs')
const {head,ink,paint}=require('./waitress_art.cjs')
const {animate,costume}=require('./waitress_cloth.cjs')
const W=52,H=60,X=21,Y=53
const sheet=(w=W,h=H)=>px(w,h)
const floorY=x=>Math.floor(x/2)
// Release the heel just after toe-off. Keeping the root planted for an
// extra tick here made the rear ankle stick out for only one frame.
const shift=[0,1,3,5,7,10,13,16,18,19,20]
const lift=[0,1,2,2,2,2,2,1,1,0,0]
// Keep the torso on one pixel row. Foot cels already carry the step height.
// A second body bob makes the whole actor look like it is vibrating.
const rise=[0,0,0,0,0,0,0,0,0,0]
function foot(t,near){
 const k=(t+(near?0:10))%20
 const start=t-k
 const air=Math.max(k-10,0)
 const travel=start+5+shift[air]
 const x=travel-t+(near?-1:1)
 const y=floorY(travel)-floorY(t)+(near?1:0)-lift[air]
 return {k,x,y,near,up:lift[air]}
}
// Short block heel. Draw up from the planted sole so the lower collar meets
// the ankle one row lower in every pose without moving either contact.
const shoes={
 strike:[
  '.KvWWyK',
  '.KrowwoOK',
  '.Kvruvorrk',
  '.KK..KKKK',
  '.KK'
 ],
 plant:[
  '.KvWWyK',
  '.KrowwoOK',
  '.Kvrrooork',
  '.KuKKKuvvk',
  '.KK...KKK'
 ],
 rise:[
  '.KvWWyK',
  '.KrowwkK',
  '.KvrrooOK',
  '.KuKKroork',
  '.KK..Kuvvk',
  '......KKK'
 ],
 toe:[
  '.KvWWyK',
  '.Krowwk',
  '.KvrrooOk',
  '.KuKKvrork',
  '..KK.Kuvvk',
  '......KKK'
 ]
}
function shoeAt(k){
 return k===19||k===0?shoes.strike:k<9||k>=16?shoes.plant:k>=11&&k<=13?shoes.toe:shoes.rise
}
const side={...ink,r:'a13646',o:'ca4a46',v:'832b40',u:'65293d',w:'de9e62',y:'b97452'}
function leg(d,t,near){
 const f=t<0?{k:4,x:near?-3:3,y:near?0:-1,up:0}:foot(t,near), k=f.k
 const x=X+f.x,y=Y+f.y
 const rows=shoeAt(k)
 const ankle=x-1,top=y+1-rows.length
 const hip=X+(near?-2:2)
 const kneeY=Y-12+rise[Math.max(0,t)%10]
 const knee=hip+Math.round((ankle-hip)*0.35)+Math.min(2,f.up)
 const skin=near?['ttss','ssff','ssff','ywww','WiiW']:['xtss','tssf','tssf','dyww','ywww']
 // Calf continues under the hem even on the short, rear-facing part of the gait.
 for(let j=Y-16;j<=top+1;j++){
   const u=Math.max(0,Math.min(1,(j-kneeY)/Math.max(1,top-kneeY)))
   const c=Math.round(knee+(ankle-knee)*u)
   const band=j<top-3?0:j===top-3?1:j===top-2?2:j===top-1?3:4
   paint(d,c-2,j,'K'+skin[band]+'K')
 }
 d.pic(x-4,top,rows.join('/'),near?ink:side)
}
// Hand-drawn sleeve cels. The cuff and hand share an outline in every pose.
const sleeve=[
`
......kkk
.....kOook
....kOooork
....koooork
...koooorrk
...krooorrk
..krooorrvk
..kroorrvk
.kroorrvvk
.kroorrvk
kroorrvvk
kroorruk
kuuwyyk
kwWWyk
kwWwyk
xtssk
xsfsk
xtssk
.kxx
`,
`.....kkk
....kOook
...kOooork
...koooork
..koooorrk
..krooorrk
.krooorrvk
.kroorrvvk
.kroorrvk
.kroorrvk
kroorrvvk
kroorrvuk
krrrvvuk
kuuwyyyk
.kWWWyk
.kWwwyk
.xtssk
.xsfsk
.xtssk
..kxx`,
`
....kkk
...kOook
..kOooork
..koooork
..koooorrk
..kroorrvk
..kroorrvk
.kroorrvk
.kroorrvk
.kroorrvvk
.kroorrvuk
.kroorruk
.krrrvvuk
.kuuwyyk
.kwWWyk
.kWwwyk
..xtssk
..xsffx
..xtfsx
...kxx
`,
`
...kkk
..kOook
.kOooork
.koooork
.koooorrk
.krooorrk
.krooorrk
.kroorrvk
.kroorrvk
.kroorrvk
.kroorruk
.kroorruk
.krrrvvuk
.kuyyyyuk
.kWWWWyk
.kyWwwyk
..ktsstk
..xsffsk
...xfsx
....xx
`,
`.kkk
kOook
kOooork
koooork
koooorrk
krooorrk
krooorrvk
krooorrvk
kroooorvk
.krooorrk
.kroorrvk
.kroorrvk
..kuyyyyuk
...kWWWWyk
...kyWwwyk
....xtsstk
....xsffsk
.....xtsx
......xx
`
]
// Extra poses through the quick middle of the swing, one px at the wrist.
const between=[
`
......kkk
.....kOook
....kOooork
....koooork
...koooorrk
...krooorrk
..krooorrvk
..kroorrvvk
..kroorrvk
.kroorrvvk
.kroorruk
.krrrvvuk
.kuuwyyk
.kwWWyk
.kwWwyk
.xtssk
.xsfsk
.xtssk
..kxx
`,
`
.....kkk
....kOook
...kOooork
...koooork
..koooorrk
..krooorrk
..kroorrvk
.kroorrvvk
.kroorrvk
.kroorrvk
.kroorrvvk
.kroorruk
.krrrvvuk
.kuuwyyk
.kWWWWyk
.kWwwwyk
.kxtssk
..xsffx
..xtfsx
...kxx
`,
`
...kkk
..kOook
.kOooork
.koooork
.koooorrk
.krooorrk
.kroorrvk
kroorrvvk
kroorrvvk
kroorrvvk
kroorrvuk
kroorrvuk
krrrvvuk
.kuuwyyk
.kWWWWyk
.kyWwwyk
..ktsstk
..xsffsk
...xfsx
....xx
`,
`
..kkk
.kOook
kOooork
koooork
koooorrk
krooorrk
krooorrk
kroorrvk
kroorrvvk
.kroorrvk
.kroorrvk
.krrrvvuk
..kuyyyyk
..kWWWWyk
..kyWwwyk
...xtsstk
...xsffsk
....xtsx
.....xx
`
]
const swing=[0,0,1,2,3,4,5,6,7,8,8,8,7,6,5,4,3,2,1,0]
// At the same wrist position, the cloth is packed on a different side on
// the return swing. The folds pass down the sleeve before the binding turns.
const drawFold=[0,0,0,1,1,1,2,2,2,2,1,1,1,0,0,0,-1,-1,-1,-1]
function arm(d,s,t){
 const rows=(s%2?between[s>>1]:sleeve[s>>1]).trim().split(/\s+/).map(row=>'.'+row)
 const cuff=rows.findIndex(row=>row.includes('y'))
 const fold=drawFold[t],edge=drawFold[(t+19)%20]
 const x=[8,8,9,9,9,10,10,11,11][s]
 for(let j=0;j<rows.length;j++){
   const line=rows[j],left=line.indexOf('k'),right=line.length-1
   if(j>=cuff-6&&j<cuff){
     const from=cuff-j
     const facing=fold>0
     const gather=fold===2?5:4
     // A two-row diagonal crease and a soft roll over the binding.
     if(fold&&(from===gather||from===gather-1)){
       const inset=from===gather?1:2
       const a=facing?right-inset-2:left+inset
       const shade=facing?'rrv':'vrr'
       rows[j]=line.slice(0,a)+shade+line.slice(a+3)
     }
     if(edge>0&&from<=3){
       rows[j]='.'.repeat(left-1)+'kr'+rows[j].slice(left+1)
     }else if(edge<0&&from<=3){
       rows[j]=rows[j].slice(0,-1)+'vk'
     }
   }
 }
 paint(d,x-1,20,rows.join('\n'))
}
function backSleeve(d,s){
 const back=[
`
.krrk
.korrk
.korrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvvvk
.kuvvk
.kuvvk
.kuvyk
.kywwk
..xtsk
..xsfk
..xstk
...xx
`,
`
.krrk
.korrk
.korrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvrrrk
.kvvrrk
.kuvvrk
.kuvvvk
.kuvwyk
.kyWWWk
..kywwk
...xtsk
...xsfk
...xtsk
....xx
`,
`
.krrk
.korrk
.korrk
.kvrrk
.kvrrrk
.kvrrrk
.kvrrrk
.kvrrrvk
.kvvrrrk
.kvvrrrvk
..kvvrrvk
..kuuvvvk
...kuwyyk
....kyWWwk
....ktywwk
.....xsfsk
.....xtfsk
......kxx
`]
 paint(d,24+Math.min(0,s-2),20,back[Math.max(0,s-2)])
}

function make(t,loaded=false,blink=false){
 const sprite=sheet()
 leg(sprite,t,false)
 leg(sprite,t,true)
 const food=animate(sprite,t,loaded,blink,{arm,backSleeve,s:swing[t],X,Y})
 return {sprite,food}
}

function stand(loaded=false,phase=10){
 const image=px(96,72),sprite=sheet()
 leg(sprite,-1,false)
 leg(sprite,-1,true)
 animate(sprite,phase,loaded,false,{arm,backSleeve,s:4,X,Y,hem:10})
 image.blit(sprite,48-X,62-Y)
 return {image,grip:loaded?[18,-22]:null}
}
module.exports={head,ink,paint,foot,shoeAt,costume,make,stand,arm,backSleeve,leg}
