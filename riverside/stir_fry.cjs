'use strict'
// Actor origin is the centre of the planted feet. The rim is four pixels above
// the adjoining worktop. Only the arms, tool and pan cross the counter edge.
const px=require('../art/pixels.cjs')
const {chef}=require('./interaction.cjs')
const {uniform,wok,toss,stoveFoot}=require('./kitchen.cjs')
const {stoveLegs}=require('./chef_motion.cjs')
const elbow=require('./arm.cjs')
const portrait=require('./chef_portrait.cjs')
const {leg}=require('./waitress_base.cjs')
const {paint,head,feet}=require('./waitress_art.cjs')
const {costume,blouse,eyelids,lidAnchor}=require('./waitress_cloth.cjs')
const X=48,Y=62,WX=X+chef[0],WY=Y+chef[1]-4
const layer=()=>px(96,72)
const ink='302234'
const skin={k:ink,h:'ffe5b9',s:'ffac7c',f:'ffd19d',t:'d9795c',w:'fff0c2',y:'e1a664',m:'b87960'}
const coat=[ink,'d39a75','f5cc93','fff0c2','fff8dc']
const silk=[ink,'793344','a33b45','cc4245','e95547']

function body(chun,lean,bob,blink,reading){
 const d=layer()
 if(chun){
   const b=layer(),legs=px(52,60)
   for(const near of [false,true])leg(legs,-1,near)
   b.blit(legs,27,9)
   paint(b,X-feet[0]+12-lean,Y-feet[1]+15+bob,blouse)
   b.blit(costume(10),X-feet[0],Y-feet[1])
   const h=head(0,10)
   if(blink)h.blit(eyelids.crop(9,0,9,3),...lidAnchor)
   b.blit(h,X-feet[0]-lean,Y-feet[1]+bob)
   d.blit(b,1,0,true)
 }else{
   d.blit(stoveLegs(),X-40,0)
   uniform(d,X-2,Y-54+bob,Y-12,false,-3+lean)
   d.blit(portrait('front',blink,reading),X-15+lean,Y-55+bob)
 }
 return d
}
// A bent sleeve follows the shoulder. The wrist is constrained to the handle,
// never inferred from the silhouette of the cropped character image.
function sleeve(d,chun,sx,sy,ex,ey,hx,hy,near){
 ;[ex,ey]=elbow(sx,sy,ex,ey,hx,hy)
 const colors=chun?silk:coat
 function stroke(x,y,u,v,r,c){
   const n=Math.max(Math.abs(x-u),Math.abs(y-v),1)
   for(let i=0;i<=n;i++)d.el(x+Math.round((u-x)*i/n),y+Math.round((v-y)*i/n),r,r,c)
 }
 const width=chun?3:4
 stroke(sx,sy,ex,ey,width,ink)
 stroke(sx,sy,ex,ey,width-1,colors[1])
 stroke(sx-1,sy-1,ex-1,ey-2,width-2,colors[3])
 stroke(sx,sy,ex,ey-1,width-2,colors[2])
 stroke(sx-1,sy-1,ex-1,ey-3,width-2,colors[3])
 d.bars(colors[4],sx-2,sy-2,sx)
 stroke(ex,ey,hx,hy,chun?2:3,ink)
 stroke(ex,ey,hx,hy,chun?1:2,skin.t)
 stroke(ex,ey-1,hx,hy-1,1,skin.s)
 d.line(skin.f,ex-1,ey-1,hx-1,hy-1)
 d.pic(ex-4,ey-3,near?
   '..kk...../.kwwkk.../kywwwykk./kmyyywwk./.kkmmyyk./...kkkk..':
   '......kk./..kkkkwyk/.kwwwwyyk/.kwyymmk./.kymkkk../..kk.....',skin)
}

function frame(chun,n,idle=false){
 // Reuse the original 24 exposures, including fire, food, pan and handle.
 const [dx,dy,sway,bob,loft]=toss[idle?0:n]
 const lean=Math.sign(sway)
 const lift=idle?[0,1,3,5,7,5,2,0][n]:0
 const base=body(chun,lean,bob,idle?n===2:n===2||n===3,lift>3)
 const front=layer(),wx=WX+dx,wy=WY+dy
 const sx=X+lean,sy=Y-27+bob
 const farX=wx+14,farY=wy-2
 sleeve(front,chun,sx-(chun?7:9),sy,X-12+lean,Y-18+Math.round(dy*.65),farX,farY,false)
 const pan=px(300,136)
 wok(pan,stoveFoot[0]+wx-X,stoveFoot[1]+wy-Y,idle?0:1,n,idle?1:0,loft)
 front.blit(pan,X-stoveFoot[0],Y-stoveFoot[1])
 front.line(ink,wx+18,wy-4,wx+24,wy-7,wx+24,wy-4,wx+18,wy-1)
 front.line('w6',wx+18,wy-3,wx+23,wy-5)
 front.line('w3',wx+18,wy-2,wx+23,wy-4)
 front.pic(farX-3,farY-3,'.kkkk./khhffk/kffssk/kststk/.kttk./..kk..',skin)
 // The near arm supports the end of the handle through the toss. During
 // prep it folds independently to check the order slip above the sash.
 const hx=wx+23+Math.min(lift,4)
 const hy=wy-5-Math.round(lift*1.3)
 sleeve(front,chun,sx+5,sy,X+5+lean+Math.min(lift,4),Y-18+Math.round(dy*.56),hx,hy,true)
 if(lift){
   const left=hx-8,top=Y-18-Math.round(lift*1.5),bottom=Math.min(Y-17,top+9)
   front.rr(left-1,top-1,left+8,bottom,ink)
   front.box(left,top,left+7,bottom-1,'fff5c9')
   front.bars('r3',left+1,top,left+6)
   for(let j=2;top+j<bottom;j+=2)front.bars('b2',left+1,top+j,left+5)
 }
 front.pic(hx-3,hy-2,'..kkkk./.khhffk/khffssk/kssttsk/.ktkkk./..kk...',skin)
 return {base,front}
}
function registerStove(register){
 const icon=frame(false,0,true)
 icon.base.blit(icon.front,0,0)
 register('staffPortraitCheng',icon.base.crop(X-18,Y-55,30,32))
 for(const chun of [false,true]){
   for(const idle of [false,true])for(let i=0;i<(idle?8:toss.length);i++){
     const {base,front}=frame(chun,i,idle)
     const key=(chun?'xiaochun_':'')+(idle?'chefIdle':'chef')+i
     register(key,base,X,Y)
     register(key+'_tool',front,X,Y)
   }
 }
}
module.exports={frame,registerStove}
