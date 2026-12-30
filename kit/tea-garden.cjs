'use strict'
const {px,rng}=require('../riverside/iso.cjs')
const palette=s=>s.split(' ').map(c=>parseInt(c,16))
const rose=palette('783d59 9d4961 c35c78 dc758a ed8b99 f6a0ab ffb5b9 ffcaca ffdfd6 fff1de fff8e7')
const fern=palette('183e48 21514b 285d50 347759 49905f 65a664 88bd66 b4d875 d9e882 f7f7b2')
const bark=palette('422636 5d3540 774141 965447 b87352 d19069')
const iround=Math.round
// Draw a bough as overlapping tapered limbs. Deliberate gaps let the dark wood
// show through the clouds of blossom at the lower edge of the crown.
function bough(d,...path){
 const segments=[]
 for(let i=3;i<path.length;i+=3){
    const [x,y,r,X,Y,R]=path.slice(i-3,i+3),n=Math.max(Math.abs(X-x),Math.abs(Y-y))
    for(let k=0;k<=n;k++){
      const a=k/n
      segments.push([iround(x+(X-x)*a),iround(y+(Y-y)*a),iround(r+(R-r)*a)])
    }
 }
 for(let k=0;k<4;k++)for(const [x,y,r] of segments){
   if(r<k)continue
   const u=k<2?0:iround(-r*.25),v=k<2?0:-1
   d.el(x+u,y+v,r-k,r-k,bark[k])
 }
}
function floret(d,x,y,n){
 d.pic(x-2,y-2,'.pp../qpp.q/.phqq/..pq.',{p:rose[n],q:rose[n-1],h:0xffdf86})
}
function cloud(d,R,x,y,w,h,t,leaves=false){
 const p=leaves?fern:rose
 // A dark, broken silhouette, then overlapping sprays, lit on the upper left.
 const patches=[]
 for(let i=0;i<10;i++){
   const a=i*.6283,dx=iround(Math.cos(a)*w*.76),dy=iround(Math.sin(a)*h*.69)
   patches.push([x+dx,y+dy,Math.ceil(w*.22)+R(4),Math.ceil(h*.25)+R(3)])
 }
 patches.push([x-1,y-1,iround(w*.69),iround(h*.7)])
 for(let [u,v,a,b] of patches){
    d.el(u+1,v+2,a,b,p[t])
    for(let i=0;i<a;i++){
      const dx=R(a*2)-a,dy=R(b*2)-b
      d.el(u+dx,v+dy+1,1+R(3),1+R(2),p[t+R(2)])
    }
 }
 patches.sort((a,b)=>b[1]-a[1])
 for(const [u,v,a,b] of patches){
   const j=t+(v<y+h*.18?2:1)+(u<x?1:0)
   d.el(u,v,a,b,p[j])
   d.el(u-1,v-1,a-1,b-1,p[j+1])
   for(let i=0;i<a+2;i++){
     const dx=R(2*a)-a,dy=R(b)-b+1
     const shade=j+1+(dy<-1&&dx<a/2?1:0)
     d.el(u+dx,v+dy,R(2)+1,R(2)+1,p[shade])
     if(R(2))d.bars(p[shade+1],u+dx-1,v+dy-1,u+dx)
   }
   for(let i=0;i<a*.48;i++){
      const dx=u+R(2*a)-a,dy=v+R(2*b)-b
      if(leaves)d.pic(dx,dy,'..x/xx./.x.',{x:p[j+R(3)]})
      else if(!R(4))floret(d,dx,dy,Math.min(j+4,10))
      else d.pic(dx,dy,'.p./ppq',{p:p[j+2],q:p[j+1]})
   }
 }
}
function cherry(seed,small=false){
 const d=px(163,116),R=rng(seed)
 for(const [x,y,w,h,t] of [[57,44,31,15,0],[124,50,22,12,0],[100,34,42,18,1],[26,54,16,9,1]])cloud(d,R,x,y,w,h,t)
 d.el(82,109,25,5,fern[1]);d.el(78,108,24,4,fern[3])
 bough(d,64,109,1,77,102,6,84,100,5,91,106,3,100,109,0)
 bough(d,81,105,8,77,93,7,81,76,6,76,66,5,84,52,4,81,36,2,72,23,1)
 bough(d,79,87,5,88,71,4,105,62,3,114,53,2,137,47,1,146,41,0)
 bough(d,81,81,4,67,69,3,48,66,2,37,57,1,18,53,0)
 bough(d,73,71,3,64,55,2,46,42,1,43,32,0)
 bough(d,64,69,1,53,73,1,36,72,0)
 bough(d,86,74,2,100,56,1,99,42,0)
 bough(d,98,66,1,121,64,1,136,58,0)
 d.line(bark[4],73,103,77,92,76,88,80,78,79,75)
 d.line(bark[1],79,103,82,100,80,93,83,82)
 d.line(bark[0],75,105,79,96,78,94)
 d.line(bark[5],88,70,98,65,104,63)
 d.line(bark[4],49,65,62,67,68,68)
 for(const [x,y,w,h,t] of [[28,57,17,8,1],[35,70,14,7,1],[64,51,15,9,1],[133,59,16,7,1],[95,43,23,15,1],[116,48,17,8,2],[140,43,16,10,2],[70,19,30,15,2],[92,18,22,13,2],[47,32,28,17,2],[115,28,22,10,2],[28,49,18,9,3],[72,36,25,11,3],[98,16,17,10,3]]){
   cloud(d,R,x+R(7)-3,y+R(5)-2,w,h,Math.max(0,t-(small?1:0)))
 }
 for(let [x,y] of [[50,67],[67,60],[74,56],[106,65],[89,65],[57,72],[122,62],[78,63]]){
   const v=R(3)
   d.el(x+1,y+1,3,2,rose[v+1]);floret(d,x,y,v+7)
   d.dots(rose[5],x+4,y,x+2,y+3,x+2,y+4)
 }
 for(let j=0;j<57;j++){
    const x=57+R(46),y=105+R(6)
    if(x>69&&x<92&&y<108)continue
    d.line(fern[3+R(5)],x,y,x+R(5)-2,y-R(5))
    if(R(7)===0)d.bars(rose[7],x,y,x+2)
 }
 return d
}
function shrub(seed){
 const d=px(77,43),R=rng(seed)
 for(const [x,y,w,h,t] of [[30,21,22,11,0],[19,31,14,6,1],[43,28,14,8,1],[57,25,12,8,2],[32,23,12,6,2],[26,15,13,7,3]])cloud(d,R,x,y,w,h,t,true)
 return d
}
// Ripples radiate from the stems and reflect fragments of the red railing.
function pond(){
 const d=px(512,336),R=rng(65)
 const blue=palette('143b4d 164c5a 1a616b 217780 248e90 2ca6a1 3eb4ad 56c3b6 76d3bf 97e4cf c3f1d7 e5fce3')
 for(let y=0;y<336;y++){
   const wobble=R(8)-4
   for(let x=0;x<512;x++){
     const river=y-322+Math.abs(256-x)/2+wobble*.46
     const bridge=(x+2*y-791)/2+wobble*.25
     const shore=x<226&&y>265&&bridge>-8?Math.min(river,bridge):river
     const v=shore+3*Math.sin((x+y*2)/16)
     const c=v<0?1:v<3?2:v<6?3:v<12?4:v<18?5:v<25?6:v<37?7:v<47?8:v<61?7:v<80?6:5
     d.p(x,y,blue[c])
   }
 }
 for(let j=0;j<900;j++){
   const x=R(512),y=184+R(152),w=2+R(16),k=blue.indexOf(d.get(x,y))
   if(k<1)continue
   const c=blue[Math.min(10,k+(R(2)?1:-1))]
   d.bars(c,x,y,x+w,x+3,y+1,x+iround(w*.65))
   if(R(4)===0)d.bars(blue[Math.min(11,k+2)],x-5,y,x-1,x-8,y-1,x-6)
 }
 const reflect=palette('1c4e5c 245f68 397579 53857c 81977b b09e73 d5b077')
 for(let side of [-1,1])for(let u=0;u<225;u+=2){
    const x=256+side*u
    if(side<0&&x>133&&x<226)continue
    const y=322-Math.floor(u/2)
    d.bars(reflect[1],x-4,y,x+3)
    if(u%32<=6){
      d.bars(reflect[3],x-2,y+3,x+4,x-1,y+5,x+5)
      d.bars(reflect[4],x-1,y+7,x+2)
    }else if(!R(3))d.bars(reflect[2],x-3,y+3,x+4)
    if(!R(7))d.bars(reflect[5],x-1,y+2,x+2)
 }
 for(const [x,y] of [[26,250],[65,259],[371,306],[461,250],[497,231],[395,276],[198,321],[11,277],[431,315],[497,301]]){
   d.bars(blue[8],x-13,y,x-8,x-6,y+1,x+1,x+8,y,x+12,x+4,y-2,x+8)
   d.bars(blue[10],x-5,y+1,x-1,x+5,y-2,x+6)
   d.bars(rose[6],x,y-1,x+2,x+7,y+2,x+8)
   d.dots(rose[9],x+2,y-2,x+1,y-1,x+9,y+1)
 }
 return d
}
function petal(i){
 const d=px(5,4)
 d.pic(0,0,['...e./.phh./.pp../.s...','...../..he./.ps../.....','...../.hhe./.ppps/.....','...../.ep../..ps./.....'][i],{e:'fff3e2',p:'ffaaad',h:'ffdad3',s:'da6b87'})
 return d
}
module.exports={cherry,shrub,pond,petal}
