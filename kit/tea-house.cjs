'use strict'
const {px,rng}=require('../riverside/iso.cjs')
// A separate alpha plane keeps the planks visible when a furnishing is moved.
function shadow(w,h,ink=0x482537){
 const d=px(w,h)
 d.alpha=new Uint8Array(w*h)
 d.shade=(x,y,alpha)=>{
   if(x<0||y<0||x>=w||y>=h)return
   const i=y*w+x
   if(d.alpha[i]<alpha){d.alpha[i]=alpha;d.a[i]=ink}
 }
 return d
}
function compose(dst,d,x,y,flip){
 if(!d.alpha){dst.blit(d,x,y,flip);return}
 for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){
   const index=j*d.w+(flip?d.w-1-i:i),a=d.alpha[index]
   if(!a)continue
   const under=dst.get(x+i,y+j),top=d.a[index]
   const channel=n=>Math.round((((under>>n)&255)*(255-a)+((top>>n)&255)*a)/255)
   dst.p(x+i,y+j,(channel(16)<<16)+(channel(8)<<8)+channel(0))
 }
}
function penumbra(type){
 const parasol=type==='parasol',pot=type==='pot'
 const d=parasol?shadow(114,58,0x552237):pot?shadow(25,9):shadow(87,45)
 for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){
    if(parasol||pot){
       const u=x-(d.w-1)/2,v=y-(d.h-1)/2
       const r=Math.sqrt((u*u+4*v*v))/(d.w/2)
       d.shade(x,y,parasol?(r<.82?56:r<.93?43:r<.97?26:r<1?13:0):(r<.57?112:r<.79?74:r<1?48:0))
    }else{
       const u=x-39,v=y-20
       const r=Math.abs(u-4)+Math.abs(v-2)*2
       d.shade(x,y,r<31?95:r<36?75:r<39?49:r<42?23:0)
       for(const [a,b] of [[0,13],[25,0],[-25,0],[0,-12]]){
         const q=Math.abs(u-a)+Math.abs(v-b)*2
         if(q<10)d.shade(x,y,q<6?142:109)
       }
    }
 }
 return d
}
function kitchenShadow(){
 const d=shadow(178,96)
 for(let x=0;x<d.w;x++){
    const y0=81-Math.floor(x/2)
    for(let y=0;y<d.h;y++){
       const delta=Math.max(y-y0,Math.floor(x/2)+y-90,y-Math.floor(x/2)-68,Math.floor(x/2)-y-74)
       if(delta<=8)d.shade(x,y,delta<1?90:delta<3?72:delta<5?50:delta<7?32:15)
    }
 }
 return d
}
function stool(d,k){
 const q=d.crop(0,0,d.w,d.h)
 const [dark,main,top,glow]=[['124853','18787c','2b9990','83c8a4'],['8f283a','bc3742','e8564a','ff9663'],['34405e','435884','5578a0','87b3bf']][k]
 q.alpha=new Uint8Array(q.w*q.h)
 q.a.forEach((c,i)=>{
    if(!c)return
    if(c===0xc57845){q.a[i]=0x452639;q.alpha[i]=65}
    else q.alpha[i]=255
 })
 // A stuffed cushion with a boxed edge and embroidered plum mark.
 for(let y=0;y<18;y++)for(let x=0;x<33;x++){
   const u=x-16,v=y-7
   const dist=Math.abs(u)+2*Math.abs(v)
   if(dist>14)continue
   const c=dist>12?(v>=1?dark:main):dist>10?(u+v>2?'e8ae64':'ffde8b'):dist>8?main:v<2?top:main
   q.p(x,y,c);q.alpha[y*33+x]=255
 }
 q.bars(glow,12,5,15,18,6,20,14,8,16)
 q.dots('ffdf99',13,7,15,6,17,6,19,7,17,8,15,8)
 q.p(16,7,'ffeac0')
 return q
}
function textile(d,k){
 const q=d.crop(0,0,d.w,d.h)
 const [dark,fold,top,light]=[['123d4a','146060','218783','52b5a0'],['802d3b','ab3540','dc4d44','f88459'],['273150','384875','506697','7492b6']][k]
 const tint=[0x22918d,0xdf4d38,0x43827d][k]
 q.a.forEach((c,i)=>{
   if(!c)return
   const x=i%q.w,y=Math.floor(i/q.w),u=2*y-x,v=2*y+x
   const hang=v>=68
   if(c===tint){
     q.p(x,y,hang?(x%4===0?dark:fold):(u<=-3||u>=13?fold:top))
     if(!hang&&(u===0||u===10)&&(x%4<2))q.p(x,y,light)
     if(hang&&(v===71||v===72||v===77||v===78))q.p(x,y,'ffce7b')
     if(hang&&v>=73&&v<=76&&x%4===1)q.p(x,y,light)
   }else if(c!==0xffdfa0&&c!==0xffe09d)q.p(x,y,dark)
 })
 for(let [x,y] of [[10,7],[20,12],[30,17]]){
   q.bars(light,x-2,y,x+2,x-1,y-1,x+1,x-1,y+1,x+1)
   q.dots('ffe1a2',x,y-1,x-2,y,x+2,y,x,y+1)
 }
 return q
}
function oak(d){
 const q=d.crop(0,0,d.w,d.h),R=rng(35)
 q.a.forEach((c,i)=>{
    if(!c)return
    const x=i%73,y=Math.floor(i/73)
    if(c===0xf5a453){
      const plane=Math.floor((2*y-x+34)/12)
      q.p(x,y,['f0a75d','f2a258','ef9b52','e4924d','e9914d','d88447'][Math.min(5,Math.max(plane,0))])
    }
 })
 for(let n=0;n<23;n++){
   const x=R(60)+5,y=5+R(28)
   for(let u=0;u<4+R(7);u++){
     const i=x+u,j=y+Math.floor(u/2)
     if(d.get(i,j)===0xf5a453)q.p(i,j,n%3?'e18845':'ffc475')
   }
 }
 q.replace({[0x7b3831]:0x673337,[0x49283a]:0x43243a,[0xffcb75]:0xffdf8d,[0xed9141]:0xcd7040,[0x9f4835]:0x773437,[0xde6c36]:0xba522f})
 return q
}
function futon(){
 const d=px(41,18),{el,dots,bars}=d
 el(21,10,19,7,'7f4235');el(20,9,19,7,'452438')
 el(20,8,18,7,'94333e');el(20,7,18,6,'d74947')
 el(19,6,16,5,'ffba63');el(19,6,15,4,'ee6b52')
 dots('ffce79',8,11,12,12,17,13,22,13,27,12,31,11)
 bars('ffe190',3,6,5,9,2,11,30,10,31,16,11,20)
 return d
}
function flag(d){
 const q=d.crop(0,0,d.w,d.h)
 // Banner is hung from the diagonal crossbar. Plot the emblem in fabric space.
 const f=px(24,33)
 f.box(0,0,23,32,'5b2c3a')
 f.box(1,1,22,31,'972636')
 f.box(2,2,20,30,'cf333a');f.box(3,2,15,30,'e44637')
 f.box(4,2,6,30,'ed543d');f.box(17,2,18,30,'b82b39')
 f.bars('ffbe58',1,2,22,1,29,22,2,30,3,20,30,21)
 f.bars('ffeda3',4,3,5,18,3,19,3,28,4,19,28,20)
 f.pic(3,7,'....a...a...a..../...a...a...a...../...a...a...a...../....a...a...a..../.....a...a...a.../....a...a...a..../................./.aaaaaaaaaaaaaaa./abbbbbbbbbbbbbbba/.aaaaaaaaaaaaaaa./..aaaaaaaaaaaaa../...aaaaaaaaaaa.../....aaaaaaaaa..../.....aaaaaaa...../......aaaaa....../.....aaaaaaa.....',{a:'fff1bc',b:'fb9c47'})
 f.dots('ffbf62',4,24,8,25,12,25,16,25,20,24)
 for(let x=0;x<24;x++)for(let y=0;y<33;y++)q.p(x+5,24-Math.floor(x/2)+y,f.get(x,y))
 return q
}
function repaint(key,d){
 if(/^h_rail_/.test(key)){
   const q=d.crop(0,0,d.w,d.h)
   q.replace({[0xffcf75]:0x80b5a0,[0xf0a946]:0x3d7772,[0xca7035]:0x26515b,
     [0xc5783b]:0x263d49,[0x863735]:0x854433,[0x602e31]:0x512332,
     [0xffc772]:0xffdc8e,[0xcc6035]:0xe8a04f,[0xa94837]:0xb76d32})
   for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){
     if(d.get(x,y)!==0xffcf75)continue
     if(d.get(x,y-1)!==0xffcf75)q.p(x,y,'d2e9bc')
     else if(d.get(x-4,y)===0xffcf75&&d.get(x+4,y)===0xffcf75&&d.get(x,y-2)===0xffcf75)q.p(x,y,'ffe295')
   }
   return q
 }
 if(/^h_bridge_(front|back)$/.test(key)){
   const q=d.crop(0,0,d.w,d.h)
   q.replace({[0xffcf7e]:0x70ad9c,[0xffe49c]:0xc6e1b6,[0xc97337]:0x39716b})
   return q
 }
 if(/^t_(?:stool|seat)\d$/.test(key))return stool(d,+key.at(-1))
 if(/^t_linen\d$/.test(key))return textile(d,+key.at(-1))
 if(/^t_top\d$/.test(key))return oak(d)
 if(key==='h_flag')return flag(d)
 if(key==='h_shade0')return penumbra('pot')
 return d
}
module.exports={penumbra,kitchenShadow,repaint,compose,futon}
