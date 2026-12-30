'use strict'
const px=require('../art/pixels.cjs')
const {arm}=require('./diners.cjs')
const assert=require('node:assert/strict')
const {board,trayFoot}=require('./waitress_art.cjs')
const ink='362336'
// Coordinates from the meal centre, reflected with the guest's chair.
const socket=[18,2]
const tip=[socket[0]-20,socket[1]-9-6]
assert(socket[0]-3>board().w-1-trayFoot[0])
for(const [dx,dy] of [[-3,0],[3,0],[-1,1],[1,1],[-1,-1],[1,-1]]){
 const u=(socket[0]+dx)/2,v=socket[1]+dy
 assert(Math.abs(v+u)<13&&Math.abs(v-u)<13)
}
function button(frame){
 const d=px(23,20),x=11,y=17
 const down=frame>=1&&frame<=3, lit=frame!==0
 d.el(x,y,4,1,'9b4b30')
 d.bars(ink,x-3,y-1,x+3,x-2,y,x+2)
 d.bars(lit?'ff492c':'247470',x-2,y-1,x+2)
 if(lit)d.bars('ffba31',x-2,y,x+2)
 d.p(x-1,y-1,lit?'fff892':'a1e7c8')
 d.rr(x-3,y-4,x+3,y-2,ink,1)
 d.bars(ink,x-1,y-5,x+1,x-1,y-6+Number(down),x+1)
 d.bars('d16c22',x-1,y-4,x+1,x-2,y-3,x+2)
 d.bars('ffca57',x-1,y-4,x,x-2,y-3,x)
 d.p(x-1,y-4,'fff8bc')
 if(frame>=2&&frame<=11){
   const k=frame<5?0:frame<9?1:2
   for(const s of [-1,1]){
     const a=x+s*(5+k)
     // Outline the short sound marks against the light wood grain.
     d.line(ink,a,y-3,a+s*3,y-3)
     d.line('ffffbd',a,y-4,a+s*3,y-4)
     d.line(ink,a,y-6,a+s*2,y-8)
     d.line('fff681',a,y-7,a+s*2,y-9)
   }
 }
 return d
}
// The forefinger touches the plunger on frame 6. No scaling of the hand.
const taps=[[50,45],[51,44],[52,43],[51,41],[48,43],[46,45],[46,47],[46,47],[46,46],[48,44],[51,43],[51,44],[50,45]]
function press(k,n){
 const d=px(96,72)
 arm(d,k,45,39,45,42,44,44)
 const [x,y]=taps[n]
 arm(d,k,54,39,55,44+Math.sign(y-45),x,y)
 if(n>=5&&n<=8){d.bars(ink,x-1,y+3,x+1);d.bars('ffc588',x-1,y+2,x+1)}
 return d
}
assert(taps[6][0]===48+tip[0]&&taps[6][1]+3===62+tip[1]+1)
// A compact order book drawn over the existing armless standing pose.
function write(n,body){
 const d=px(96,72)
 d.blit(body.sprite,48+body.dx,62+body.dy)
 const pose=[0,1,2,3,4,5,6,7,6,5,4,5,6,7,6,5,4,3,2,1,0][n]
 const [hx,hy0,ex,ey0]=[[42,57,40,51],[44,54,40,50],[47,51,40,49],[50,49,41,49],
   [52,47,42,49],[53,48,42,49],[54,47,42,49],[55,48,42,49]][pose]
 const hy=hy0-11,ey=ey0-11
 const b=58+Math.max(0,4-pose),y=35+Math.max(0,4-pose)*2
 const segment=(a,v,c,w,r,color)=>{
   const length=Math.max(Math.abs(c-a),Math.abs(w-v),1)
   for(let i=0;i<=length;i++)d.el(Math.round(a+(c-a)*i/length),Math.round(v+(w-v)*i/length),r,r,color)
 }
 for(const [r,c] of [[3,ink],[2,'ac3432'],[1,'df4d3c']])segment(56,33,b,y+3,r,c)
 d.rr(b-2,y+1,b+3,y+5,ink);d.rr(b-1,y+2,b+2,y+4,'f6a369')
 d.poly(ink,b-5,y-3,b+4,y-2,b+2,y+5,b-7,y+4)
 d.poly('fff0c0',b-4,y-2,b+3,y-1,b+1,y+3,b-6,y+3)
 d.bars('ca925d',b-3,y,b+1,b-3,y+2,b)
 d.bars('a83730',b-3,y-2,b-1)
 for(const [r,c] of [[4,ink],[3,'a83135'],[2,'df493c']]){
   segment(42,32,ex,ey,r,c);segment(ex,ey,hx-2,hy,r-1,c)
 }
 d.line('ff8561',41,30,40,33)
 d.line(ink,hx-2,hy-5,hx+3,hy)
 d.line('ffb849',hx-2,hy-4,hx,hy-2)
 d.rr(hx-2,hy-2,hx+2,hy+2,ink)
 d.rr(hx-1,hy-1,hx+1,hy+1,'f59f65')
 d.bars('ffdeb0',hx-1,hy-1,hx+1)
 return d
}
function register(add,images,tint){
 for(let i=0;i<=12;i++){
   add('deskBell'+i,button(i),11,17)
   for(let k=0;k<6;k++){
     const q=press(k%3,i)
     add('g'+k+'_press_'+i,k<3?q:tint(q,k),48,62)
   }
 }
 for(let i=0;i<21;i++)add('s0_record_'+i,write(i,images.s0_tableServe_25),48,62)
}
module.exports={register,socket,press,button,write}
