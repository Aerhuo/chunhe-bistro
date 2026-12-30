'use strict'
const px = require('../art/pixels.cjs')
const {head,paint,ink,leg,arm,backSleeve,costume,make,stand} = require('./waitress_base.cjs')
const {blouse,balance} = require('./waitress_cloth.cjs')
const {board,putTray,trayFoot} = require('./waitress_art.cjs')
const layer=()=>px(96,72)

// Local feet (48,62). Play backwards to take the entire loaded tray.
// Clear the pass by one pixel and draw the rim in towards the apron.
const joint=require('./arm.cjs')
const pair=require('./interaction.cjs')
const socket=([x,y])=>[48+x,62+y]
const highPoint=socket(pair.counter),lowPoint=socket(pair.table)
const counter=[
 [66,40],[66,40],[67,39],[68,38],[69,37],[70,36],[72,34],
 [73,32],[74,31],[74,30],[74,30],highPoint,highPoint,highPoint
]
const table=[
 [66,40],[66,40],[67,39],[68,39],[69,39],[71,40],[72,42],
 [73,45],[74,48],[74,50],[74,52],lowPoint,lowPoint,lowPoint
]
// Head lead, shoulder follow-through and elbow. The shoulder stays down while
// the fingers slide free. The head follows the return of the arm a beat later.
const bow=[
 [0,0,45,43],[0,0,45,43],[1,0,46,43],[2,0,47,43],
 [3,1,48,43],[4,1,49,44],[5,1,50,45],[6,2,51,46],
 [7,2,52,47],[8,3,53,48],[8,3,54,48],[8,3,55,49],
 [8,3,55,49],[8,3,55,49],[8,3,55,49],[8,3,54,49],
 [8,3,53,49],[7,3,52,49],[6,2,50,48],[5,2,48,47],
 [4,1,46,46],[3,1,45,45],[2,0,44,44],[1,0,44,44],
 [0,0,44,44],[0,0,44,44]
]
const pass=[
 [0,0,45,43],[0,0,45,43],[0,0,46,43],[1,0,46,43],
 [1,0,47,43],[2,0,48,42],[2,0,49,42],[3,0,50,41],
 [3,0,51,40],[4,0,52,39],[4,0,52,39],[4,0,52,39],
 [4,0,52,39],[4,0,52,39],[4,0,52,39],[4,0,52,39],
 [4,0,51,40],[3,0,50,41],[3,0,49,42],[2,0,48,43],
 [1,0,47,44],[1,0,46,44],[0,0,45,44],[0,0,44,44],
 [0,0,44,44],[0,0,44,44]
]
// The palm rests against the lower rim. Roll the fingertips down before
// drawing the cuff back, leaving the tray motion to the dish layer.
const hands=[
 `kykk
WwWk
Wiwk..xxxxx
Wiwkxxsfffstx
wywxtssssstx
yyxtttxxxx
kkkxxx`,
 `kykk
WwWk
Wiwk..xxxx
Wiwkxxsffstx
wywxtsssstx
yyxtttxxx
kkkxxx`,
 `kykk
WwWk
Wiwk
Wiwkxxxxxx
wywxssffstx
yyxtsssstx
kkkxxxxxx`,
 `.kykk
.WWwk
kyiwk
kWwxxxxxx
.yxtssffsx
..xtttssx
...xxxxx`,
 `.kykk
.WWwk
kyiwkxssx
kWwxssffsx
.yxstsssx
..kxxxxx`,
 `.kyyyyk
.kWWWWk
kywwwyk
.xtsssx
..xsffx
...xtsx
....xx`,
 `kuyyyyk
kWWWWyk
kWwwwyk
.xtssk
.xsffx
.xtfsx
..kxx`,
 `.kyyyk
.kWWWyk
kywwwyx
.xtssffx
..xtsssx
...xttx
....xx`
]
const retreat=[
 [[59,54,1],[58,54,2],[57,53,2],[55,52,3],[53,51,3],[52,50,4],
  [50,49,4],[50,48,7],[47,48,5],[45,48,6]],
 [[59,38,1],[58,38,2],[57,38,2],[56,39,3],[56,40,3],[54,41,4],
  [52,43,4],[50,46,7],[47,48,5],[45,48,6]]
]
function handle(n,high,point){
 if(n>=14)return retreat[+high][n-14].slice()
 const tilt=high?-Math.max(0,Math.min(3,n-5)):Math.max(0,Math.min(3,n-7))
 return [point[0]-15,point[1]+4-tilt,n<7?0:1]
}
const coat=layer(),legs=layer()
paint(coat,41,27,blouse)
leg(legs,-1,false)
leg(legs,-1,true)
const sash=costume(10)
const tray=board()
function upper(d,x,y,ex,ey){
 // Hand inked cross sections of the cap, pleat, and hanging cuff.
 const rows=['...kk','..kOOkk','.kOooork','kooooork','koooorrk',
  'krooorrk','krroorrk','krroorrvk','krroorrvk','krroorrvk','krrrovvvk']
 for(let j=y-4;j<=ey+3;j++){
   const i=j-y+4,t=Math.max(0,Math.min(1,(j-y+1)/(ey-y+1)))
   const left=Math.round(x+(ex-x)*t)-4
   const end=ey+3-j
   const row=end===0?'.kkkkkk':end===1?'kuuuuuvk':end===2?'kurrvvvuk':rows[Math.min(i,10)]
   paint(d,left,j,row)
 }
}
function forearm(d,ex,ey,wx,wy,kind){
 if(kind<5){
   // Rotate a band of sleeve material into the crook of the elbow. Its
   // underside has an extra row at the elbow, not at the fingers.
   for(let i=ex-1;i<=wx;i++){
     const t=Math.max(0,(i-ex)/Math.max(1,wx-ex))
     const cy=Math.round(ey+(wy-ey)*t)
     const colors=i<ex+2?'rooorvuK':i<ex+4?'rooorvuk':'kroorvuk'
     for(let j=0;j<colors.length;j++)d.p(i,cy+j-4,ink[colors[j]])
   }
 }
 paint(d,wx-(kind>=5?3:0),wy-3,hands[kind])
}
function serviceHead(image,n,high,dx,dy){
 const sweep=[0,0,9,8,8,9,9,0,0,2,2,2,2,2,2,2,2,2,3,4,5,6,7,8,9,0][n]
 const face=head(0,sweep)
 if(!high&&n>=5&&n<=20){
   // Lead the bow with the gaze, keeping the eyes in the same face space.
   paint(face,20,11,'fff...fff\njee...jee\n.je....je\npCt...pCt')
 }
 image.blit(face,29+dx,12+dy)
}
function serve(n,high){
 const [dx,dy,elbowX,baseY]=(high?pass:bow)[n]
 const elbowY=baseY
 const point=(high?counter:table)[n]
 const wrist=n<24?handle(n,high,point):null
 const image=layer(),near=layer(),temp=layer()
 const grip=point?[point[0]-48,point[1]-62]:null
 const reach=high?Math.max(0,Math.min(2,n-3,21-n)):0
 const sx=45+Math.round(dx*.71)+reach
 const sy=36+Math.round(dy*.65)
 // Keep the shoes planted while the knees flex under the apron.
 const sink=high?dy:Math.min(dy,2)
  if(!sink)image.blit(legs,27,9)
 else for(let y=46;y<=62;y++){
   const bend=Math.round(sink*Math.max(0,56-y)/10)
   for(let x=36;x<=60;x++){
     const c=legs.get(x-27,y-9)
     if(c)image.p(x+bend,y,c)
   }
 }
 if(n<2){
   balance(temp,10)
 }else if(n>=23){
   backSleeve(temp,2)
   image.blit(temp,29,12)
 }else{
   const [wx,wy]=wrist
   // Withdraw the far fingers behind the apron as the near wrist turns.
   const tips=high?[67,64,61,58,55,53]:[65,62,59,57,55,53]
   const tip=n<17?wx+10:tips[n-17],base=wy-2
   const x=54+Math.round(dx*.6),y=35+dy
   const [jointX,elbow]=joint(x,y,x,Math.max(y+4,base-4),Math.max(x,tip),base,10,10)
   for(let j=y;j<=elbow;j++){
     const u=Math.round(x+(jointX-x)*(j-y)/Math.max(1,elbow-y))
     image.box(u-2,j,u+3,j,ink.k)
     image.box(u-1,j,u+2,j,ink.v)
   }
   if(tip>=jointX){
     for(let j=jointX;j<=tip;j++){
       const cy=Math.round(elbow+(base-elbow)*(j-jointX)/Math.max(1,tip-jointX))
       image.box(j,cy-2,j,cy+2,ink.k)
       image.box(j,cy-1,j,cy+1,ink.v)
       image.p(j,cy-1,ink.r)
     }
     paint(image,tip-2,base-1,n<20?'kywkxxx\nkyWxtssx\n.kkkxttx':
       n===20?'kywkxx\nkyWxtsx\n.kkkxtx':'kywkx\nkyWxtx\n.kkkx')
   }
 }
 for(let y=27;y<=41;y++){
   const w=(41-y)/14
   const shift=Math.round(w*dx)
   for(let x=41;x<=58;x++){
     const c=coat.get(x,y)
     if(c)image.p(x+shift,y+sink,c)
   }
 }
 image.blit(sash,29,12+sink)
 if(n<2)image.blit(temp.crop(25,21,13,6),54,33)
 serviceHead(image,n,high,dx,dy)
 if(n<2){
   // Preserve the exact bent sleeve from the walk on coming to rest.
   for(let y=20;y<=35;y++)for(let x=11;x<=35;x++){
     const c=temp.get(x,y)
     if(x>=23 && (y<27||c===tray.get(x-37+trayFoot[0],y-28+trayFoot[1])))continue
     if(c)near.p(x+29,y+12,c)
   }
 }else if(n>=24){
   const rest=layer()
   arm(rest,4,10)
   near.blit(rest,29,12)
 }else{
   const [ex,ey]=joint(sx,sy,elbowX,elbowY,wrist[0],wrist[1],10,10)
   upper(near,sx,sy,ex,ey)
   forearm(near,ex,ey,...wrist)
 }
 return {image,grip,near}
}
// Gather the tray against the apron before a change of facing. The tray
// centre crosses the body while the feet retain their current step phase.
function gather(t,k,bowlOnly=false){
 // The extended pose is shared with the carry cycle, including its folds.
 if(k===6){
   if(t<0)return stand(true)
   const image=layer()
   image.blit(make(t,true).sprite,27,9)
   return {image,grip:[18,-22]}
 }
 const image=layer(),step=layer()
 leg(step,t,false)
 leg(step,t,true)
 image.blit(step,27,9)
 const dx=[0,3,7,11,14,16][k],gy=[43,43,43,42,41,40][k]
 const mid=48+dx
 const elbow=[40,41,42,43,44,45][k],wrist=mid-15
 // Far sleeve disappears behind the rim as the tray moves outwards.
 image.rr(51,33,58,gy+1,ink.k,3)
 image.rr(52,34,57,gy,ink.v,2)
 image.blit(coat,0,0)
 image.blit(t<0?sash:costume(t),29,12)
 image.blit(head(0,t<0?10:t),29,12)
 const far=[52,54,56,57,58,59][k]
 if(k>=3)paint(image,far-3,gy-5,'rvvk\nrvvvk\nuvvvvk\n.kuvvvk\n..kyyyk')
 if(!bowlOnly)putTray(image,mid,gy)
 if(k<4)paint(image,far,gy+3,'xxxxxx\nxfsssx\n.xttx\n..xx')
 if(k===4)paint(image,far,gy+3,'xxxxx\nxtssx\n.xxx')
 if(k===5)paint(image,far,gy+3,'xxxx\n.xtx')
 upper(image,45,36,elbow,gy+3)
 if(k>=3)forearm(image,elbow,gy+3,wrist,gy+4,1)
 else {
   // Keep the palm under the rim as the cuff rotates towards the viewer.
   paint(image,elbow-3,gy,'kroorvk\nkroorrk\nkrrorvk\nkuvvvuk\n.kkkkk')
   paint(image,elbow-2+k,gy+1,[
     'kyyyk\nkWWwkxxx\nkywwxssfx\n.kxttsssx\n..kxxxxk',
     'kyyyk\nkWWwkxxxx\nkywwxssffx\n.kxttsssx\n..kxxxxx',
     'kyyk\nWWwk.xxxx\nWiwxxssffsx\nkyxttssssx\n.kxxxxxxx'
   ][k])
 }
 return {image,grip:[dx,gy-62]}
}
module.exports={serve,gather}
