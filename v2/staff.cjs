'use strict'
// The service animations are exposure sheets. Each row is one complete pose.
// Local coordinates are relative to the planted foot (94,110). The game sees
// one finished sprite for each pose — no arm or tray moves at playback time.
const pixels = require('../art/pixels.cjs')
const details = require('../art/details.cjs')
const {bowl} = require('../art/motion.cjs')
const {stride} = require('./stride.cjs')
const {waitressHead,front,retreatHead} = require('./heads.cjs')

// Knee drop, torso lean, head nod, near elbow x/y, palm x/y, dish x/y.
// In the last six poses the food is on the table. The server steps back free.
const serve = [
 [0,0,0, 0,-20,10,-23,20,-29],
 [0,1,0, 1,-20,11,-23,21,-29],
 [0,2,0, 2,-21,12,-24,22,-30],
 [1,3,0, 3,-21,13,-24,23,-30],
 [1,4,1, 4,-21,14,-23,24,-29],
 [1,5,1, 5,-20,15,-21,25,-27],
 [2,6,1, 6,-19,16,-19,26,-25],
 [2,7,2, 7,-18,17,-17,27,-23],
 [3,7,2, 8,-17,17,-16,27,-22],
 [3,7,2, 8,-16,17,-15,27,-21],
 [3,7,2, 8,-16,17,-15],
 [3,6,2, 7,-16,15,-14],
 [2,5,1, 5,-17,12,-14],
 [1,3,1, 1,-18,8,-14],
 [0,1,0,-3,-19,2,-13],
 [0,0,0,-6,-20,-5,-13]
]
// Start with the empty tray after returning to the pass. The dirty and
// clean work stations are separate. Reverse this clip to lift a new order.
const dock=[
 [0,0,0,0,-20,10,-23,20,-29],
 [0,0,0,0,-20,10,-24,20,-30],
 [0,1,0,1,-21,11,-25,21,-31],
 [0,1,0,1,-22,11,-27,21,-33],
 [0,2,0,2,-22,12,-27,22,-33],
 [0,2,1,2,-22,12,-26,22,-32],
 [0,2,1,2,-22,12,-26],
 [0,2,1,1,-21,10,-25],
 [0,1,0,-1,-20,7,-22],
 [0,1,0,-3,-19,4,-17],
 [0,0,0,-5,-20,-1,-14],
 [0,0,0,-6,-20,-5,-13]
]
const angles=[0,1,2,3,4,5,6,7,8,9,10,11]
const exposures={serve,dock,turn:angles,collect:[...serve].reverse(),lift:[...dock].reverse()}

function tray(d,x,y,empty=false){
 d.rr(x-12,y+2,x+12,y+7,'k0',2)
 d.rr(x-11,y+3,x+11,y+6,'w1')
 d.box(x-10,y+3,x+10,y+4,'w3')
 d.box(x-11,y+5,x+11,y+5,'w6')
 d.box(x-7,y+5,x-2,y+5,'w7')
 d.blit(bowl(empty),x-11,y-11)
}
function meal(empty=false){
 const d=pixels(25,20);tray(d,12,11,empty);return d
}
// Small opaque pixel clusters have a fixed gauge. Separate cuffs, elbow,
// curled fingers and sleeve cap give the foreshortened arm its volume.
function limb(d,sx,sy,ex,ey,hx,hy,far){
 const {el,rr,box,p,line}=d
 function stroke(ax,ay,bx,by,r,c) {
   const n=Math.max(Math.abs(bx-ax),Math.abs(by-ay),1)
   for(let i=0;i<=n;i++)el(Math.round(ax+i*(bx-ax)/n),Math.round(ay+i*(by-ay)/n),r,r,c)
 }
 const mx=Math.round((sx+2*ex)/3),my=Math.round((sy+2*ey)/3)
 stroke(sx,sy,mx,my,4,'k0');stroke(mx,my,ex,ey,3,'k0')
 stroke(ex,ey,hx,hy,3,'k0')
 stroke(mx,my,ex,ey,2,'s3');stroke(ex,ey,hx,hy,2,far?'s3':'s4')
 line(far?'s4':'s5',ex,ey-1,hx,hy-1)
 stroke(sx,sy,mx,my,3,far?'b4':'b5')
 stroke(sx-1,sy-1,mx-1,my-1,2,far?'b6':'b7')
 p(sx-2,sy-2,far?'b7':'b8')
 rr(hx-2,hy-2,hx+3,hy+2,'s2',2)
 rr(hx-2,hy-2,hx+2,hy+1,far?'s4':'s5')
 p(hx+1,hy-2,'s6');p(hx+2,hy+1,'s3')
}
function apronBack(d,phase){
 const {rr,box,line}=d
 const turn=phase===2?-4:phase===3?-1:0
 rr(82,77,106,98,'k0',4);rr(83,78,105,96,'g2',3)
 rr(85,89,103,94,'g3',2)
 box(85,78,102+turn,87,'b7')
 const knot=94+turn
 line('g2',86,77,knot+5,89);line('g2',87,77,knot+6,89)
 line('g2',knot+7,77,knot-6,89);line('g2',knot+8,77,knot-5,89)
 box(84,87,104,89,'b5');box(85,87,103,88,'b7')
 d.pic(knot-5,86,'ooo.....ooo/oWWoo.ooWWo/oWSWWWWWSWo/.oooWSWooo./..oWS.SWo../.oWS...SWo./.oo.....oo.',{o:'t0',S:'b5',W:'b7'})
}
function frontPose(d,n,bob,blink){
 const {rr,box,line,p}=d
 const turn=n<6?1:-1
 const sw=[-2,-1,0,1,1,0,-1,-1,0,1,1,2][n]
 d.shift(0,bob,()=>{
   limb(d,85,83,82,90,82+sw,97,true)
   limb(d,103,83,106,90,106+sw,97,false)
   rr(83,78,105,98,'t0',4);rr(84,79,104,96,'g2',3);rr(86,78,101,94,'g3',3)
   box(88,79,100,83,'b7');box(90,80,98,81,'s3')
   line('g5',86,88,102,88);rr(90,90,98,94,'g2')
   box(91,90,97,92,'g3');box(90,90,98,90,'g5');p(95,91,'b7')
   front(d,n<5?1:n>6?-1:0,blink)
 })
}
function waiter(opts){
 const {clip,frame=0,step=-1,dir=1,blink=false,empty=false}=opts
 let d=pixels(176,128)
 const turn=clip==='turn',back=clip==='return'
 const rotation=back?(opts.rotation??4):0
 const heading=turn?'front':back?'up':clip==='carry'?'down':'side'
 const intermediate=turn&&frame>=3&&frame<=8
 let pose=turn?serve[15]:exposures[clip]?.[frame]||((back||clip==='carry')?serve[0]:serve[15])
 const [bend,lean,nod,elx,ely,hx,hy,tx,ty]=pose
 const {bob,sway}=stride(d,heading,step,bend)
 // The tray stays on the outside when heading back. Feet point to the pass.
 if(back) d.a.set(d.crop(13,0,176,128,true).a)
 const travel=step>=0
 const swing=step<0?0:Math.round(Math.cos(step*Math.PI/8)*6)
 const hold=tx!==undefined
 let mirror=dir<0
 let result=null
 if(intermediate){
   frontPose(d,frame,bob,blink)
 } else {
   if(turn&&frame>=9)mirror=!mirror
   const bounce=travel?Math.round(bob/2):0
   const movingX=travel?sway:0
   const shoulderX=94+lean+movingX
   const shoulderY=83+bob
   const trayX=94+tx+movingX,trayY=110+ty+bounce
   const release=clip==='collect'?15-frame:clip==='lift'?11-frame:frame
   const showPalm=!hold&&(clip==='serve'||clip==='collect')&&release<13
   const farX=shoulderX+7
   if(rotation>=2){
     const side=rotation===2?-6:rotation===3?-9:-11
     limb(d,shoulderX+side+2,shoulderY,shoulderX+side,89+bob,shoulderX+side,95+bob,true)
   }else if(hold||showPalm){
     let px=hold?trayX-1:94+18-(release-10)*3,py=hold?trayY+5:94
     limb(d,farX,shoulderY,farX+6,shoulderY+5,px,py,true)
   }else{
     limb(d,farX,shoulderY,farX+4+Math.round(swing/2),90+bob,farX+4+swing,96+bob-Math.round(Math.abs(swing)*.4),true)
   }
   const torso=pixels(176,128)
   if(rotation>=2)apronBack(torso,rotation);else details(torso).apron()
   // Shift the shoulders over the hips while keeping the apron hem planted.
   for(let y=75;y<=100;y++){
     const offset=movingX+Math.round(lean*Math.max(0,Math.min(1,(97-y)/16)))
     for(let x=76;x<109;x++)if(torso.get(x,y))d.p(x+offset,y+bob,torso.get(x,y))
   }
   if(hold){
     tray(d,trayX,trayY,empty)
     result={x:(trayX-94)*(mirror?-1:1),y:trayY-110}
   }
   if(rotation){
     const [sx,ex,hx]=[null,[-3,2,10],[0,5,11],[4,8,12],[7,10,13]][rotation]
     limb(d,shoulderX+sx,shoulderY,shoulderX+ex,90+bob,shoulderX+hx,trayY+6,false)
   }else if(clip==='walk'||turn){
     limb(d,shoulderX-6,shoulderY,87-Math.round(swing*.5),90+bob,89-swing,97+bob-Math.round(Math.abs(swing)/2),false)
   }else{
     limb(d,shoulderX-5,shoulderY,94+elx+movingX,110+ely+bounce,94+hx+movingX,110+hy+bounce,false)
   }
   const faceShift=turn?(frame>=9?11-frame:frame):0
   d.shift(movingX+lean+Math.round(lean*.35)-faceShift,bob+nod,()=>{
      if(rotation>0&&rotation<4)retreatHead(d,blink,rotation)
      else waitressHead(d,blink,back)
   })
 }
 return {image:d.crop(42,42,105,80,mirror),dish:result}
}
module.exports={waiter,meal,tray,exposures}
