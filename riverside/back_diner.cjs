'use strict'
const {sitBack}=require('./guest_walk.cjs')
const {book,flat}=require('./menu_give.cjs')
const ink='342334'

// Origin (48,62). The plunger comes down a pixel on contact.
function press(k,n){
 const [hx,hy]=[[56,43],[57,40],[59,36],[62,33],[61,31],[60,30],[60,31],
   [60,31],[60,30],[61,31],[59,36],[57,40],[56,43]][n]
 return sitBack(k,6,{
   near:[55+Math.round((hx-56)*.75),44-Math.round((43-hy)*.5),hx,hy],
   lean:n>=4&&n<=8?-1:0,
   detail(d){
     if(n<5||n>8)return
     d.bars(ink,hx-1,hy+3,hx+1)
     d.bars(['ffc48a','ffbd81','eea368'][k],hx-1,hy+2,hx+1)
   }
 })
}

// The screen sees the reader's pages over the near shoulder. The right
// cover stays in the hand while the other page unfolds behind the head.
function pages(d,x,y,w){
 const left=x-5-Math.floor(w/2),right=left+w+9
 d.rr(left,y-6,right,y+6,ink)
 d.box(left+1,y-5,right-1,y+5,'347b70')
 const spine=left+w
 for(const [a,b] of [[left+2,spine-1],[spine+1,right-2]]){
   if(b<a)continue
   d.box(a,y-5,b,y+4,'fff0bc')
   d.bars('d69455',a,y+4,b)
   if(b-a<3)continue
   d.bars('b44032',a+1,y-4,b-1,a+1,y+1,b-1)
   d.bars('347b70',a+1,y-2,b-1,a+1,y+2,b-2)
   d.bars('ffac39',a+1,y-1,b-2)
 }
 d.bars('d18a4f',spine,y-5,spine)
}
function menu(k,n){
 if(n===0||n===23)return sitBack(k,6)
 const [cx,y,w,hand,hy]=[
   [],[68,29,0,60,40],[68,29,0,63,36],[68,29,0,66,32],
   [67,29,0,68,32],[65,27,0,69,31],[64,26,1,69,30],
   [64,27,3,70,31],[64,28,5,71,32],[64,28,7,72,32],
   ...Array.from({length:7},(_,j)=>[64,28-Number(j>=3&&j<=4),9,72,32-Number(j>=3&&j<=4)]),
   [64,28,7,72,32],[64,29,4,70,33],[64,30,1,69,34],[63,31,0,67,35],
   [61,33,0,65,37],[58,35,0,62,39]
 ][n]
 const x=cx,hx=hand
 return sitBack(k,6,{
   far:[46,36,n<5?48+n*2:Math.max(49,x-6-Math.floor(w/2)),hy-2],
   near:[Math.round((55+hx)/2)+1,Math.round((38+hy)/2)+3,hx,hy],
   lean:n<10?1:0,nod:n>=10&&n<=15?1:0,
   prop(d){
     if(n<3)return
     if(n<=4)flat(d,x,y)
     else if(w)pages(d,x,y,w)
     else book(d,x,y)
   }
 })
}

// Track the utensil tip from the centre of the dish to the far cheek.
// The head occludes the last few pixels of each bite.
function eat(k,n,food){
 const t=[0,0,1,1,2,3,4,5,6,7,8,8,8,8,8,8,7,6,5,4,3,2,1,0][n]
 const x=68-t-Math.round(t*.375),y=27-Math.round(3*Math.sin(t*Math.PI/8))+Math.round(t*.5)
 const hx=68-Math.round(t*.75),hy=37-Math.round(t*.62)
 return sitBack(k,6,{
   near:[62-Math.round(t*.5),42-Math.round(t*.5),hx,hy],
   lean:t>=5?1:0,nod:t>=7&&n<=13?1:0,
   prop(d){
     if(food===2){
       const cx=65-Math.round(t*.75),cy=31-Math.round(t*.6)
       d.rr(cx-4,cy,cx+4,cy+6,ink,2)
       d.rr(cx-3,cy+1,cx+3,cy+5,'66b8a0')
       d.box(cx-2,cy+1,cx,cy+4,'dff5c9')
       d.el(cx,cy,4,1,ink)
       d.bars('fff3c2',cx-3,cy,cx+3)
       d.bars('995135',cx-2,cy,cx+2)
       return
     }
     if(food===1){
       d.line('344359',x,y,hx,hy)
       d.line('a1d5bd',x+1,y,hx+1,hy)
       d.el(x,y,3,1,'344359')
       d.bars('a1d5bd',x-2,y,x+2)
       if(n>=2&&n<=11)d.bars('ffd54e',x-2,y-1,x+2)
       return
     }
     if(n>=2&&n<=11){
       if(food===3){
         d.el(x,y,3,2,'aa572d')
         d.el(x,y-1,3,2,'ffda85')
         d.bars('fff4ba',x-1,y-3,x+1)
       }else{
         d.line('b35b2e',x,y,x,y+3,x+2,y+5)
         d.line('ffdf80',x+1,y,x+1,y+3,x+3,y+5)
       }
     }
     d.line('623032',x,y,hx,hy+2)
     d.line('79302e',x+1,y-1,hx+2,hy+1)
   }
 })
}
module.exports=function backDiner(k,action,n,food=0){
 if(action==='press')return press(k,n)
 if(action==='menu')return menu(k,n)
 if(action==='eat')return eat(k,n,food)
 throw new RangeError('Unknown rear dining action '+action)
}


