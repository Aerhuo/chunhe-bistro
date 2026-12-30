'use strict'
const pixels=require('../art/pixels.cjs')

// H. Soft Japanese isometric cafe. The room is fixed and the serving pair
// uses a short bob, a long face and a round yellow-capped customer.
module.exports=function draw(n=0){
 const d=pixels(240,168),{box,rr,p,line,poly,el}=d
 const ink='6a4050',deep='7a4851',floor='f4c58d',floor2='f8dca8',mint='9dd5c4',jade='4e9d86',coral='e78073',cream='fff1ca',skin='ffd0a3',skin2='f3ae88'
 d.a.fill(0xf7e6c9)
 box(0,0,239,167,'f7e6c9')
 for(let y=0;y<168;y+=8) line('f2d4ac',0,y,239,y)
 const pt=(u,v,z=0)=>[120+u-v,52+Math.round((u+v)/2)-z]
 const plane=(u,v,w,h,z,c)=>poly(c,...pt(u,v,z),...pt(u+w,v,z),...pt(u+w,v+h,z),...pt(u,v+h,z))
 const block=(u,v,w,h,z,k,top,sideA,sideB)=>{
   const q=z+k
   poly(sideA,...pt(u,v+h,q),...pt(u+w,v+h,q),...pt(u+w,v+h,z),...pt(u,v+h,z))
   poly(sideB,...pt(u+w,v,q),...pt(u+w,v+h,q),...pt(u+w,v+h,z),...pt(u+w,v,z))
   plane(u,v,w,h,q,top)
 }
 // room and floor
 plane(0,0,112,112,-6,'b7ded0');block(0,0,112,112,-6,6,floor,'ca8365','b86b5d')
 for(let i=0;i<112;i+=8)for(let j=0;j<112;j+=8)plane(i,j,7,7,0,(i+j)%24===0?'f8d6a0':floor2)
 // wall and window
 box(0,0,239,43,'d9f2df');box(0,40,239,44,'f0b984');box(0,43,239,46,deep)
 box(23,7,98,35,'a8d9d2');box(25,9,96,33,'d8f2de')
 for(let x=31;x<96;x+=16)box(x,9,x+2,33,coral)
 for(let x=28;x<96;x+=17)line('f4faf0',x,13,x+10,13,x+10,27)
 box(143,8,211,35,'f2c2a1');box(146,11,208,32,'fff0c8')
 for(let x=151;x<205;x+=12)box(x,14,x+3,22,mint)
 // shelf and lamps
 box(0,45,239,49,ink);box(0,49,239,52,coral)
 for(let x=10;x<230;x+=20){rr(x,24,x+6,34,ink,2);box(x+1,26,x+5,33,(x%40?'f3a85c':'f7d67f'))}
 // counter at rear
 block(2,5,36,17,5,9,'f7d49a','c46a5a','a85655')
 for(let x=8;x<37;x+=8){rr(x,18,x+5,25,deep,1);box(x+1,19,x+4,23,mint)}
 // tables and stools
 function table(cx,cy,w=34){
   el(cx,cy+8,w,4,'9e5a54');box(cx-w,cy,cx+w,cy+5,deep);box(cx-w+2,cy+1,cx+w-2,cy+3,'eeb475');line('fff0bf',cx-w+4,cy+2,cx+w-4,cy+2)
   box(cx-2,cy+5,cx+2,cy+22,deep);box(cx-13,cy+21,cx+13,cy+24,ink)
 }
 table(171,104,35);table(70,103,25)
 for(const [x,y] of [[144,126],[201,126],[48,125],[92,125]]){el(x,y+8,12,3,'a75d58');box(x-7,y,x+7,y+5,coral);box(x-3,y+5,x+3,y+17,deep)}
 // plants
 function plant(x,y){
   rr(x-6,y-6,x+6,y+5,coral,2);box(x-4,y-4,x+4,y+3,'f09a82')
   for(const [dx,dy] of [[-8,-16],[-2,-20],[5,-15],[10,-9],[-11,-9]])el(x+dx,y+dy,5,3,jade)
 }
 plant(21,126);plant(222,126)
 // right seated customer, clearly rounder than server
 const cx=171,cy=91
 el(cx,138,15,3,'b67167')
 box(cx-12,112,cx+12,130,ink);rr(cx-10,113,cx+10,128,'d77b72',3);box(cx-6,116,cx+6,126,'f5a56e')
 rr(cx-13,72,cx+13,99,ink,7);rr(cx-10,74,cx+10,98,skin2,6);rr(cx-14,66,cx+14,78,ink,5);rr(cx-12,67,cx+12,75,'e8ae5f',4);box(cx-10,74,cx+10,78,'d78d4f')
 line('b65c54',cx-8,84,cx-5,84,cx-2,85);line('b65c54',cx+5,84,cx+8,84)
 rr(cx-7,83,cx-3,87,ink,1);rr(cx+3,83,cx+7,87,ink,1);p(cx-5,84,cream);p(cx+5,84,cream)
 line('c76c62',cx,87,cx+1,91);line('c3434f',cx-3,94,cx,95,cx+3,94)
 // serving pair
 const k=Math.min(1,n/4), x=Math.round(75+36*k), y=128-Math.round(4*Math.sin(Math.min(1,n/10)*Math.PI))
 el(x,140,14,3,'a6655f')
 box(x-9,y-25,x+9,y+1,ink);rr(x-8,y-24,x+8,y-1,'5f9d82',4);rr(x-4,y-21,x+5,y-3,'f3d8b2',2)
 box(x-10,y-3,x-2,y+9,ink);box(x+2,y-3,x+10,y+9,ink);box(x-9,y+8,x-1,y+12,'7b4d57');box(x+2,y+8,x+11,y+12,'7b4d57')
 // short bob and side part, deliberately unlike the round-capped customer
 rr(x-12,y-54,x+12,y-31,ink,6);rr(x-10,y-52,x+10,y-33,'b96567',5);box(x-12,y-45,x-8,y-30,'b96567');box(x+8,y-45,x+12,y-32,'b96567')
 rr(x-7,y-45,x+8,y-30,skin,3);line('f0a87f',x-5,y-35,x-2,y-34,x+2,y-35)
 box(x-4,y-40,x-2,y-37,ink);box(x+4,y-40,x+6,y-37,ink);p(x-3,y-39,cream);p(x+5,y-39,cream)
 line('d37e6f',x+1,y-37,x+3,y-35);line('c3434f',x-2,y-33,x+3,y-33)
 // flower pin
 el(x-8,y-49,3,3,'fff0bf');p(x-8,y-49,coral)
 // arms and tray
 const lowering=n>=4&&n<=10, reach=lowering?Math.round((n-4)/6*12):0
 const handX=x+16+reach, handY=y-22+Math.round(reach*.35)
 line(ink,x+7,y-20,x+12,y-13,handX,handY);line('f2c19b',x+8,y-19,x+12,y-14,handX,handY)
 line(ink,x-6,y-19,x-12,y-11,x-14,y-7);line('f2c19b',x-6,y-18,x-12,y-11,x-14,y-7)
 if(n<10){rr(handX-14,handY-4,handX+14,handY+1,ink,1);box(handX-12,handY-3,handX+12,handY-2,'f7d49a');el(handX,handY-5,9,2,'c85d55');el(handX,handY-6,7,1,'fff0bf')}
 if(n>=9){el(171,92,10,2,'a75d58');rr(161,82,181,91,ink,2);box(163,83,179,88,'f5c984');el(171,84,7,2,'c85d55');el(171,82,5,1,'fff0bf')}
 if(n>=10){line('f2c19b',x+7,y-20,x+12,y-16,x+14,y-8);line(ink,x+6,y-19,x+11,y-15,x+14,y-8)}
 // steam
 if(n>=8)for(const dx of [-4,3])line('fff2d0',171+dx,80,169+dx,76,171+dx,72)
 return d
}
