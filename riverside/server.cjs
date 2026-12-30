'use strict'
const pixels=require('../art/pixels.cjs')
// Kumi. One pose per cell. The dish is a separate node, using the sole as origin.
const color={o:'301f30',z:'2b263b',h:'293149',j:'414c63',J:'62708a',k:'241d30',
 r:'a92a2b',R:'e44126',a:'ff7840',b:'ffb05a',s:'da754a',m:'ffa96d',f:'ffd593',l:'ffe6b3',
 t:'195052',g:'197268',v:'289682',u:'5bb996',A:'f29842',W:'fff3d4',w:'f6d797',c:'c58862'}
const sideHead=[
 '.........ooooooo......',
 '.......oohhhjjjhoo....',
 '.....ookhhjJJjjjhho...',
 '....ohhhjJJjjjhhhhho..',
 '...ohhjjjhhhhhrrrRRRo.',
 '..ohhjjhrrRRRaaaabbao.',
 '..ohhrrRaabbaaRRRRRRo.',
 '.ohrRaabaRRRrrrzzhhho.',
 '.oRaRRRrrzjhhhhhjjhhho',
 '.oRrrzhjjhhhzzhjjzhhzo',
 '.orrhhjhhzzmmzjhmszzo.',
 '.ozhhhhhzmfffszmffmmo.',
 '.ozhhhhzmfoooffffoofo.',
 '.okhomszmfffffffffffo.',
 '.ozhommzmffoWffffoWfo.',
 '..okosmsmffooffffoofo.',
 '..okkosmmffjjffffjhfo.',
 '...okkoWmmssfffmffsso.',
 '....okkosmmffmfffffo..',
 '......ooksmfffrrffo...',
 '.........oosmmffso....',
 '...........oooooo.....']
const frontHead=[
 '.......ooooooo.......',
 '.....oojhjjjhhoo.....',
 '....ohhjJJjjjjhho....',
 '...ohjJJjjjhhhhhoo...',
 '..ohjjhhrrRRRrrhho...',
 '..ohrrRaabbbbaaRRro..',
 '.orRaaaRRRRRRRRaaRro.',
 '.oRRRrrrzzhhjhhrrRRo.',
 '.orrohhjjhhhhhhjjhro.',
 '.ozhhjjhzzmzhhhhzhho.',
 '.ozhhhzmmffmzhzzfzhzo',
 '.ozhhzmfffffmzfffmzzo',
 '.ozhzffooofffoooffzho',
 '.omozmfffffffffffmomo',
 '.osmzmfoWfffffoWfmzso',
 '.osmmffoofffffooffmmo',
 '.oWssffjjfffffjjffso.',
 '..okomssfffmfffssmok.',
 '...oksmfffffffffmsko.',
 '.....osmffrrrffmso...',
 '.......osmmffmso.....',
 '.........ooooo.......']
const rearHead=[
 '.......ooooooo.......',
 '.....oohjJjjhhoo.....',
 '....ohjjJJjjhhjho....',
 '...ohjJJjjhjjjjhho...',
 '..ohjJJjjjjjhhhhhoo..',
 '.ohjjjjjhhhhhhhhhho..',
 '.ohhhhhhhhhrrrRaRRo..',
 'ohhhhrrRRRaabbbaaRRo.',
 'orRRaaabbaRRRRRrrrro.',
 'oRaRRRRrrrrzhhhjjhho.',
 'orrrzhhhjjhhhhjjhhho.',
 'ohhjjjjjhhhhjhhhhhho.',
 'ohjjjjhhhhhzhzzhhhho.',
 'ohjjhhhhhzhhzzhhzomo.',
 '.ohhhhhhzzhzhhhhzomo.',
 '.ohhhzzzhhzkhhhzkWo..',
 '.ozhhhzhhzzzzhzkko...',
 '..ozhzhzhzzkzkzko....',
 '...okzzkzkkkzkko.....',
 '.....okkkoookko......',
 '........ommso........']
function head(d,x,y,pose,phase){
 const back=pose==='back',front=pose==='front'
 const knot=front?(phase===2||phase===3?-3:-8):back?-5:-10
 const ribbon=['ooo......','oRaoo....','oraaRooo.','.orRRaaRo','..ooRboro','..oRaro..','.oRRroo..','oRrooRo..','ooo.oao..','.....o...']
 if(!back)d.pic(x+knot-6,y+4,ribbon.join('/'),color)
 d.pic(x-10,y,(back?rearHead:front?frontHead:sideHead).join('/'),color)
 if(back)d.pic(x+knot-5,y+6,ribbon.join('/'),color)
}
function tube(d,x,y,X,Y,r,c){
 const len=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
 for(let t=0;t<=len;t++)d.el(Math.round(x+(X-x)*t/len),Math.round(y+(Y-y)*t/len),r,r,c)
}
function limb(d,x,y,u,v,X,Y,far){
 const a=Math.round((x+2*u)/3),b=Math.round((y+2*v)/3)
 tube(d,x,y,a,b,3,'k0')
 tube(d,a,b,u,v,2,'k0')
 tube(d,u,v,X,Y,2,'k0')
 tube(d,a,b,u,v,1,'s3')
 tube(d,u,v,X,Y,1,far?'s3':'s4')
 d.line('s5',u,v-1,X,Y-1)
 tube(d,x,y,a,b,2,far?'c3':'b6')
 tube(d,x-1,y,a-1,b,1,far?'b6':'b7')
 d.rr(X-2,Y-2,X+2,Y+2,'s0',2)
 d.rr(X-1,Y-1,X+1,Y+1,far?'s4':'s5')
 d.p(X,Y-1,'s6')
}
function legs(d,step,back,bob,pivotStep=0){
 for(const sign of [-1,1]){
   const k=step<0?-1:(step+(sign===1?0:4))%8
   const reach=k<0?0:[4,2,0,-2,-4,-3,0,3][k]
   const air=k<0?0:[0,0,0,0,0,2,3,2][k]
   const hip=48+sign*(back?3:-3)
   const x=hip+reach,y=61+(pivotStep>=4?0:sign)+Math.round(reach*(back?-.5:.5))-air-(pivotStep===3&&sign===1?1:0)
   const knee=Math.round((hip+x)/2)+air
   for(const [r,c] of [[3,'k0'],[2,sign===1?'t0':'d0']]){
     tube(d,hip,48+bob,knee,52+bob,r,c)
     tube(d,knee,52+bob,x,y-4,r,c)
   }
   d.line('t1',hip-1,49+bob,knee-1,52+bob,x-1,y-5)
   d.box(x-2,y-5,x+1,y-3,'b5')
   d.box(x-2,y-5,x-1,y-4,'b7')
   d.pic(x-3,y-4,pivotStep>=4?'.ooooo../ohhjhho./ohjJJho./ohhhzzo./.ooooo..':back?'.oooooo./ohhjjhho/ohhhhzzo/okkkkko./.ooooo..':'..ooo.../.ohhhoo./ohjJJjho/ohhhhzzo/.oooooo.',color)
 }
}
function coat(d,x,y,back,front,lean,bend){
 const {poly,rr,box,line,p,bars}=d
 const h=48+Math.round(lean/3), v=50+Math.round(bend/2)
 poly('k0',x-6,y-4,x+5,y-4,x+8,y,x+6,y+5,h+10,v-1,h+8,v+1,h-8,v+1,h-10,v-1,x-7,y+5,x-8,y)
 poly('b5',x-5,y-3,x+4,y-3,x+7,y,x+4,y+6,x-6,y+5,x-7,y)
 poly('b7',x-4,y-3,x+4,y-3,x+5,y+2,x-4,y+4,x-6,y)
 if(!back){
   const shift=front?0:2
   poly('s2',x-4+shift,y-4,x+3+shift,y-4,x+shift,y+1)
   line('t1',x-5+shift,y-3,x-3+shift,y+4,x+3+shift,y+4,x+5+shift,y-3)
   line('t4',x-4+shift,y-3,x-2+shift,y+4)
 }else{
   line('t2',x-5,y-3,x+3,y+6);line('t2',x+5,y-3,x-4,y+6)
 }
 poly('t1',x-5,y+4,x+5,y+3,h+9,v-1,h+7,v,h-7,v,h-9,v-1)
 poly('t2',x-4,y+4,x+4,y+4,h+7,v-2,h-7,v-1)
 poly('t3',x-3,y+4,x+2,y+4,h+4,v-2,h-6,v-2)
 line('t5',x-4,y+4,x+3,y+4)
 bars('t4',h-7,v-1,h+5)
 if(!back){rr(h,v-6,h+6,v-2,'t1');box(h+1,v-5,h+5,v-3,'t3');box(h,v-6,h+6,v-6,'t5');p(h+4,v-5,'w7')}
 if(!front)d.pic(back?44:x-11,y+4,'oo...oo/oWoooWo/ocWWwco/.owwwo./.owowo./owo.owo/oo...oo',{...color})
}
// Bowl moves in an arc about the spine. Palms follow the base, with elbows
// opening out to either side as both arms come into view.
// Dish x, y, near elbow x, y, near palm x offset, far elbow x, y, far palm offset.
const halfPivot=[
 [18,-21, 4,-17,-4,12,-21,-1,-2],
 [17,-20, 2,-17,-4,12,-20, 0,-2],
 [14,-18, 0,-16,-4,12,-18, 2,-1],
 [10,-16,-4,-15,-5,12,-17, 4,-1],
 [ 6,-15,-7,-14,-5,11,-15, 5, 0],
 [ 2,-14,-9,-14,-5,10,-14, 5, 0]]
function pivot(n){
 const mirror=n>=6, i=mirror?11-n:n
 const [dx,dy,ex,ey,hx,fx,fy,px,py]=halfPivot[i]
 const d=pixels(96,72), front=i>=3
 legs(d,-1,false,0,i)
 const farArm=()=>limb(d,53,36,48+fx,62+fy,48+dx+px,62+dy+py,i<4)
 if(!front)farArm()
 coat(d,48,36,false,front,0,0)
 if(front)farArm()
 limb(d,front?43:44,36,48+ex,62+ey,48+dx+hx,62+dy,false)
 head(d,front?48:i===2?47:46,front?12:13,front?'front':'side',i===3?1:2)
 return {image:mirror?d.crop(1,0,96,72,true):d,grip:[mirror?-dx:dx,dy]}
}
// Separate motion studies for the low dining table and high kitchen pass.
// Shoulder translation, near elbow and palm, far elbow and palm (foot relative).
// The near palm stays at the same point on the underside until release.
const carryPose=[0,0, 4,-17,14,-21,12,-21,17,-23]
const restPose=[0,0,-7,-20,-6,-14, 8,-20, 8,-14]
const tableReach=[7,4,11,-13,20,-14,17,-16,23,-16]
const passReach=[3,0, 9,-22,18,-29,14,-25,21,-31]
const tableServe=[
 carryPose,
 carryPose,
 [1,0, 5,-17,15,-21,13,-21,16,-23],
 [2,1, 5,-17,15,-20,13,-20,17,-22],
 [3,1, 6,-16,16,-19,14,-19,19,-21],
 [5,2, 7,-15,17,-18,15,-19,20,-20],
 [6,3, 9,-14,19,-16,16,-18,22,-18],
 [7,4,10,-13,20,-15,17,-17,23,-17],
 tableReach,tableReach,
 [7,4,10,-13,18,-13,16,-16,21,-15],
 [6,3, 8,-13,15,-12,15,-16,18,-14],
 [5,2, 5,-14,10,-12,13,-17,15,-13],
 [3,1, 1,-16, 4,-12,11,-18,12,-13],
 [1,0,-4,-18,-2,-13, 9,-19, 9,-14],
 restPose]
const counterServe=[
 carryPose,
 carryPose,
 [0,0, 4,-18,14,-22,12,-22,17,-24],
 [1,0, 5,-19,15,-23,12,-23,18,-25],
 [1,0, 6,-20,16,-25,13,-24,19,-27],
 [2,0, 7,-21,17,-27,14,-25,20,-29],
 [3,0, 7,-22,17,-29,14,-25,20,-31],
 [3,0, 8,-22,18,-29,14,-25,21,-31],
 passReach,passReach,
 [3,0, 8,-21,16,-28,14,-24,19,-29],
 [3,0, 6,-20,13,-26,13,-23,16,-26],
 [2,0, 3,-19, 9,-23,12,-21,14,-22],
 [1,0,-1,-18, 3,-19,10,-20,11,-18],
 [0,0,-5,-19,-2,-16, 9,-20, 9,-15],
 restPose]
function placeDish(table,n){
 const [lean,bend,ex,ey,hx,hy,u,v,fx,fy]=(table?tableServe:counterServe)[n]
 const x=48+lean,y=36+bend
 const layer=()=>pixels(96,72)
 const image=layer(),far=layer(),torso=layer(),near=layer(),face=layer()
 legs(image,-1,false,bend)
 limb(far,x+5+(n===15?1:0),y,48+u,62+v,48+fx,62+fy,true)
 coat(torso,x,y,false,false,lean,bend)
 limb(near,x-(n>=14?5:4),y,48+ex,62+ey,48+hx,62+hy,false)
 head(face,x-(n===15?1:2),13+bend,'side',n)
 for(const part of [far,torso,near,face])image.blit(part,0,0)
 const result={image,grip:n<10?[hx+4,hy]:null}
 if(table&&n>=2&&n<=13){
   // Keep both hands above the sloping table rim without duplicating the apron
   // or the hidden section of the far arm in the foreground.
   const overlay=layer()
   for(let i=0;i<overlay.a.length;i++){
     if(!face.a[i])overlay.a[i]=near.a[i]||(!torso.a[i]&&far.a[i])
   }
   result.overlay=overlay
 }
 return result
}
module.exports=function server(clip,n){
 if(clip==='tableServe'||clip==='serve')return placeDish(true,n)
 if(clip==='counterServe')return placeDish(false,n)
 if(clip==='pivot')return pivot(n)
 const backCarry=clip==='backCarry',turn=clip==='turn'
 const d=pixels(96,72),back=clip==='back'||backCarry,carry=clip==='carry'||backCarry
 const step=turn?-1:n%8
 const bob=turn?0:[0,-1,-1,0][step%4]
 const sway=turn?0:[0,0,1,1,0,0,-1,-1][step]
 const swing=turn?0:[4,3,0,-3,-4,-3,0,3][step]
 const x=48+sway,y=36+bob
 const front=turn&&n>0&&n<5
 const grip=carry?[carryPose[4]+4+sway,carryPose[5]+bob]:null
 legs(d,step,back,bob)
 if(backCarry)limb(d,x-5,y,x+4,y+3,x+17,y+3,true)
 else if(carry)limb(d,x+5,y,x+12,y+5,x+17,y+3,true)
 else limb(d,x+(back?-6:6),y,x+(back?-8:8)+Math.round(swing/2),y+6,x+(back?-8:8)+swing,y+12,true)
 coat(d,x,y,back,front,0,0)
 if(backCarry)limb(d,x+5,y,x+9,y+9,x+15,y+5,false)
 else if(carry)limb(d,x-4,y,x+4,y+9,x+14,y+5,false)
 else {
   const edge=front?-1:back?1:-1
   limb(d,x+edge*5,y,x+edge*7-Math.round(swing/2),y+6,x+edge*(front?9:6)-swing,y+12-Math.round(Math.abs(swing)/2),false)
 }
 const facingOffset=backCarry?-1:back||front?0:carry?-2:-1
 head(d,x+facingOffset,13+bob,back?'back':front?'front':'side',n)
 return {image:turn&&n>=3?d.crop(1,0,96,72,true):d,grip}
}
