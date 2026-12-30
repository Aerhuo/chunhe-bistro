'use strict'
const px=require('../art/pixels.cjs')
const {ink,paint,head,foot,shoeAt,costume,arm,backSleeve}=require('./waitress_base.cjs')
const {blouse,balance}=require('./waitress_cloth.cjs')
const {pivot}=require('./waitress_pivot.cjs')
const {putTray}=require('./waitress_art.cjs')
const {arms,fingertips}=require('./straight_arms.cjs')

// Use the turn's frontal expression, keeping the ponytail on a separate layer.
const front=pivot(2,false).image.crop(38,12,22,18)
const quarter=pivot(1,false).image.crop(39,12,22,18)

const swing=[0,0,1,2,3,4,5,6,7,8,8,8,7,6,5,4,3,2,1,0]
const shadow={...ink,r:'a13646',o:'ca4a46',v:'832b40',u:'65293d',w:'de9e62',y:'b97452'}
function leg(d,t,a,left){
 const sign=left?-1:1
 const f=t<0?{x:sign,y:left?1:0,up:0,k:4}:foot(t,left)
 const stride=f.x-sign
 const dx=a===8?0:a===7?.4:1
 const spacing=a===5?(t<0?3:1):4
 const x=48+sign*spacing+Math.round(stride*dx)
 const y=62+Math.round(stride*(a===5?.32:.62))-f.up-(a===8||left?0:1)
 const rows=a===5?shoeAt(f.k):[
  '.KvWWyK','.KrowwrK','KvroooorK',f.up?'KuuvvvvuK':'KuvrrrvuK','.KKKKKKK']
 const top=y+1-rows.length
 const hip=48+3*sign
 for(let j=47;j<=top+1;j++){
   const c=Math.round(hip+(x-hip)*Math.min(1,(j-45)/(top-45)))
   d.pic(c-3,j,['KttssK','KtssfK','KssffK','KywwwK','KWiiWK'][Math.min(4,Math.max(0,j-top+4))],left?ink:shadow)
 }
 d.pic(x-4,top,rows.join('/'),left?ink:shadow)
}

function sleeve(d,s,right,a,loaded){
 const sign=right?1:-1
 const swingBy=right?4-s:s-4
 const wrist=48+sign*10+(loaded?0:Math.round(swingBy*(a===7?.5:.16)))
 const bottom=loaded?45:44+Math.round(swingBy*.5)
 for(let y=32;y<=bottom;y++){
   const x=Math.round(48+sign*7+(wrist-48-sign*7)*(y-32)/(bottom-32))
   const row=y===32?'..kkk..':y===33?'.kOook.':y===34?'kOooork':
      y===bottom?'kuvvvuk':y>bottom-3?'krrrvvk':y>bottom-7?'kroorrk':'koooork'
   d.pic(x-3,y,row,a===7&&right?shadow:ink,right)
 }
 if(!loaded)d.pic(wrist-3,bottom+1,'kuyyyuk/kWWWWyk/kyWwwyk/.xtsstk/.xsffsk/..xfsx./...xx..',ink,right)
}
function serve(d,x,y){
 for(const side of [-1,1]){
   const wrist=x+side*8
   const l=Math.min(wrist,48+10*side),r=Math.max(wrist,48+10*side)
   d.rr(l-3,y-4,r+3,y+4,ink.k,3)
   d.rr(l-2,y-3,r+2,y+3,ink.v,2)
   d.rr(l-2,y-3,r+2,y+1,ink.r,2)
   d.bars(ink.o,l,y-2,r+1,l-1,y-1,r)
   paint(d,wrist-2,y-3,'kyyyk\nkWWwk\nkWiwk\nkwWyk\nkyyyk\n.kkk')
 }
 putTray(d,x,y)
 for(const side of [-1,1])
   d.pic(x+side*6-3,y+2,'..xxxx./.xsffstx/xffssstx/.xtsstx./..xxxx..',ink,side===1)
}
function south(t,loaded,angle){
 const image=px(96,72),a=angle,phase=t<0?10:t,s=t<0?4:swing[t]
 const grip=loaded?(a===5?[18,-22]:a===7?[9,-18]:[0,-16]):null
 const leftFirst=a!==5&&t>=6&&t<16
 leg(image,t,a,leftFirst)
 leg(image,t,a,!leftFirst)
 const hair=head(0,phase)
 if(a===5){
   const body=px(52,60)
   if(!loaded)backSleeve(body,4-Math.round(s/2))
   paint(body,12,15,blouse)
   body.blit(costume(phase),0,0)
   if(loaded)balance(body,phase)
   else arm(body,s,phase)
   image.blit(body,29,12)
   // Narrow the visible cheek and turn the far eye out of sight.
   hair.box(16,7,33,18,0)
   paint(hair,16,7,`
NmmmnNNNmmnNNmnK
NmmmnnNNNmnnsNnK
NNmmnnNnmnssttsK
nnnNnnNnsfffffsx
nnnssNNnsffjeefx
nNnssNNnsffjeefsx
NNnnsNNnsfffCttx
knnknnssfffpppfx
nnnknnssffffffx
KKkkkxtsffffjx
.....kxtsfffx
.......kxxxx`)
   image.blit(hair,29,12)
 }else{
   if(a===7){
     image.blit(hair.crop(0,9,10,13),30,21)
     paint(image,38,22,'KnmnK\nKnmnK\nKnnnK\nKnnK\n.KK')
   }
   paint(image,a===7?40:39,27,blouse)
   const skirt=costume(phase)
   image.blit(skirt,27,12)
   if(a===8)image.blit(skirt.crop(21,28,11,15),37,40,true)
   if(a===8){
     arms(image,48,32,t,false,loaded)
     if(loaded){
       const y=62+grip[1]
       putTray(image,48,y)
       fingertips(image,48,y)
     }
   }else{
     for(const right of [true,false])sleeve(image,s,right,a,loaded)
     if(loaded)serve(image,48+grip[0],62+grip[1])
   }
   image.blit(a===7?quarter:front,a===7?39:38,12)
   if(a===7)image.blit(hair.crop(7,8,6,6),36,20)
   paint(image,a===7?47:45,30,'kxxxxxk')
 }
 return {image,grip}
}
exports.south=south
