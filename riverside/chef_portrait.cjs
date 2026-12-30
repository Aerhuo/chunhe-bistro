'use strict'
// 25x26 px. The collar always meets the same point under the jaw.
// Tilted cuff, dark chestnut hair and the same warm face ramp as the server.
const px=require('../art/pixels.cjs')
const pal={
 K:'2a2031',D:'352332',A:'482837',B:'6d3940',C:'945048',H:'b86b51',
 k:'914337',a:'d47354',b:'ee9667',c:'ffb981',f:'ffd09c',h:'ffe2af',r:'f58a69',
 w:'fffbe4',v:'fff1cd',s:'f3d5ab',t:'d6a37f',u:'986153',e:'522334',m:'b65443'
}
const cap=[
 '.........KKKKKK..........',
 '.....KKKKwwwwwwK.KKK.....',
 '...KKwwwvwwwwwwvKvvvKK...',
 '..KwwwwwwwwwwwwwvvvvvsK..',
 '.KwwwwwvvwwwwwwwvvvvvvsK.',
 '.KwwwwwvvwwwwwvvvsvvvssK.',
 '.KwwvvvsvwwwwvvvssvvsssK.',
 '.KvvvvvswwwwvvvssvvvssK..',
 '..KvvvsvvvvvvssssssstK...',
 '...KvvvwwwwwwwwwvvssK....',
 '...KwwwwwwvvvvvvvvssK....',
 '...KvvvvvvvvvvvsssstK....',
 '...KttsssssssttuKKKK.....'
]
function hat(d){
 d.pic(0,0,cap.join('/'),pal)
 d.bars(pal.K,4,12,14)
 d.bars(pal.t,4,11,6)
 d.bars('aa3c36',16,10,18)
 d.p(16,10,'ef6d37')
}
function face(d,front,blink,reading,lookUp){
 const {box,rr,p,bars,line}=d
 const {K,D,A,B,C,k,a,b,c,f,h,r,e,m}=pal
 // Crop hair and temple around one ear, preserving the jaw bevel.
 rr(3,7,22,21,K,4);rr(4,8,21,20,A,3)
 rr(3,10,18,24,k,4);rr(4,11,17,23,b,3)
 rr(4,12,16,22,c,3);rr(5,13,14,21,f,2)
 bars(a,6,23,8,9,24,14,16,21,17)
 bars(b,4,13,15,6,14,8,13,14,16)
 bars(A,3,12,6,3,13,4,14,12,21,15,13,20,17,14,21,17,15,21,18,16,19)
 bars(B,16,12,19,16,13,17,19,14,21,19,15,20,18,20,20)
 bars(C,16,12,17,20,14,20)
 p(16,15,A);p(5,13,B)
 rr(17,16,21,21,k,2);rr(18,16,21,20,c,1)
 bars(a,19,18,20,19,19,19);p(19,17,h);p(18,20,b)
 // A pair of low brows, eyes with no alternating white pinpoints.
 bars(A,4,15,6,7,16,7,10,16,11,12,15,15)
 bars(B,5,15,7,12,15,14)
 const u=reading?1:0, y=17+Number(reading)
 for(const v of [5+u,12+u]){
   if(blink)bars(e,v-1,y+1,v+1)
   else{bars(e,v-1,y,v+1);p(v,y+1,D);p(v-1,y+1,A);if(lookUp)p(v-1,y,c)}
 }
 bars(r,5,19,6,13,19,15)
 bars(b,8,18,9);bars(a,8,19,9);p(8,18,h)
 // Two tapered halves instead of a single black stripe across the mouth.
 bars(A,7,20,8,10,20,12,6,21,8,9,21,13)
 bars(B,6,21,7,10,20,11,14,21,14);p(5,22,k)
 bars(m,8,22,10);bars(c,9,23,12)
 if(front){
   rr(2,12,22,24,k,4);rr(3,12,21,23,b,4)
   rr(5,12,19,23,c,3);rr(6,13,18,21,f,3)
   for(const s of [-1,1]){
     const x=12+4*s
     bars(A,x-1,15,x+1);p(x-2*s,16,A)
     bars(e,x-1,17,x+1);p(x,18,D);p(x-1,18,A)
     bars(r,x-1,19,x+1)
     bars(A,x-1,21,x+1);p(x-2*s,20,B);p(x-s,20,A);p(x-2*s,21,A)
     bars(B,x-1,12,x+1)
   }
   bars(a,11,19,12);bars(A,11,20,13);bars(m,11,22,13)
 }
}
function rear(d,straight){
 const {K,A,B,C,D,k,b,c,a}=pal
 d.rr(3,9,22,23,K,4);d.rr(4,10,21,22,A,4)
 d.rr(4,14,21,22,D,3)
 d.bars(A,4,14,20,5,15,21,6,16,14,10,17,12,15,16,19,19,17,20,5,18,7)
 d.bars(B,4,13,7,10,13,16,9,14,11,15,14,18,19,13,20,7,15,8)
 d.bars(C,11,13,13,17,14,18)
 d.bars(k,7,23,16);d.bars(a,8,23,13);d.bars(D,9,22,11,13,22,14)
 for(const x of straight?[2,19]:[2]){
   d.rr(x,16,x+4,21,K,1);d.rr(x+1,16,x+3,20,b)
   d.bars(c,x+1,17,x+2);d.p(x+2,19,k)
 }
}
function profile(d){
 rear(d,false)
 d.rr(2,13,12,22,pal.k,2)
 d.rr(3,14,11,21,pal.c,2)
 d.bars(pal.f,3,16,9,3,17,9,3,18,10,4,19,9)
 d.bars(pal.A,4,14,7,4,15,5,3,20,7,5,21,8)
 d.bars(pal.B,5,15,7,4,21,5)
 d.bars(pal.e,4,17,6,4,18,5)
 d.rr(10,16,14,21,pal.k)
 d.rr(11,17,13,20,pal.b)
 d.p(12,18,pal.a)
 d.bars(pal.r,6,19,8)
 d.bars(pal.a,3,18,3,4,22,6)
 d.bars(pal.A,8,13,14,9,14,13,10,15,12)
}
function portrait(view='front',blink=false,reading=false,up=false){
 const d=px(25,26)
 if(view==='profile')profile(d)
 else if(view==='back'||view==='away')rear(d,view==='away')
 else face(d,view==='straight',blink,reading,up)
 hat(d)
 return d
}
module.exports=portrait
