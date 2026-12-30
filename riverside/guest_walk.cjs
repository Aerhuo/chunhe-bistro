'use strict'

const px=require('../art/pixels.cjs')
const diner=require('./diners.cjs')
const ink='332439'
// Reflect each complete head about the planted origin, including the ponytail.
const heads=[0,1,2].map(k=>{
 const face=px(96,72),mirror=px(96,72)
 diner.head(face,k,false)
 mirror.blit(face,1,0,true)
 return mirror
})
const clothes=[0,1,2].map(k=>[false,true].map(back=>{
 const garment=px(96,72),out=px(96,72)
 diner.clothing(garment,k,back)
 out.blit(garment,1,0,!back)
 return out
}))
const trousers=[['253452','384c72','50648a'],['332439','51324b','814152'],['332439','54404d','735762']]
const leather=[['253656','4e6894','8ccae5','ffe5b8'],['6c2439','ba4534','ffad46','dd8056'],['432737','734235','ba7350','a55b3a']]

// One cycle travels (+16,+/-8). Both feet share the ground during transfer.
// The ankle rolls off the toe, then the knee leads the returning foot.
const advance=[0,1,2,5,8,11,14,15,16]
const height=[[0,1,2,3,3,2,2,1,0],[0,1,1,2,3,2,2,1,0],[0,1,1,2,2,2,1,1,0]]
const shoes={
 heel: '..ooo..../.obcccoo./.obcclllo/.obsssso./.ooooo...',
 flat: '..ooo..../.obccco../.obcclloo/.obssssso/..oooooo.',
 roll:'.oooo..../.obcco.../.obscllo./..oosssoo/....oooo.',
 toe: '.oooo..../.obcco.../..obclo../...osllo./....osso./.....ooo.',
 back: '.oooooo./.obccclo/.obbccco/.obssso./..oooo..',
 up:   '..ooooo./.obccclo/.obsssso/.osssoo./.ooooo..'
}
function legs(d,k,back,n,bob,sway,sitting=0){
 const [shade,base,light]=trousers[k]
 const [b,c,l,s]=leather[k]
 for(const side of [-1,1]){
   const near=side>0,idle=n<0
   const step=idle?4:(n+(near?0:8))%16
   const air=Math.max(0,step-8),lift=height[k][air]
   const ground=n-step+4+advance[air]
   const reach=ground-n,offset=side*(back?1:-1)
   const x=48+offset*(idle?3:2)+reach+Math.round(sitting/2)
   const y=61+side+Math.floor((back?-ground:ground)/2)-Math.floor((back?-n:n)/2)-lift-Math.max(0,sitting-1)
   const hip=48+offset*2+sway
   const knee=hip+Math.round((x-hip)*.42)+Math.min(lift,2)+sitting
   const bend=52+bob+side-Math.min(lift,1)-Math.round(sitting/2)
   const shape=back?(air?shoes.up:shoes.back):step===0||step===15?shoes.heel:
     step>=9&&step<=11?shoes.toe:step>=7&&step<=12?shoes.roll:shoes.flat
   const top=y-shape.split('/').length+1
   // Keep enough calf between the raised shoe and the knee for the return arc.
   const ky=Math.min(bend,top-3)
   const bands=k===1?(near?['tssf','ssff','ssff','wWWW']:['xtss','ttss','tssf','ywww']):
     (near?['bccl','bclc','bccc','bbbb']:['bbbc','bbcc','bbbc','bbbb'])
   const map={o:ink,b:shade,c:base,l:light,t:'d9795c',x:'a64e48',s:'ffac7c',f:'ffd19d',w:'ffd28a',W:'fff0c2',y:'e1a664'}
   for(let row=42+bob;row<=top+1;row++){
     const mid=row<ky?hip+(knee-hip)*(row-42-bob)/(ky-42-bob):
       knee+(x-knee)*(row-ky)/Math.max(1,top+1-ky)
     const pattern=bands[Math.min(3,Math.max(0,3+row-top))]
     d.pic(Math.round(mid)-3,row,'o'+pattern+'o',map)
   }
   d.pic(x-4,top,shape,{o:ink,b,c:near?c:b,l:near?l:c,s})
 }
}
// Shoulder rotation leads the bent elbow. The wrist trails at each reversal.
const swing=[5,5,4,3,1,-1,-2,-3,-4,-4,-3,-2,0,1,3,4]
function sleeve(d,k,x,y,phase,far,idle,back){
 const amount=[.90,.75,.58][k]*(far?.65:1)
 const wrist=idle?0:Math.round(swing[phase]*amount)
 const elbow=idle?0:Math.round(swing[(phase+1)%16]*amount*.55)-1
 const shoulder=idle?0:Math.round(swing[(phase+1)%16]/7)
 const rise=Math.round(Math.abs(wrist)*.45)
 diner.arm(d,k,x+shoulder,y,x+elbow,y+5,x+wrist,y+10-rise+(back?-1:1)*shoulder,far)
}
// Carry the same hairline and crown into the rear three-quarter view.
function rearHead(k){
 const d=px(96,72)
 const fill=diner.portrait(d,k)
 d.blit(heads[k].crop(0,0,96,21),0,0)
 fill(39,21,k===0?`
.KnmhhmmmmmmhhhhmmmnK
.KnmhmnmmmmmmmhhmmmnK
.KnmmmnmmmmmnmmmmmmnK
.KnnmmnmmmmnmmmmmnnnK
.KnnmmnnmmnmmmnnnnnnK
..KnnmmnnmmnnnnmmnnK
..KnnnnmmnnnnnnnnKKKK
...KnnnnnnnnnnnnnKsffK
...KnnnnnnnnnnnnnKstxK
....KnnnnnnnnnnnnKssK
....KnnnnnnnnnnnnKxxK
.....KnnnnnnnnnnKtxK
......KnnnnnnnnKtxK
.......KKnnKnnKxxK
.........KKKKKKKK`:`
.KmhhlllhhhllllllhmK
.KmhhlllllllllhhhhmK
KmmhhhhllllllhhhhhhmK
KmmhhhhhhhhhhhhhhhhmK
KmmhhhhhhhhhhhhhhhmnK
KmmmhhhhhhhhhhhhhmmnK
.KmmmhhhhhhhhhhmmKKKK
.KmmmmhhhhhhhhmmmKsffK
..KmmmmhhhhhhmmmnKstxK
..KmmmmmmmmmmmmmnKssK
...KnnmmmmmmmmmnnKxxK
....KnnmmmmmmnnnntxK
.....KnnnnnnnnnntxK
......KKnnnnnnnKKK
........KKKKKKKK`)
 if(k===1){
   d.blit(heads[k].crop(32,17,8,20),32,17)
   d.line('2a2031',40,28,40,32,39,34)
   d.blit(heads[k].crop(38,18,7,5),38,18)
   d.p(58,31,'ffbf4c')
 }
 if(k===2)d.bars('564954',55,27,60,59,28,60,60,29,60)
 return d
}
const rear=[0,1,2].map(rearHead)
module.exports=function guestWalk(kind,back,n){
 const d=px(96,72),idle=n<0,step=idle?4:n
 const side=back?1:-1
 const sway=idle||kind===2?0:side*[0,0,1,1,1,1,1,0,0,0,-1,-1,-1,-1,-1,0][step]
 const x=48,width=[8,7,8][kind],y=36
 legs(d,kind,back,n,0,sway)
 sleeve(d,kind,x-side*width,y-1,step,true,idle,back)
 // Keep the shoulders and neckline fixed. Only the loose hem follows
 // the hip, and its delayed edge stays connected to the lower garment.
 const fabric=clothes[kind][Number(back)]
 if(!sway)d.blit(fabric,0,-3)
 else for(let row=30;row<59;row++){
   const drift=row>=46?sway:0
   for(let col=31;col<66;col++){
     const c=fabric.get(col,row)
     if(c)d.p(col+drift,row-3,c)
   }
 }
 sleeve(d,kind,x+side*width,y+1,(step+8)%16,false,idle,back)
 const head=back?rear[kind]:heads[kind]
 // Lag the free end of the ponytail behind the step, keeping its tie fixed.
 if(kind===1&&!idle){
   const trail=[0,0,0,1,1,1,0,0,0,0,0,-1,-1,-1,0,0][step]
   for(let row=0;row<36;row++){
     const dx=row<28?0:trail
     for(let col=30;col<64;col++){
       const c=head.get(col,row)
       if(c)d.p(col+(col<41?dx:0),row-3,c)
     }
   }
 }else d.blit(head,0,-3)
 return d
}

// Stand beside the seat, catch its edge and pull. The pose is authored
// relative to the standing cell. Chair travel uses the same integer samples.
// Positive moves toward the table. The wrist is locked to the guest-side
// rim during travel. Ground (0,0) remains the chair cell centre.
const drawIn=[-3,-3,-3,-3,-3,-2,-1,0,2,4,5,6,6,6,6]
const stance={x:9,frontY:2,backY:0}
module.exports.drawIn=drawIn
module.exports.stance=stance
module.exports.pull=function pull(k,back,n){
 const d=px(96,72),body=px(96,72)
 const step=[0,0,1,1,2,2,2,2,2,2,1,1,1,0,0][n]
 const crouch=[0,1,2,3,3,3,3,3,3,3,3,3,2,1,0][n]
 const sign=back?1:-1
 const q=drawIn[n],reach=[0,.25,.55,.85,1,1,1,1,1,1,1,1,.75,.35,0][n]
 const tilt=sign*[0,0,-1,-1,-1,-1,-1,-1,0,0,0,0,0,0,0][n]
 const x=48+tilt,y=35+crouch
 const lx=48+sign*(q+6-stance.x)
 const ly=48+Math.floor(-sign*q/2)-(back?stance.backY:stance.frontY)+1
 const hx=Math.round(48-sign*8+(lx-48+sign*8)*reach)
 const hy=Math.round(46+(ly-46)*reach)
 legs(d,k,back,-1,0,0,step)
 if(back)body.blit(d,0,0)
 else body.blit(d,1,0,true)
 if(!back)diner.arm(body,k,41,y,40,y+5,40,y+10,true)
 if(!back)body.blit(clothes[k][0],1+tilt,crouch-3,true)
 // The gripping arm stays behind the tabletop, including the bell.
 diner.arm(body,k,x-sign*7,y,Math.round((2*(x-sign*8)+hx)/3),Math.round((y+hy)/2)+1,hx,hy)
 if(back){
   body.blit(clothes[k][1],tilt,crouch-3)
   diner.arm(body,k,55,y,56,y+5,56,y+10)
 }
 if(back)body.blit(rear[k],tilt,crouch-3)
 else body.blit(heads[k],1+tilt,crouch-3,true)
 return {body}
}

const drop=[-3,-3,-2,-1,0,0,0]
module.exports.sit=function sit(k,n){
 if(n===6)return diner(k,-1)
 const body=px(96,72),front=px(96,72),dy=drop[n]
 if(n<4){
   const lower=px(96,72)
   legs(lower,k,false,-1,0,0,n)
   body.blit(lower,1-[0,1,2,3][n],0,true)
   body.blit(clothes[k][0],1,dy,true)
   body.blit(heads[k],1,dy,true)
 }else body.blit(diner(k,-1).body,0,0)
 const far=[[40,40,40,45],[40,40,39,44],[39,40,37,43],[40,40,38,42],
   [42,41,40,43],[44,42,42,44]][n]
 const near=[[56,42,56,47],[56,42,55,47],[56,42,54,46],[55,43,52,45],
   [55,43,51,44],[55,44,50,45]][n]
 diner.arm(n<3?body:front,k,[40,40,40,41,43,44][n],39+dy,...far,n<3)
 diner.arm(front,k,n<2?56:54,39+dy,...near)
 return {body,front}
}

module.exports.sitBack=function sitBack(k,n,pose={}){
 if(!n)return module.exports(k,true,-1)
 const d=px(96,72),dy=drop[n]
 const far=[[40,40,40,44],[40,40,41,44],[41,40,43,43],[42,39,45,42],
   [43,39,47,40],[44,39,48,39],[44,39,48,39]][n]
 const near=[[56,41,56,46],[56,41,57,46],[56,42,58,45],[57,43,59,44],
   [56,43,57,43],[55,44,56,43],[55,44,56,43]][n]
 if(n<4){
   const lower=px(96,72)
   legs(lower,k,true,-1,0,0,n)
   d.blit(lower,[0,1,1,2][n],0)
 }else{
   const [b,c,l,s]=leather[k]
   d.pic(53,53,shoes.back,{o:ink,b,c,l,s})
   d.rr(51,46,57,54,ink,2)
   d.rr(52,47,56,53,k===1?'ffac7c':trousers[k][1],1)
   d.rr(42,43,56,49,ink,2)
   d.rr(43,44,55,48,k===1?'ba4534':trousers[k][1],2)
 }
 diner.arm(d,k,40,38+dy,...(pose.far||far),true)
 // The back seam runs straight down to the hips. No horizontal scaling.
 d.blit(clothes[k][1],0,dy)
 if(pose.prop)pose.prop(d)
 diner.arm(d,k,55,38+dy,...(pose.near||near))
 if(pose.detail)pose.detail(d)
 d.blit(rear[k],(pose.lean||0),dy+(pose.nod||0))
 return d
}
