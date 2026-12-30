'use strict'
const pair=require('./interaction.cjs')
// The four headings are 4,12,20,28 on a 32-tick turn. Other ticks may
// only be sampled by a turn clip. Sole origin is (40,62) on every layer.
const px=require('../art/pixels.cjs')
const {movingHead,movingArm,waist,uniform}=require('./kitchen.cjs')
const layer=()=>px(80,72)
const round=Math.round
const blend=(x,y,k)=>round(x+(y-x)*k)
const cycle=[4,3,2,1,0,-1,-2,-3,-4,-4,-3,-2,0,2,3,4]
const lift=[0,0,0,0,0,0,0,0,0,1,2,3,3,2,1,1]
const stride=[4,4,3,2,0,-1,-3,-4,-4,-4,-3,-2,0,1,3,4]
const heads=[4,12,20,28]
const types=['free','bowl','tray']
const styles=['free','bowl','tray','meal']
const stateNames=['空手','双手端碗','空托盘','托盘加碗']
const names=['右后','右前','左前','左后']
const hold=(state)=>types[Math.min(2,state)]
const directions=['ne','se','sw','nw']
const cup='.ooooo./ohhffso/offfhso/osfffoo/.ossso./..ooo..'
const palm='..ooooo./.ohhhffo/ohfffsso/ofsssso./.ooooo..'
// The first eight frames slide the supporting boot exactly opposite
// world motion, one horizontal pixel per frame on the 2:1 floor.
function leg(d,a,near,step,lean,dip){
 const t=step<0?-1:(step+(near?0:8))%16
 const v=t<0?0:cycle[t],rise=t<0?0:lift[t]
 const s=near?1:-1,theta=a*Math.PI/16
 const depth=round(2*Math.sin(theta)),across=round(4*Math.cos(theta))
 const base=40+s*across
 const x=base+v+(t<0&&Math.abs(across)<2?s*(2-Math.abs(across)):0)
 const ground=62+s*depth+(t<0?0:Math.ceil((a<8?-v:v)/2))
 const y=ground-rise
 const knee=base+round(v*.5)+rise,ky=54-Math.floor(rise/2)
 const hip=base+round(lean*.24+v*.23),top=lean?49+round(dip*.58):46
 const shin=front=>{
   d.poly('2a2031',hip-4,top,hip+4,top,knee+4,ky,x+3,y-2,x-3,y-2,knee-4,ky)
   d.poly(front?'4c3f59':'383047',hip-3,top+1,hip+3,top+1,knee+3,ky,x+2,y-3,x-2,y-3,knee-3,ky)
   if(front){
     d.line('69546c',hip-2,Math.max(51,top+1),knee-2,ky,x-2,y-5)
     d.bars('69546c',knee-2,ky-1,knee)
   }
   d.bars('292336',x-2,y-5,x+2,x-3,y-4,x+3)
 }
 const shoe=front=>{
   const toe=a<2||a>14?0:a<5?1:2
   const left=x-3,right=x+3+toe
   d.rr(left,y-3,right,y,'2a2031',1)
   d.bars(front?'503244':'382734',left+1,y-2,right-1,left+1,y-1,right-1)
   d.bars(front?'896579':'69546c',x+toe-1,y-2,x+toe+1)
   if(t===9||t===10)d.bars('2a2031',right-3,y+1,right-1)
 }
 return {ground,shin,shoe}
}
function trousers(d,a,step,lean,dip){
 const legs=[false,true].map(near=>leg(d,a,near,step,lean,dip))
 // Keep the light on the near leg when the ankles overlap.
 legs.forEach((l,i)=>{l.shin(i);l.shoe(i)})
}
function stoveLegs(){
 const legs=layer()
 trousers(legs,12,-1,0,0)
 return legs.crop(1,0,80,72,true)
}
const chefFace=require('./chef_portrait.cjs')
function head(d,a,x,y){
 const cx=x+(a>1&&a<15?1:0)
 if(a>=3&&a<=5||a>=11&&a<=13)return movingHead(d,cx,y,a<8,true,false)
 const view=a<=2?'away':a>=15?'straight':a<=7?'back':a<=9?'profile':'front'
 d.blit(chefFace(view),cx-12,y-1,true)
}
function coat(d,a,x,y,phase,dip){
 const turn=round(4*Math.sin(a*Math.PI/16))
 uniform(d,x,y,50+round(dip*.58),a<8,turn,phase<0?0:round(cycle[phase]/3))
}
function rest(a,mode){
 if(mode==='free')return null
 const t=mode==='tray'
 const u=[0,4,8,13,17,18,18,18,17,15,13,10,8,6,4,2,0][a]
 const v=[-21,-22,-22,-23,-23,-23,-22,-21,-20,-19,-18,-17,-16,-16,-16,-16,-16][a]
 return [u-(t||a===0||a===16?0:Math.min(2,Math.floor(u/6))),v]
}
function pose(angle,mode,step=-1,opts={}){
 const flip=angle>16,a=flip?32-angle:angle
 const image=layer(),near=layer(),hands=layer()
 const rear=a<8,free=mode==='free',tray=mode==='tray'
 const lean=opts.lean||0,dip=opts.dip||0,release=opts.release||0
 const pt=opts.grip||rest(a,mode)
 // The feet, sleeves and apron describe weight transfer. Keep the skull
 // and collar on the same local pixel in every frame of a straight walk.
 const x=40+lean,y=8+dip
 const swing=step<0?0:stride[(step+15)%16]
 trousers(image,a,step,lean,dip)
 function loose(d,side){
   const z=rear?-side:side,front=z===-1
   const dx=swing*z
   const roll=round(dx/4)
   const reach=front?dx:round(dx*.5)
   const handY=y+39+(step<0?0:front?1:-1)-round(dx*dx/9)+(rear?-roll:roll)
   movingArm(d,x+side*8+roll,y+27,x+side*10+round(reach*.35),y+33-Math.abs(roll),x+side*10+reach,handY,side)
 }
 const nearSide=rear?1:-1
 if(free)loose(image,-nearSide)
 if(!free&&rear&&a<=5){
   const x0=x-9+Math.max(0,a-3)
   movingArm(image,x0,y+27,x0-2,y+34,x0+3,y+32,-1,cup)
   if(a<3)movingArm(image,x+9,y+27,x+11,y+34,x+6,y+32,1,cup)
 }
 if(lean){
   const jacket=layer()
   coat(jacket,a,x,y,step,dip)
   waist(jacket,x,50+round(dip*.58))
   image.blit(jacket,0,0)
 }else coat(image,a,x,y,step,dip)
 if(free)loose(image,nearSide)
 else{
   const [gx,gy]=[40+pt[0],62+pt[1]]
   const gap=tray?9:7,under=tray?3:0
   for(const side of [1,-1]){
     if(rear&&(side<0||a<3))continue
     const reach=rear?0:Math.max(0,Math.min(1,(pt[0]-9)/17))*(1-release)
     const start=x+side*8+(side<0?round(reach*5):0),sy=y+28
     let hx=gx+side*gap,hy=gy+under
     if(rear){
       hx=Math.max(x+10,gx-(tray?4:3))
       hy+=1
     }else if(side===1){
       hx-=round(Math.max(0,pt[0]-8)*.69)
       hy-=round(reach*5)
     }else{
       hx-=round(reach*(tray?2:1))
       hy-=round(reach*(tray?4:2))
     }
     const shoulder=rear?x+8-Math.max(0,a-4)*3:side===-1&&a<10?x-5:start
     const ex=rear?shoulder+2:blend(shoulder+side*3,hx,.28+reach*.21)
     hx=blend(hx,x+side*12,release)
     hy=blend(hy,y+39,release)
     const ey=blend(Math.max(sy+6,hy+(rear?3:-2)),y+33,release)
     const arm=rear?near:side>0&&a<12?image:near
     movingArm(arm,shoulder,sy,ex,ey,hx,hy,side,release>.55?undefined:tray?palm:cup)
     if(!rear&&release<.8 && (side<0||a>=12&&reach<.25)){
       const lower=reach>.5?hy-2:tray?gy+2:gy-2
       const cut=Math.max(lower,hy-2)
       hands.blit(arm.crop(hx-4,cut,9,Math.max(1,hy+4-cut)),hx-4,cut)
     }
   }
 }
 head(image,a,x,y)
 const mirror=d=>flip?d.crop(1,0,80,72,true):d
 return {image:mirror(image),near:mirror(near),hands:mirror(hands),behind:rear,
   point:pt?[flip?-pt[0]:pt[0],pt[1]]:null}
}
module.exports={stoveLegs,pose,heads,hold,styles,stateNames,directions,names,rest}

// The object is parked before the fingers release. Grasp uses the reverse
// exposures so the workstation still owns the same bowl on the contact frame.
function transfer(a,mode,n){
 const back=a===4||a===28
 const [gx,gy]=rest(a>16?32-a:a,mode)
 const t=[0,.04,.18,.43,.72,.93,1,1,1,1,1,1,1,1][n]
 const r=[0,0,0,0,0,0,0,0,.12,.30,.56,.79,.94,1][n]
 const k=t*(1-r)
 const grip=[blend(gx,back?21:14,t),blend(gy,back?-18:-11,t)]
 const q=pose(a,mode,-1,{grip,lean:round(3*k),dip:round(3*k),release:r})
 if(n===13){
    const idle=pose(a,'free')
    return {...idle,point:q.point}
 }
 return q
}
function registerChef(add){
 const clips=[],layers={}
 function put(key,q){
   if(layers[key])return key
   const {image,near,hands,behind,point}=q
   add(key,image,40,62,point)
   const arm=near.a.some(Boolean),palm=hands.a.some(Boolean)
   if(arm)add(key+'_arm',near,40,62)
   if(palm)add(key+'_hand',hands,40,62)
   layers[key]={behind,arm,palm}
   return key
 }
 for(let state=0;state<4;state++){
   const mode=hold(state)
   const root='chef4_'+mode+'_'
   const turn=a=>put(root+'t'+a,pose(a,mode))
   for(let from=0;from<4;from++){
     const a=heads[from]
     const clip=(kind,keys,fps,to=from)=>clips.push({state,kind,from,to,keys,fps})
     clip('idle',[turn(a)],1)
     clip('walk',Array.from({length:16},(_,n)=>put(root+directions[from]+'_'+n,pose(a,mode,n))),20)
     for(let to=0;to<4;to++)if(to!==from){
       const b=heads[to],arc=(b-a+32)%32
       const count=arc===24?-8:arc===16?b-a:8
       clip('turn',Array.from({length:Math.abs(count)+1},(_,i)=>turn((a+32+i*Math.sign(count))%32)),25,to)
     }
     if(state){
       const down=Array.from({length:14},(_,n)=>put(root+directions[from]+'_put'+n,transfer(a,mode,n)))
       clip('place',down,20);clip('pick',down.slice().reverse(),20)
     }
   }
 }
 // Each counter height uses the same shoulder and wrist poses as the
 // portable library, with only the endpoint set by the target shelf.
 for(let n=0;n<8;n++){
   const t=[0,.08,.27,.5,.73,.92,1,1][n]
   const action=(id,a,mode,u,v,release=0,lean=0,dip=0)=>put('chef4_'+id+'_'+n,pose(a,mode,-1,{grip:[u,v],lean,dip,release}))
   const r=[0,0,0,0,0,0,.04,.16][n]
   for(let k=0;k<3;k++){
     const [bx,by]=pair.bowl(k),[tx,ty]=pair.tray(k)
     const lean=round(10*t),back=round(10*(1-t))
     // Approach an occupied rack empty handed, then reverse to let go.
     if(n===0)put('chef4_reach'+k+'_0',pose(20,'free'))
     else action('reach'+k,20,'bowl',-bx,by,1-t,lean,round(4*t))
     action('lower'+k,20,'bowl',blend(6,-tx,t),blend(-16,ty,t),0,lean,round(4*t))
     action('raise'+k,20,'tray',blend(-tx,8,t),blend(ty,-16,t),0,back,round((1-t)*4))
     action('stack'+k,20,'bowl',blend(-bx,6,t),blend(by,-16,t),0,back,round(4*(1-t)))
     action('replace'+k,20,'bowl',blend(6,-bx,t),blend(-16,by,t),0,lean,round(4*t))
   }
   const f=[0,.14,.38,.64,.87,1,1,1][n]
   action('pass',20,'tray',blend(8,-pair.chef[0],f),blend(-16,pair.chef[1],f),r,round(10*f*(1-r)),round(4*f*(1-r)))
   // Keep the bowl settled as the cook looks away from the wok.
   const heading=[19,18,17,16,15,14,13,12][n]
   action('out',heading,'bowl',(heading>16?-1:1)*blend(2,6,t),blend(-15,-16,t))
   // Pivot to the sink on the way out and face the water on arrival.
   const b=[20,20,21,22,24,25,27,28][n]
   action('swing',b,'bowl',[6,4,1,5,9,13,15,15][n],[-16,-17,-18,-19,-20,-22,-23,-23][n])
   action('dip',32-[4,5,6,7,8,10,11,12][n],'bowl',-pair.sinkPath[n][0],pair.sinkPath[n][1],0,round(t*10),round(t*4))

 }
 for(const [i,r] of [.35,.56,.76,.92,1].entries()){
   const q=pose(20,'tray',-1,{grip:[-pair.chef[0],pair.chef[1]],release:r,lean:round(10*(1-r)),dip:round(4*(1-r))})
   put('chef4_pass_'+(8+i),q)
 }
 return {directions,names,states:stateNames,clips,layers}
}
module.exports.registerChef=registerChef
