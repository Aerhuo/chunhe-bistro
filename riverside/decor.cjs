'use strict'
const px=require('../art/pixels.cjs')

// The rim in front of the stem is drawn last. Baseline is the tip of the foot.
function pot(d,x,y,tea){
 const [i,s,m,l,a]=tea?['t0','t1','t3','t5','t7']:['w0','w2','w4','f6','w8']
 const {el,box,bars,p}=d
 el(x,y-2,8,2,i);el(x,y-3,8,2,s)
 for(let k=0;k<=8;k++){
   const r=8+Math.floor(k/3),b=y-2-k
   box(x-r,b,x+r,b,i);box(x-r+1,b,x+r-1,b,s)
   box(x-r+2,b,x+r-4,b,m);box(x-r+3,b,x-r+5,b,l)
 }
 el(x,y-10,11,3,i);el(x,y-11,11,3,s)
 el(x,y-12,11,3,i);el(x,y-12,10,2,l);el(x,y-12,8,1,'h1')
 bars('c6',x-8,y-13,x-5,x-9,y-12,x-9)
 p(x-5,y-3,l)
 if(tea){
   bars('t5',x-4,y-3,x+3)
   d.pic(x-3,y-7,'..a.a../.ababa./..aba../...a...',{a:'t7',b:'t2'})
 }else{
   bars('w3',x-6,y-6,x+6,x-5,y-3,x+6)
   bars('f7',x-6,y-5,x+4,x-3,y-2,x+2)
 }
 return ()=>{bars(m,x-9,y-9,x+7,x-7,y-8,x+4);bars(l,x-8,y-10,x+7,x-8,y-9,x-3);bars(a,x-7,y-10,x-4)}
}
function orange(){
 const d=px(44,55),{box,line,p,el,pic,poly}=d,rim=pot(d,22,54,false)
 poly('h1',19,42,20,35,16,30,11,27,14,26,19,29,22,33,31,23,33,25,24,35,24,42)
 line('h4',21,41,22,33,30,26)
 line('w4',20,41,21,35,16,29,12,27)
 p(20,39,'f5')
 rim()
 const clumps=[[9,20,7,7],[15,12,10,8],[23,10,9,7],[32,15,8,7],[32,23,9,6],[24,26,7,6],[15,25,7,6]]
 for(const [x,y,u,v] of clumps)el(x,y,u,v,'g0')
 for(const [x,y,u,v] of clumps){
   el(x,y,u-1,v-1,'g1');el(x-1,y-2,u-2,v-3,'g2')
 }
 const leaf='..hhh../.hhaaab/hhaaabb/.aaabb./.bbb...'
 const inks=[['g4','g3','g2'],['g5','g4','g2'],['g6','g5','g3'],['g7','g6','g4']]
 for(const [x,y,c,f] of [[5,21,0,0],[10,25,1,1],[16,22,0,0],[21,27,0,1],[25,24,0,1],
 [31,24,1,0],[35,19,0,0],[28,19,1,1],[23,20,2,0],[14,17,1,1],[11,13,0,0],
 [2,17,2,0],[5,12,3,0],[10,7,2,0],[14,5,3,1],[18,2,3,0],[25,4,2,1],[30,8,1,1],
 [34,11,2,1],[29,12,2,0],[24,9,1,1],[18,11,2,0],[12,13,3,0],[20,16,2,1],[9,19,1,1]]){
   const [h,a,b]=inks[c];pic(x,y,leaf,{h,a,b},f)
 }
 for(const [x,y] of [[10,20],[18,10],[20,25],[29,16],[34,23]]){
   pic(x-3,y-4,'.gg..../..dbb../.brroo./brwffro/brfffro/.broor./..bbb..',{g:'g6',d:'g1',b:'w2',r:'r4',f:'w6',w:'c6',o:'w3'})
 }
 return d
}
function bamboo(){
 const d=px(38,50),{line,box,pic}=d,rim=pot(d,19,49,true)
 for(const [x,y,u] of [[16,10,11],[21,4,23],[19,16,28]]){
   for(let j=37;j>=y;j--){
     const xx=x+Math.round((u-x)*(37-j)/(37-y))
     box(xx-1,j,xx+1,j,'g1');box(xx-1,j,xx,j,j%8===5?'g2':'g4')
     if(j%8<4)d.p(xx-1,j,'g6')
     if(j%8===6)box(xx-2,j,xx+1,j,'g3')
   }
 }
 function frond(x,y,u,v,k){
   const flip=x>u
   line('g1',x,y,u,v)
   const c={b:'g1',d:'g2',a:k?'g4':'g3',h:k?'g6':'g5',l:k?'g7':'g6'}
   pic(u-(flip?7:3),v-3,'........ll./.....llhh../....hhhab../...aabdhhaa/..aahhbbdab/.bahhahb..a/bbadahhb.../..ab.ahab../..db..adb../..b....ab../.......d...',c,flip)
 }
 frond(22,10,16,4,1);frond(22,13,27,7,1)
 frond(13,18,8,12,1);frond(15,22,17,14,0)
 frond(24,22,29,16,0);frond(15,30,9,23,0)
 frond(21,32,30,26,1);frond(18,37,12,30,1)
 rim()
 return d
}
function flowers(){
 const d=px(28,24),{el,rr,box,line,pic}=d
 rr(7,12,20,23,'t0',4);rr(8,12,19,22,'t3',3)
 rr(9,13,17,21,'t5',3);box(10,15,11,19,'t7')
 el(13,12,6,2,'t1');el(13,11,6,2,'c7');el(13,11,4,1,'t1')
 for(const [x,y] of [[3,6],[7,10],[16,6],[21,9],[23,4],[12,3]]){
   line('g2',13,11,x,y);pic(x-2,y-2,'.aa../aaaab/.abb./..b..',{a:'g5',b:'g3'},x>13)
 }
 for(const [x,y,c] of [[9,5,1],[16,3,0],[20,7,1],[6,10,0],[13,8,0],[16,11,1]]){
   pic(x-2,y-2,'.aa../aaaab/.awab/baab./.bb..',{a:c?'r5':'c8',b:c?'r3':'c3',w:c?'w8':'w5'})
 }
 return d
}
function lantern(n=0){
 const d=px(26,40),{el,rr,box,bars,pic,line}=d
 const s=[0,1,2,1,0,-1,-2,-1][n&7]
 box(12,0,13,5,'k1');rr(7,3,18,7,'k0');box(8,4,17,5,'w4');bars('w7',9,4,13)
 rr(7,25,18,29,'k0');box(8,27,17,28,'w4');bars('w7',9,28,13)
 for(const [x,y,a,b,c] of [[13,16,11,11,'r0'],[13,16,10,10,'r2'],[11,16,8,10,'r3'],[10,15,6,9,'r4'],[8,13,4,6,'r5']])el(x,y,a,b,c)
 for(const y of [9,12,15,18,21,24]){
   const w=y===9||y===24?6:9
   bars('r2',13-w,y,13+w);bars('r3',13-w,y,11);bars('r6',14-w,y-1,16-w)
 }
 pic(7,10,'.a...aaaaaa./..a........./.....aaaaa../aaaa.a...a../..a..aaaaa../.a........../aaa..aaaaaa./.a.a.a.a..a./.a...aaaaaa./.a...a.a..a./.a...aaaaaa.',{a:'fffad9'})
 line('w7',13,29,13,32);el(13,31,2,1,'w3');el(12,31,1,1,'w7')
 for(let i=-2;i<=2;i++)line(i>0?'r1':i===-1?'r5':'r3',13,32,13+s+i,38-Math.abs(i))
 return d
}
function cat(n=0){
 const d=px(30,18),{el,pic,box,bars,line,p}=d
 const lift=[0,0,1,2,3,3,2,1,0,0,0,0,0,0,0,0][n&15]
 const rise=(n&15)>7?1:0
 el(17,10,9,5+rise,'k1');el(17,10,8,4+rise,'b5')
 el(15,9,6,3+rise,'b7');el(20,9,4,3+rise,'w5');bars('w3',18,7,19,21,7,21)
 for(let i=0;i<10;i++){
   const x=19+i,y=14-Math.round((1+lift)*i*i/80)
   el(x,y,1,2,'k1')
 }
 for(let i=0;i<10;i++){
   const x=19+i,y=14-Math.round((1+lift)*i*i/80)
   el(x,y,1,1,i>7?'c7':i%4===1?'w3':'w5')
 }
 pic(1,2,'.xx.........xx./.xox.......xox./.xpooxxxxxoopx./.xpoooowwwoppX./.xoooowwwwooox./xoooowwwwwwooox/xoowwwwwwwwwwox/xwwwwwwwwwwwwwx/xwwwwwwpwwwwwwx/.xwwwwewewwwwx./..xbbwwwwbbbx../.xwwxxxxxwwwxx./.xwbx...xwbx.../..xx.....xx....',{x:'k1',X:'k1',e:'s2',w:'b7',b:'b5',o:'w5',p:'v4'})
 for(let x of [5,11]){
   if((n&15)===12||(n&15)===13){box(x,8,x+1,10,'k0');p(x,8,'c8')}
   else line('k1',x-1,8,x,9,x+1,8)
 }
 return d
}
module.exports={orange,lantern,cat,bamboo,flowers}
