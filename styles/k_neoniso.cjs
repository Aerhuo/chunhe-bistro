'use strict'
// K · 霓虹夜市等距。A complete opaque 240×168 scene for a 16-frame serving
// study. The floor, furniture and characters share one 2:1 diamond grid.
const pixels=require('../art/pixels.cjs')
const clamp=n=>Math.max(0,Math.min(15,n|0))

module.exports=function draw(n=0){
 n=clamp(n)
 const d=pixels(240,168),{box,rr,p,line,poly,el,bars,dots}=d
 const ink='11182e',deep='192642',navy='24375d',blue='315d89',teal='278b8a'
 const cyan='53d3c1',coral='ef6b66',rose='b94d61',amber='ffbd5b',cream='ffe6aa',skin='e99b75',skin2='ffc19a'
 const wood='704052',wood2='a05252',floor='b6615d',dark='472e4a'
 const pt=(u,v,z=0)=>[120+u-v,63+Math.floor((u+v)/2)-z]
 const plane=(u,v,w,h,z,c)=>poly(c,...pt(u,v,z),...pt(u+w,v,z),...pt(u+w,v+h,z),...pt(u,v+h,z))
 const wall=(side,a,b,z,t,c,off=0)=>{
   const q=(s,k)=>side<0?pt(off,s,k):pt(s,off,k)
   poly(c,...q(a,z),...q(b,z),...q(b,t),...q(a,t))
 }
 const block=(u,v,w,h,z,k,top,front,side)=>{
   const q=z+k
   poly(front,...pt(u,v+h,q),...pt(u+w,v+h,q),...pt(u+w,v+h,z),...pt(u,v+h,z))
   poly(side,...pt(u+w,v,q),...pt(u+w,v+h,q),...pt(u+w,v+h,z),...pt(u+w,v,z))
   plane(u,v,w,h,q,top)
 }
 // Deep indigo night and a small scatter of rain reflections.
 box(0,0,239,167,ink)
 for(let i=0;i<92;i++){
   const x=(i*47+19)%239,y=(i*31+i*i*3)%56
   box(x,y,x+(i%4===0?1:0),y+(i%3===0?1:0),i%5===0?'cyan':'31506f')
 }
 // Two walls, their tiled light and a glowing street window.
 wall(-1,4,110,6,53,'1b3152',3);wall(1,4,110,6,53,'182947',3)
 for(let i=10;i<108;i+=12){wall(-1,i,i+7,10,11,'29466c',3);wall(1,i,i+7,10,11,'24385e',3)}
 wall(-1,13,99,45,48,'d95e62',3);wall(1,13,99,45,48,'b94d61',3)
 wall(-1,13,99,44,46,'ef806b',4);wall(1,13,99,44,46,'e36765',4)
 wall(-1,5,108,50,53,'121b34',2);wall(1,5,108,50,53,'10182f',2)
 // window and neon reflections
 wall(-1,25,86,16,44,'152c52',4);wall(-1,27,84,18,42,'2b6580',4)
 wall(-1,29,82,20,40,'183d68',4)
 for(const x of [36,49,63,76]){wall(-1,x,x+1,18,41,'51c9be',4);wall(-1,x+2,x+3,18,37,'ef6b66',4)}
 wall(-1,30,80,39,41,'ffbb63',4)
 // Counter and ceiling light.
 block(14,7,80,18,46,8,'e58a58','633b50','472e4a')
 plane(18,9,72,15,54,'ffc16c')
 block(22,12,16,11,54,2,'35566f','203954','1b2e4c')
 block(52,12,16,11,54,2,'2b7080','203954','1b2e4c')
 for(const x of [25,31,55,61]){el(x,19,2,2,coral);p(x,18,cream)}
 // The 2:1 floor, with blue-teal reflected strips and coral grout.
 block(0,0,108,108,0,6,floor,'784153','422e47')
 for(let i=0;i<108;i+=9){
   plane(i,0,8,108,6,i%18===0?'c76c60':i%18===9?'a7585d':'b9615d')
   line('d27a66',...pt(i,0,7),...pt(i,108,7))
 }
 for(let i=9;i<108;i+=18)plane(i,8,6,92,7,'296a75')
 // Neon wall strips painted on floor.
 plane(6,12,30,2,8,'ef6b66');plane(80,16,22,2,8,'53d3c1')
 plane(8,13,26,1,9,'ffb95c');plane(82,17,18,1,9,'95f0c9')
 // lamp over the table
 wall(-1,48,66,42,65,'171d38',5)
 wall(-1,54,60,42,67,'ffbd5b',5)
 const lamp=pt(57,45,67); poly(coral,lamp[0]-8,lamp[1],lamp[0]+8,lamp[1],lamp[0]+4,lamp[1]+7,lamp[0]-4,lamp[1]+7)
 box(lamp[0]-2,lamp[1]+1,lamp[0]+2,lamp[1]+4,cream)
 // Table at the right front.
 block(62,55,32,24,8,8,'d37a55','65364b','472d49')
 plane(62,55,32,24,16,'ffc86f')
 line('f9a25e',...pt(66,59,17),...pt(90,59,17));line('f9a25e',...pt(66,75,17),...pt(90,75,17))
 block(70,63,18,10,16,2,'ef6b66','9d4658','6b3950')
 for(const [u,v] of [[66,60],[91,60],[66,76],[91,76]]){const q=pt(u,v,8);box(q[0]-2,q[1],q[0]+2,q[1]+16,dark);box(q[0]-1,q[1]+2,q[0]+1,q[1]+15,wood2)}
 // Small bowls and condiment jars.
 const bowl=(u,v,hot=false)=>{
   const q=pt(u,v,19);el(q[0],q[1],7,2,ink);el(q[0],q[1]-1,6,1,hot?coral:'2f8e8a');box(q[0]-4,q[1]-2,q[0]+4,q[1]-1,cream)
   if(hot){box(q[0]-1,q[1]-2,q[0]+2,q[1]-2,amber);for(let j=0;j<3;j++)line(cream,q[0]-2+j*2,q[1]-4,q[0]-3+j*2,q[1]-9)}
 }
 bowl(77,67,true);bowl(92,73,false)
 // Customer, clearly round and curly-haired.
 const cx=150,cy=103
 el(cx,cy+17,16,3,'1b213c')
 // seated body, scarf and arms
 poly(ink,cx-11,cy-5,cx+10,cy-5,cx+15,cy+15,cx-14,cy+15)
 poly('315d89',cx-9,cy-4,cx+8,cy-4,cx+11,cy+13,cx-11,cy+13)
 poly(coral,cx-7,cy-4,cx+5,cy-4,cx+8,cy+2,cx-8,cy+2)
 // face
 rr(cx-10,cy-25,cx+10,cy-6,ink,5);rr(cx-8,cy-23,cx+8,cy-8,skin2,4)
 el(cx-11,cy-16,4,5,'5a3451');el(cx+11,cy-16,4,5,'5a3451')
 el(cx-8,cy-25,5,5,'5a3451');el(cx,cy-27,5,5,'5a3451');el(cx+8,cy-25,5,5,'5a3451')
 box(cx-6,cy-17,cx-4,cy-14,ink);box(cx+4,cy-17,cx+6,cy-14,ink)
 p(cx-5,cy-16,cream);p(cx+5,cy-16,cream);line('d65b68',cx-3,cy-10,cx,cy-9,cx+3,cy-10)
 p(cx-10,cy-11,'ef8a86');p(cx+10,cy-11,'ef8a86')
 // Customer's hand and cup.
 line(ink,cx-12,cy+2,cx-5,cy+7,cx+1,cy+5);line('e99b75',cx-11,cy+2,cx-5,cy+6,cx,cy+5)
 el(cx+6,cy+7,4,2,ink);el(cx+6,cy+6,3,1,'53d3c1')
 // Server moves in, then bends and retracts after release.
 const route=[[45,120],[51,118],[58,115],[64,112],[70,109],[75,106],[79,104],[81,103],[81,103],[81,103],[81,103],[79,104],[76,106],[72,109],[67,112],[64,114]]
 const [sx,sy]=route[n]
 el(sx,sy+17,10,3,'1b1b35')
 // legs and bright shoes
 const stride=n<10?Math.sin(n*.9):Math.sin((n-10)*.8)
 poly(ink,sx-7,sy+5,sx-1,sy+5,sx-3+stride*2,sy+16,sx-9+stride*2,sy+16)
 poly(ink,sx+1,sy+5,sx+7,sy+5,sx+10-stride*2,sy+16,sx+4-stride*2,sy+16)
 box(sx-11+Math.round(stride*2),sy+15,sx-3+Math.round(stride*2),sy+18,ink)
 box(sx+4-Math.round(stride*2),sy+15,sx+12-Math.round(stride*2),sy+18,teal)
 // Jade apron and coral sash.
 poly(ink,sx-10,sy-9,sx+9,sy-9,sx+12,sy+8,sx-12,sy+8)
 poly('278b8a',sx-8,sy-8,sx+7,sy-8,sx+9,sy+6,sx-9,sy+6)
 line('9cf0c2',sx-6,sy-7,sx-5,sy+6);line('9cf0c2',sx+5,sy-7,sx+4,sy+6)
 line(coral,sx-8,sy+2,sx+8,sy+2)
 // Long side-part face, intentionally unlike the round customer.
 rr(sx-8,sy-31,sx+8,sy-13,ink,4);rr(sx-6,sy-29,sx+6,sy-15,skin,3)
 poly('43263d',sx-9,sy-27,sx-1,sy-34,sx+8,sy-30,sx+9,sy-22,sx+3,sy-27,sx-2,sy-25,sx-7,sy-20)
 line('6b3e5b',sx-4,sy-30,sx+4,sy-32);box(sx-5,sy-23,sx-3,sy-21,ink);box(sx+3,sy-23,sx+5,sy-21,ink)
 p(sx-4,sy-22,cream);p(sx+4,sy-22,cream);p(sx-1,sy-18,coral);line('d65b68',sx-3,sy-16,sx,sy-15,sx+3,sy-16)
 // Serving arm and dish move together until frame 9. The table owns the dish from frame 10.
 const bend=n<4?0:n<10?Math.round((n-4)*.8):Math.max(0,4-Math.round((n-10)*.7))
 const handX=sx+12-bend,handY=sy-8+bend
 line(ink,sx+6,sy-5,handX,handY);line('f5c08e',sx+6,sy-5,handX-1,handY-1)
 box(handX-2,handY-2,handX+2,handY+1,skin2)
 if(n<10){el(handX,handY+2,8,2,ink);el(handX,handY+1,7,1,cream);box(handX-5,handY,handX+5,handY+1,coral);box(handX-4,handY-1,handX+4,handY-1,amber)}
 if(n>=10)bowl(77,67,true)
 // Second hand opens after the release.
 if(n>=9){line(ink,sx-5,sy-5,sx-11,sy+1);box(sx-13,sy-1,sx-10,sy+2,skin2)}
 // a few neon floor reflections
 for(const [u,v,c] of [[18,69,'53d3c1'],[26,83,'ef6b66'],[100,48,'53d3c1'],[47,96,'ef6b66']]){
   const q=pt(u,v,7);el(q[0],q[1],5,1,c)
 }
 // Keep the night market readable as a deliberate limited-palette style.
 // Similar inks are merged by distance after the scene is fully drawn.
 const palette=['11182e','192642','24375d','315d89','278b8a','53d3c1','ef6b66','b94d61','ffbd5b','ffe6aa','e99b75','ffc19a','704052','a05252','b6615d','472e4a','d27a66','c76c60','a7585d','784153','422e47','d95e62','ef806b','e36765','121b34','10182f','ffbb63','ffc16c','633b50','203954','1b2e4c','1b213c','5a3451','9cf0c2','f5c08e','43263d','6b3e5b','d65b68','ffd58a'].map(v=>parseInt(v,16))
 const distance=(a,b)=>{const ar=a>>16,ag=a>>8&255,ab=a&255,br=b>>16,bg=b>>8&255,bb=b&255;return (ar-br)**2*2+(ag-bg)**2*3+(ab-bb)**2}
 for(let i=0;i<d.a.length;i++){let best=palette[0],cost=Infinity;for(const c of palette){const q=distance(d.a[i],c);if(q<cost){cost=q;best=c}}d.a[i]=best}
 return d
}
