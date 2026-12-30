'use strict'
// Each component is registered in restaurant world space. Transparent margins
// are removed by the level builder, preserving the local anchor.
const elbow=require('./arm.cjs')
const pixels=require('../art/pixels.cjs')
const surface=()=>pixels(512,336)
const {project:P,counter,kitchen}=require('./world.js')
const ink='k1', deep='k2', brown='w2', honey='w6', milk='b7'

function tools(d){
 const {box,rr,p,dots,bars,el,poly,line}=d
 const tile=(u,v,a,b,z,c)=>poly(c,...P(u,v,z),...P(a,v,z),...P(a,b,z),...P(u,b,z))
 const wall=(u,v,a,b,z,t,c)=>poly(c,...P(u,v,z),...P(a,b,z),...P(a,b,t),...P(u,v,t))
 function block(u,v,a,b,z,t,top,left,right){
   wall(u,b,a,b,z,t,left);wall(a,v,a,b,z,t,right)
   tile(u,v,a,b,t,top)
 }
 function urn(x,y,c,slim=false){
   const r=slim?2:3
   el(x+1,y,r+1,1,brown)
   rr(x-r,y-7,x+r,y,ink,1)
   box(x-r+1,y-6,x+r-1,y-1,c)
   box(x-1,y-10,x+1,y-7,ink)
   box(x,y-9,x,y-7,c)
   bars('w5',x-1,y-10,x+1)
   box(x-r+1,y-4,x+r-1,y-3,'b6')
   p(x-r+1,y-6,'b8');p(x,y-3,'r3')
 }
 function bowls(x,y,n){
   el(x+1,y,8,2,brown)
   for(let i=0;i<n;i++){
     const b=y-i*3
     rr(x-6,b-4,x+6,b,'t0',2)
     rr(x-5,b-4,x+5,b-1,'t5')
     bars(milk,x-4,b-2,x,x-3,b-1,x-2)
   }
   const t=y-n*3-1
   el(x,t,6,2,'t0')
   el(x,t,5,1,milk);bars('b4',x-3,t-1,x+2)
   p(x-3,t,'b8')
 }
 function cabinet(u,v,a,b,t,front){
   const edge=t-4
   if(front&&a-u===26){
     // Keep the floor joint visible on both sides of a one-cell aisle.
     tile(u+1,v+1,a+1,b+1,0,'9b5839')
   }else{
     tile(u+1,v+2,a+4,b+5,0,'b66037')
     tile(u+2,v+2,a+2,b+3,0,'934032')
   }
   block(u+1,v+1,a-1,b-1,0,edge,'k2','k2','k1')
   block(u,v,a,b,2,edge,'w3',front?'t1':'w3',front?'t0':'w1')
   const doors=front&&a-u===26?1:6
   for(let i=0;i<doors;i++){
     const x=u+1+Math.floor(i*(a-u-1)/doors),end=u-1+Math.floor((i+1)*(a-u-1)/doors)
     const face=(start,stop,z,Z,c)=>wall(start,b,stop,b,z,Z,c)
     face(x,end,3,edge-1,front?'t0':'w1')
     face(x+1,end-1,4,edge-2,front?'t3':'w5')
     face(x+2,end-2,5,edge-3,front?'t1':'w2')
     face(x+3,end-3,5,edge-4,front?'t2':'w3')
     face(x+3,end-4,6,6,front?'t3':'w4')
     face(x,end,edge-1,edge-1,front?'t1':brown)
     const h=(x+end)>>1
     face(h-3,h+3,edge-7,edge-5,ink)
     face(h-2,h+2,edge-6,edge-5,'w6')
     face(h-2,h+1,edge-5,edge-5,'w8')
   }
   wall(a,v+2,a,b-2,4,edge-2,front?'t2':'w2')
   wall(a,v+3,a,b-3,5,edge-3,front?'t1':'w1')
   block(u,v,a,b,edge,t,deep,deep,ink)
   block(u,v,a,b,edge+1,t-1,'w7','w4','w3')
   wall(u,b,a,b,t-2,t-2,'w6')
   tile(u,v,a,b,t,brown)
   tile(u+1,v+1,a-1,b-1,t,'w7')
   tile(u+2,v+2,a-2,b-2,t,front?'f6':'w6')
   for(let j=v+6;j<=b-5;j+=6){
     line('f5',...P(u+2,j,t),...P(a-2,j,t))
     for(let i=u+6;i<a-19;i+=23){
       line('w7',...P(i,j+1,t),...P(i+9,j+1,t))
       line('w7',...P(i+15,j-3,t),...P(i+18,j-3,t))
     }
   }
   line('w8',...P(u+1,b-1,t),...P(a-1,b-1,t))
   line('w8',...P(u+1,v+1,t),...P(u+1,b-1,t))
 }
 return {tile,block,wall,urn,bowls,cabinet}
}

function back(wallOnly=false){
 const d=surface()
 const {el,rr,p,bars,box,poly,line,dots}=d
 const {tile,block,wall,urn,bowls,cabinet}=tools(d)
 // A two-level spice shelf, mug hooks and a rack for the copper skillet.
 for(const u of [20,64,125]){
   wall(u,6,u+3,6,36,44,brown)
   line('w5',...P(u+1,6,36),...P(u+1,11,44))
 }
 block(15,5,136,12,43,46,'w7',deep,ink)
 wall(15,12,136,12,45,45,'w4')
 tile(16,6,135,11,46,'f6')
 for(const [i,c] of [[20,'t3'],[27,'r3'],[35,'w3'],[43,'g4']])urn(...P(i,9,46),c,i%2===0)
 bowls(...P(60,9,46),3)
 bowls(...P(74,9,46),2)
 for(const i of [91,100,109]){
   const [x,y]=P(i,9,46)
   rr(x-4,y-8,x+4,y,ink,2);rr(x-3,y-7,x+3,y-1,i===91?'t3':'w3',1)
   box(x-3,y-7,x+1,y-2,i===91?'t4':'w5')
   rr(x-4,y-9,x+4,y-7,deep);bars('w7',x-3,y-8,x+2)
   rr(x-2,y-6,x+1,y-3,'b6');bars('r3',x-1,y-5,x)
 }
 urn(...P(126,9,46),'r2')
 for(const u of [51,66,78,91]){
   const [x,y]=P(u,11,43)
   box(x-1,y,x+1,y+9,ink)
   box(x,y+1,x,y+8,'w5');p(x,y+1,'w8')
   if(u===51||u===91){
     const r=u===51?6:5
     el(x,y+12,r,r,ink);el(x,y+12,r-1,r-1,u===51?'b2':'w4')
     el(x,y+12,r-2,r-2,u===51?'b0':'w2')
     bars(u===51?'b5':'w7',x-r+2,y+9,x-r+3,x-1,y+12+r-1,x+1)
   }else{
     rr(x-3,y+8,x+3,y+15,ink,u===66?2:1)
     rr(x-2,y+9,x+2,y+14,'b2')
     box(x-1,y+9,x,y+12,'b5')
     if(u===78)box(x+1,y+11,x+1,y+14,ink)
   }
 }
 if(wallOnly==='storage')return d
 if(wallOnly){
   // Utensils, two short wall shelves and a timber skirting. The hooks
   // stay above the aisle and there is no floor-standing rear cabinet.
   wall(6,6,162,6,0,4,'w1')
   line('w5',...P(6,6,4),...P(162,6,4))
   line('w2',...P(6,6,0),...P(162,6,0))
   for(const [u,a] of [[15,43],[117,157]]){
     for(const h of [u+4,a-5]){
       wall(h,6,h+2,6,16,24,'w2')
       line('w3',...P(h,6,17),...P(h,12,23))
     }
     block(u,6,a,13,22,25,'w7','w3','w1')
     line('w8',...P(u,13,25),...P(a,13,25))
   }
   urn(...P(21,9,25),'r2')
   urn(...P(30,9,25),'g3')
   urn(...P(37,9,25),'w3',true)
   bowls(...P(128,9,25),2)
   bowls(...P(145,9,25),3)
   return d
 }
 cabinet(kitchen.u0,kitchen.v0,kitchen.u1,kitchen.v1,kitchen.h,false)
 urn(...P(21,15,20),'r2')
 // Timber board, small cleaver and sliced scallions.
 block(63,8,89,21,20,22,'w8','w3','w2')
 tile(64,9,88,20,22,'f5')
 tile(70,11,78,16,22,'b0')
 tile(71,11,78,15,22,'b5')
 line(milk,...P(78,11,22),...P(78,15,22))
 line(ink,...P(65,12,22),...P(71,12,22))
 for(const [x,y] of [[322,108],[325,107],[326,109],[328,108],[321,110]]){
   bars('g3',x,y,x+1);p(x,y-1,'g6')
 }
 // Woven produce crate.
 block(96,9,120,20,20,25,'w1',brown,deep)
 for(const z of [21,24])wall(97,20,119,20,z,z,'w6')
 for(const [u,v] of [[102,13],[111,12],[117,15],[106,17]]){
   const [x,y]=P(u,v,27)
   const red=u>110
   el(x,y,4,4,red?'r0':'g1');el(x,y-1,3,3,red?'r3':'g4')
   el(x-1,y-2,2,1,red?'r5':'g6')
   if(red)bars('g4',x-1,y-4,x+1)
   else line('g5',x+2,y-3,x,y+1,x-2,y+1)
   p(x-2,y-2,'g7')
 }
 bowls(...P(132,14,20),2)
 bowls(...P(146,14,20),3)
 return d
}

// One cabinet for both rows. Keep the joining edges flush and inset both long edges.
function counterCell(height=pair.metrics.height,depth=pair.metrics.depth){
 if(!Number.isInteger(depth)||depth%2||depth<12||depth>pair.metrics.side)throw Error('Invalid cabinet depth')
 const d=surface()
 const half=depth/2
 tools(d).cabinet(15,58-half,41,58+half,height,true)
 return d
}
function stock(kind){
 const d=surface(),{urn,bowls}=tools(d)
 if(kind===0){urn(222,101,'g3');urn(231,103,'w3',true)}
 if(kind===1)bowls(226,101,2)
 return d
}
function burner(){
 const d=surface(),{tile}=tools(d)
 const half=pair.metrics.depth/2-1
 tile(44,58-half,64,58+half,22,'b0')
 tile(45,59-half,63,57+half,22,'b1')
 d.el(252,114,13,6,ink)
 d.el(252,114,11,5,'b0')
 d.el(252,114,9,4,'r1')
 d.bars('b3',242,117,244,253,119,257)
 return d
}
function pass(){
 const d=surface(),{bars,el}=d
 const {tile,cabinet}=tools(d)
 cabinet(counter.u0,counter.v0,counter.u1,counter.v1,counter.h,true)
 // The wash tub is a separate reusable prop, left of the cast iron hob.
 tile(39,50,73,68,22,'b0')
 tile(41,51,71,67,22,'b1')
 const [x,y]=P(55,59,22)
 el(x,y,13,6,ink);el(x,y,11,5,'b0');el(x,y,9,4,'r1')
 bars('b3',x-10,y+3,x-8,x+1,y+5,x+5)
 return d
}

// Local head, sleeve and fist masks remain rigid throughout the toss. The
// three moving roots are the toque, the collar and the pan handle.
const toss=[
 // handle dx, dy, crown dx, dy, airborne food
 [0,0,0,0,0], [1,0,1,0,0], [2,1,1,1,0], [2,1,1,1,0],
 [1,0,0,1,0], [0,-2,-1,0,1], [-1,-4,-2,-1,3],[-2,-4,-2,-1,7],
 [-2,-3,-2,-1,11],[-1,-2,-1,-1,14],[0,-1,0,0,15],[0,0,0,0,14],
 [0,0,0,0,11],[0,0,0,0,6],[1,1,1,1,1],[1,1,1,1,0],
 [0,0,0,1,0],[-1,-2,-1,0,2],[-1,-2,-1,-1,5],[0,-1,-1,0,7],
 [0,0,0,0,7],[0,0,0,0,5],[0,0,0,0,2],[0,0,0,0,0]
]
const fabric={o:'302234',i:'b87960',w:'fff0c2',c:'ffdfaa',d:'e1a664',W:'fff8dc',m:'d9795c',s:'ffac7c',f:'ffd19d',h:'ffe5b9'}
const puff='...WWwwc.../..WWwwwwd../.oWwwwwcdo./.owwccddio./.oidiidddo./.oWWwwwcdo./.owwccddio./..ooooooo..'
const grasp='.ooooo./ohhffso/ohfffso/offsfmo/osoosmo/.ooooo.'
const chefFace=require('./chef_portrait.cjs')
function portrait(d,x,y,blink,loft,reading){
 d.blit(chefFace('front',blink,reading,loft>9),x-12,y-1)
}
// One hand remains on the black handle. The other curls up from the
// jacket pocket, holding a rigid slip by its lower right corner.
const ticketHeight=[0,1,3,5,7,5,2,0]
const ticketHand='.oooo../ohhhso./offfso./.osfso./..ooo..'
function ticket(d,cx,y,lift){
 const hx=cx+5-Math.round(lift*.43),hy=y+38-lift
 const ex=cx+11,ey=y+34+Math.round(lift*.2)
 movingArm(d,cx+8,y+26,ex,ey,hx,hy,1,ticketHand)
 d.bars('b4',cx-5,y+37,cx+3)
 if(lift){
   // The pocket covers the bottom of the slip as it comes out.
   const left=hx-8,top=y+37-Math.round(lift*1.71),bottom=Math.min(y+37,top+9)
   d.rr(left-1,top-1,left+8,bottom,'k0',1)
   d.box(left,top,left+7,bottom-1,'fff5c9')
   if(top+1<bottom)d.bars('r3',left+1,top+1,left+6)
   for(let i=3;i<8&&top+i<bottom;i+=2)d.bars('b2',left+1,top+i,left+(i===5?4:5))
 }
 // Give the short cuff its own light edge and the thumb a readable contour.
 d.line('b4',hx+3,hy-2,hx+3,hy+1)
 d.pic(hx-2,hy-2,ticketHand,fabric)
}
// The ladle swings out from the top bowl, dips into the wok, rises and tips.
// Each pose places the handle in the same palm sprite used at the counter.
// Scoop x/y, near hand x/y, fraction of the food gathered in the ladle.
const finishPoses=[
 null,
 [272,116,281,111,0], [263,115,279,111,0], [255,111,277,110,0.25],
 [253,109,276,110,0.65], [254,106,276,109,1], [257,105,277,109,1],
 [262,107,280,109,1], [269,110,282,109,1], [275,112,284,110,1],
 [278,113,284,111,1], null
]
function ladle(d,pose,n){
 const {line,el,pic,bars}=d
 const [x,y,hx,hy,gather]=pose
 line('k0',x,y-1,hx+2,hy-2,hx+2,hy+1,x,y+2)
 line('b1',x,y,hx+2,hy-1);line('b4',x,y+1,hx,hy)
 line('w2',hx-5,hy,hx+3,hy-1)
 el(x,y+1,6,3,'k0');el(x,y,5,3,'d1');el(x,y-1,5,2,'b4')
 el(x,y-1,4,1,'b1')
 if(gather){
   const depth=n===10?3:n===9?0:-2
   for(let j=0;j<Math.round(7*gather);j++){
     const u=x+((j*3)%7)-3,v=y+depth-(j%3)
     el(u,v,1,1,['r3','g4','w5'][j%3])
     bars(['r5','g7','w8'][j%3],u-1,v-1,u)
   }
 }
 pic(hx-3,hy-2,grasp,fabric)
}
// Author the tool against the burner and the body against the adjacent floor centre.
const pair=require('./interaction.cjs'),stove=[252,114]
const drop=22-pair.metrics.height
const stoveFoot=[stove[0]-pair.chef[0],stove[1]+drop-pair.chef[1]]
function cook(state,n,toolLayer=null){
 const d=surface(),{box,p,bars,el,rr,line,poly,pic,dots}=d
 const idle=state==='idle',done=state==='finish'
 const lift=idle?ticketHeight[n]:0,spoon=done?finishPoses[n]:null
 const [dx,dy,sway,bob,loft]=done||idle?toss[0]:toss[n]
 const x=stoveFoot[0]-3+sway,y=stoveFoot[1]-54+bob,cx=stoveFoot[0]-2+Math.sign(sway)
 coat(d,cx,y)
 const wx=252+dx,wy=110+drop+dy,gx=wx+14,gy=wy-3
 // Far elbow stays on the pan side of the jacket. Keep the two
 // cuffs separated even at the highest point of the toss.
 movingArm(d,cx-7,y+27,cx-11,y+33,gx,gy,-1)
 if(spoon)pic(Math.floor((spoon[2]+278)/2),y+25,puff,fabric)
 else ticket(d,cx,y,lift)
 const blink=idle?n===2:!done&&(n===2||n===3)
 portrait(d,x,y+(lift>3?1:0),blink,loft,lift>3||done&&n>=8&&n<=10)

 const heat=idle?0:done?Math.max(0,1-n/5):1
 wok(d,wx,wy,heat,done?23+n:n,idle||done&&n===11?1:spoon?spoon[4]:0,loft)
 pic(gx-3,gy-3,grasp,fabric,true)
 if(spoon)ladle(toolLayer||d,spoon,n)
 return d
}
// All stations share one uniform. The centre seam follows the turn,
// while the apron still hangs over the planted hips.
function uniform(d,x,y,hem,rear,turn,swing=0){
 const u=x+turn,band=hem-7
 const edge='302234',shade='d39a75',fold='f5cc93',cloth='fff0c2'
 d.rr(x-10,y+22,x+10,hem-2,edge,4)
 d.rr(x-9,y+23,x+9,hem-3,shade,3)
 d.rr(x-9,y+23,x+8,band,fold,3)
 d.rr(x-8,y+23,x+6,band-1,cloth,3)
 d.bars('fff8dc',x-6,y+26,x-3,x-7,y+27,x-5)
 d.bars(fold,x-8,band-3,x-6,x-8,band-2,x-4,x+4,band-2,x+7)
 if(!rear){
   d.line(shade,u,y+29,u,band-1)
   for(const j of [y+29,y+32]){
     if(j>=band)continue
     for(const i of [-3,3])d.bars(edge,u+i-1,j,u+i)
   }
   d.poly('793344',x-8,y+22,x+8,y+22,u+2,y+27,u+2,y+29,u,y+28,u-2,y+30,u-2,y+27)
   d.bars('d9795c',u-3,y+24,u+2,u-1,y+25,u+1)
   d.bars('ffac7c',u-1,y+24,u+1)
   d.line('e95547',x-7,y+23,u-1,y+26,x+7,y+23)
   d.bars('cc4245',u-2,y+26,u+1,u-1,y+27,u)
   d.p(u-1,y+26,'ff8154')
 }else{
   d.rr(x-7,y+22,x+7,y+26,'793344',2)
   d.bars('e95547',x-6,y+24,x+5,x-4,y+25,x+3)
   d.bars(fold,x-5,y+27,x+4,x-3,y+28,x+2)
   d.bars('fff8dc',x-5,y+28,x-4,x-3,y+29,x+2)
   d.bars(fold,x-6,band-3,x-5,x-5,band-2,x-2,x+3,band-3,x+4)
 }
 // Curved woven sash, with the ends tied at the back.
 const dark='193940',teal='235458',mid='387b77',light='67b093'
 for(let i=-10;i<=10;i++){
   const off=Math.abs(i),top=band-(off>6?1:0)
   const bottom=hem-(off>8?2:off>5?1:0)
   d.box(x+i,top,x+i,bottom,edge)
   if(off===10)continue
   d.box(x+i,top+1,x+i,bottom-1,dark)
   d.p(x+i,top+1,off<7?mid:teal)
   d.box(x+i,top+3,x+i,bottom-1,off>7?dark:teal)
   if(i>=-6+swing&&i<=4+swing)d.box(x+i,top+3,x+i,bottom-2,mid)
 }
 d.bars(light,x-5,band+1,x-1)
 if(rear){
   d.pic(x-turn-4,band-1,'.dd...dd./dmmdldmmd/dlgmgmlgd/.dddgddd./..dg.dm../.dm..dg../.dd...dd.',{d:dark,m:mid,g:teal,l:light})
 }else{
   d.bars(teal,x-4+swing,hem-2,x-3+swing,x-4+swing,hem-3,x-4+swing)
   d.bars('e1a664',u+1,band+3,u+3)
   d.p(u+2,band+4,'fff0c2')
 }
}
function coat(d,cx,y,dir=-1){
 uniform(d,cx,y,y+42,false,dir*3)
 // The counter cuts off the lower apron.
 for(let u=cx-11;u<=cx+11;u++)d.box(u,117+Math.floor((u-278)/2),u,y+45,0)
}
function wok(d,wx,wy,heat,n,gathered,loft){
 const {poly,line,p,el,bars}=d
 for(let j=0;heat&&j<8;j++){
   const a=244+j*2,b=117+drop-Math.floor(Math.abs(4-j)*.5)
   const h=Math.round(heat*(2+((n*3+j*7)%5)))
   poly('r3',a-1,b,a+1,b-h,a+2,b)
   line('w7',a,b,a+1,b-Math.floor(h*.55))
   p(a+1,b,'w8')
 }
 line('k0',wx+6,wy+1,wx+20,wy-5,wx+20,wy-2,wx+6,wy+3)
 line('w6',wx+6,wy+1,wx+19,wy-4)
 line('w3',wx+7,wy+2,wx+19,wy-3)
 el(wx,wy+2,11,4,'k0');el(wx,wy+1,10,4,'d1')
 el(wx,wy,12,4,'k0');el(wx,wy,11,3,'b2');el(wx,wy,10,3,'b0')
 const portions=Math.round(11*(1-gathered))
 for(let j=0;j<portions;j++){
   const q=wx+Math.round((1.6*j-8+loft*((j*13)%7-3)/16)*(1-gathered))
   const v=wy-(j%3)-Math.round(loft*(1-(j*3%7)/10))
   el(q,v+1,2,1,['r1','g2','w2'][j%3])
   el(q,v,2,1,['r3','g4','w5'][j%3])
   bars(['r5','g7','w8'][j%3],q-1,v-1,q)
 }
 bars('k0',wx-9,wy+2,wx+9,wx-8,wy+3,wx+8)
 bars('b3',wx-8,wy+2,wx-4,wx-2,wy+3,wx+4)
}

function chef(n=0){return cook('cook',((n|0)%24+24)%24)}
function chefIdle(n=0){return cook('idle',((n|0)%8+8)%8)}
// Finish plays once, then holds on the first idle pose until a new order arrives.
function chefFinish(n=0){return cook('finish',Math.max(0,Math.min(11,n|0)))}

// The first lift clears the crockery. The last five poses leave the tray
// stationary while the chef takes his hands away and returns to the hob.
// Tray base, collar centre x / crown y, face direction, left and right palms.
const dispatch=[
 [280,121,278,79,-1,268,107,285,113],
 [281,120,279,79,-1,269,111,289,114],
 [284,119,281,80, 0,271,115,294,115],
 [288,120,284,81, 1,275,116,298,116],
 [292,122,287,83, 1,279,118,302,118],
 [296,125,291,85, 1,283,121,306,121],
 [299,128,294,87, 1,286,124,309,124],
 [301,133,297,90, 1,288,129,311,129],
 [302,138,299,93, 1,289,134,312,134],
 [302,142,300,96, 1,289,138,312,138],
 [302,144,300,97, 1,289,140,312,140],
 [302,144,298,94, 1,288,134,312,134],
 [302,144,294,88, 0,285,124,305,125],
 [302,144,288,83,-1,278,116,299,119],
 [302,144,282,81,-1,272,110,291,115],
 [302,144,278,79,-1,268,107,285,113]
]
function plating(n=0){
 n=Math.max(0,Math.min(15,n|0))
 const [tx,ty,cx,y,dir,lx,ly,rx,ry]=dispatch[n],point=[tx,ty]
 if(!n||n===15)return {image:chefIdle(),point}
 const d=surface()
 wok(d,252,110,0,0,1,0)
 coat(d,cx,y,dir)
 for(const [side,hx,hy] of [[-1,lx,ly],[1,rx,ry]]){
   const sx=cx+side*7,sy=y+28
   const ey=Math.max(sy,hy-6),ex=Math.round((sx+side*2+hx)/2)
   for(const [r,c] of [[4,'k0'],[3,'b5'],[2,'b7']]){
     for(let i=0;i<=ey-sy;i++)d.el(sx+Math.round((ex-sx)*i/Math.max(1,ey-sy)),sy+i,r,r,c)
   }
   d.pic(ex-5,ey-4,puff,fabric,side<0)
   d.pic(hx-3,hy-3,grasp,fabric,side<0)
 }
 if(dir<0)portrait(d,cx-1,y,false,0,n===1)
 else if(dir>0){
   const head=pixels(25,26)
   portrait(head,12,1,false,0,false)
   d.blit(head,cx-11,y-1,true)
 }else{
   // A centred blink bridges the two three-quarter faces.
   const head=pixels(25,26)
   portrait(head,12,1,true,0,false)
   d.blit(head,cx-12,y-1)
   d.blit(head.crop(12,14,12,11),cx-11,y+13,true)
   d.rr(cx-6,y+13,cx+6,y+21,'s5',2)
   d.bars('h1',cx-6,y+14,cx-4,cx-5,y+15,cx-2,cx+2,y+15,cx+5,cx+4,y+14,cx+6,
     cx-2,y+19,cx+2,cx-4,y+20,cx+4,cx-3,y+21,cx-2,cx+2,y+21,cx+3)
   d.bars('k0',cx-5,y+18,cx-3,cx+3,y+18,cx+5)
   d.bars('s3',cx-1,y+18,cx+1);d.bars('r1',cx-1,y+21,cx+1)
   d.bars('h2',cx-1,y+22,cx+1,cx-2,y+23,cx+2)
 }
 return {image:d,point}
}
// Keep the pan on its burner while the chef leaves the stove.
function chefWok(full=false){
 const d=surface()
 wok(d,252,110,0,0,full?0:1,0)
 return d
}

// All positions are local to the feet (40,62). Hands and food are separate
// from the coat so the counter can occlude the legs without hiding a grip.
const liftTray=[[2,-12],[2,-12],[2,-13],[2,-15],[2,-15],[2,-15],[2,-15],[2,-15]]
const lowerTray=[[2,-15],[-1,-15],[-5,-14],[-8,-12],[-10,-8],[-10,-6],[-10,-6],[-10,-6]]
// One pixel of floor travel per exposure. The planted sole travels straight
// back. The other shoe rolls up, clears the floor and reaches the next mark.
const gait=[4,3,2,1,0,-1,-2,-3,-4,-4,-3,-2,0,2,3,4]
const heel=[0,0,0,0,0,0,0,0,0,1,2,3,3,2,1,0]
function chefLeg(d,near,n,sign,rear,lean=0,dip=0){
 const phase=n<0?4:(n+(near?0:8))%16
 const shift=gait[phase]
 const depth=near?1:-1
 const base=40+sign*depth*(rear?1:-1)
 const x=base+sign*shift
 const y=61+depth*2+(rear?-1:1)*Math.floor(shift/2)-heel[phase]
 const knee=base+sign*Math.round(shift*.4+heel[phase]*.65)
 const toe=sign*(rear?1:2)
 const hip=base+sign*Math.round(lean*.24),top=lean?49+Math.floor(dip*.6):47
 d.poly('k0',hip-4,top,hip+4,top,knee+4,54,x+3,y-1,x-3,y-1,knee-4,54)
 d.poly(near?'4c3f59':'383047',hip-3,top+1,hip+3,top+1,knee+3,54,x+2,y-2,x-2,y-2,knee-3,54)
 if(near){
   d.line('69546c',hip-2,Math.max(51,top+1),knee-2,54,x-2,y-5)
   d.bars('69546c',knee-2,53,knee)
 }
 d.bars('292336',x-2,y-5,x+2,x-3,y-4,x+3)
 const left=x-3+Math.min(0,toe),right=x+3+Math.max(0,toe)
 d.rr(left,y-3,right,y,'2a2031',1)
 d.bars('503244',left+1,y-2,right-1,left+1,y-1,right-1)
 d.bars('896579',x+toe-1,y-2,x+toe+1)
}
function movingHead(d,x,y,rear,right,blink){
 d.blit(chefFace(rear?'back':'front',blink),x-12,y-1,right)
}

function movingArm(d,sx,sy,ex,ey,hx,hy,side,hand=grasp){
 ;[ex,ey]=elbow(sx,sy,ex,ey,hx,hy)
 // Overlapping rounded sections keep the elbow volume at the bend.
 function section(ax,ay,bx,by,r,c){
   const m=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay))
   for(let i=0;i<=m;i++)d.el(ax+Math.round((bx-ax)*i/m),ay+Math.round((by-ay)*i/m),r,r,c)
 }
 for(const [r,c] of [[4,fabric.o],[3,fabric.d],[2,fabric.w]]){
   section(sx,sy,ex,ey,r,c)
 }
 for(const [r,c] of [[3,fabric.o],[2,fabric.m],[1,fabric.f]])section(ex,ey,hx,hy,r,c)
 d.pic(ex-5,ey-4,puff,fabric,side<0)
 d.pic(hx-3,hy-2,hand,fabric,side<0)
}

// Offsets relative to the bowl foot. Both hands close around the finished tray.
const packing=[
 [[-7,0],[-9,-4],[-3,-7],[-8,-3],[-2,-6],[-8,-4],[-9,-1],[-7,0]],
 [[7,0],[4,-7],[9,-3],[2,-6],[8,-3],[3,-7],[9,-2],[7,0]]
]
const scrub=[[7,0],[5,-4],[1,-6],[-2,-5],[2,-3],[6,-5],[3,-6],[5,-4]]
// The belt stays above the hips while the shoulders follow the hands.
function waist(d,x,hem){
 const shift=40-x
 if(!shift)return
 for(let row=0;row<11;row++){
   const cy=hem-10+row,dx=Math.round(shift*row*.08)
   if(!dx)continue
   const stripe=d.crop(x-11,cy,23,1)
   d.box(x-11,cy,x+11,cy,0)
   d.blit(stripe,x-11+dx,cy)
 }
}
function chefMove(mode,dir,n=0,contact=null,grip=null){
 n=Math.max(0,Math.min(mode==='walk'||mode==='carry'?15:7,n|0))
 const pack=mode==='pack',wash=mode==='wash'
 if(!contact&&(pack||wash))contact=pack?[-8,-14]:[-17,-15]
 const image=pixels(80,72),near=pixels(80,72)
 const right=dir[1]==='e',rear=dir[0]==='n',sign=right?1:-1
 const walk=mode==='walk',place=mode==='place',lift=mode==='lift'
 const rearCarry=rear&&mode==='carry'
 const stepping=walk||mode==='carry'
 const step=stepping?gait[n]:0
 const bob=stepping&&Math.abs(step)<=1?-1:0
 const serving=mode==='serve'
 const reach=!serving&&contact&&contact[0]<0?Math.min(10,Math.round(-contact[0]*.38)):0
 const scoopReach=serving?Math.max(0,Math.min(1,(contact[1]+16)/13)):0
 const lean=serving?Math.round(5*scoopReach):place?[0,1,2,3,4,4,3,1][n]:reach
 const dip=serving?Math.round(5*scoopReach):place?[0,0,1,3,5,6,4,1][n]:reach?Math.min(4,Math.round(reach*(contact[1]+24)/16)):lift?[1,2,2,1,0,0,0,0][n]:0
 const x=40+sign*lean+(pack?[0,-1,1,-1,1,-1,0,0][n]:0)
 const y=8+dip+bob+(pack?[0,1,2,1,2,1,0,0][n]:wash?[0,0,1,1,0,0,1,1][n]:0)
 const point=contact|| (place?lowerTray[n].slice():lift?liftTray[n].slice():rear?[2+(rearCarry?19:16)*sign,-23]:[2*sign,-15])
 for(const nearFoot of [false,true])chefLeg(image,nearFoot,stepping?n:-1,sign,rear,lean,dip)
 const away=rear?-sign:sign
 if(rearCarry){
   // Draw only the outer contour of the far sleeve behind the jacket.
   const sx=x-sign*9
   image.rr(sx-3,y+26,sx+3,y+34,'k0',3)
   image.rr(sx-2,y+27,sx+2,y+33,'b5',2)
 }
 if(walk){
   const hand=x+away*10+sign*step
   movingArm(image,x+away*8,y+27,x+away*11+sign*Math.round(step*.45),y+33,hand,y+39-Math.abs(step>>1),away)
 }
 const hem=50+Math.floor(dip*.6)
 const jacket=lean?pixels(80,72):image
 uniform(jacket,x,y,hem,rear,sign*3,Math.round(step/3))
 if(lean){waist(jacket,x,hem);image.blit(jacket,0,0)}
 movingHead(image,x+sign,y,rear,right,place&&n===4)
 // The thumb presses against the lower glaze; fingers curl under the foot.
 const cup='.ooo.../ofhhho./offhhho/ossfffo/.oomso./...oo..'
 for(const side of [-1,1]){
   const sx=x+side*8-(side===1?Math.round(reach*.55):0),sy=y+28
   if(grip&&side===-1){
     const [hx,hy]=grip
     movingArm(near,sx,sy,Math.round((sx+hx)/2)-2,Math.max(sy,hy)+1,hx,hy,side)
     continue
   }
   if((pack&&n>0&&n<7)||(wash&&side===-1)){
     const [dx,dy]=pack?packing[side<0?0:1][n]:scrub[n]
     const hx=40+point[0]+dx,hy=62+point[1]+dy
     const ex=Math.round((sx+hx)/2)+side*(pack?5:2)
     const ey=Math.round((sy+hy)/2)+(dy<-4?0:3)
     movingArm(near,sx,sy,ex,ey,hx,hy,side,pack&&n===6?cup:grasp)
     if(pack&&n<6){
       // Two short sleeve streaks alternate with the working hand.
       const u=ex+side*7
       near.line(milk,u,ey-1,u+side*3,ey-3)
       near.line('b5',u+side,ey+1,u+side*2,ey+1)
     }
     continue
   }
   if(rearCarry&&side===sign){
     // Only the near palm shows around the bowl on the return walk.
     const palm=40+point[0]-sign*4,lip=62+point[1]
     const elbow=x+sign*10
     movingArm(near,sx,sy,elbow,lip+2+bob,palm,lip,side,cup)
     continue
   }
   if(walk){
     if(side===away)continue
     const swing=gait[(n+15)%16]
     const u=x+side*8-sign*swing
     movingArm(image,sx,sy,x+side*9-sign*Math.round(swing*.45),sy+6,u,sy+12-Math.floor(Math.abs(swing)*.5),side)
     continue
   }
   const empty=walk||(place&&n===7)
   const release=place&&n===6
   const wrap=contact&&point[0]<-8?Math.min(1,(-point[0]-8)/10):0
   const inset=side===-1?Math.round(wrap*(serving?9:6)):0
   const hx=empty?x+side*12:40+point[0]+side*(release?13:7)+inset
   const hy=empty?y+38-Math.abs(step):62+point[1]+(release?-4:0)-Math.round(wrap*(side<0?4:2))-Math.round(scoopReach*2)
   const farReach=!serving&&contact&&point[0]<-7&&side===-1
   const ex=empty?x+side*12-Math.round(side*step/2):farReach?Math.round((sx+hx)/2)-2:Math.round((sx+hx)/2)+side*3
   const ey=empty?sy+5:farReach?sy+6:Math.round((sy+hy)/2)+2
   if(rear&&!empty&&side!==sign){
     // The far wrist is hidden behind the jacket when carrying away.
     continue
   }
   movingArm(empty?image:near,sx,sy,ex,ey,hx,hy,side,empty||release?grasp:cup)
 }
 return {image,near,point}
}
// The pot stays screen-left of both hands. The serving edge of the spoon
// stops at the left lip of the bowl, well outside the face silhouette.
// Bowl foot, scoop centre, wrist, portion lifted out of the pan.
const transfer=[
 [271,107],[269,110],[267,114],[267,117,256,108,268,110,0],
 [267,119,253,108,265,109,0],[268,121,249,110,263,108,0],
 [267,121,248,111,262,108,.1],[267,121,249,111,262,107,.35],
 [267,121,251,110,262,106,.7],[267,121,253,108,263,105,1],
 [267,121,255,106,263,104,1],[267,121,257,105,264,104,1],
 [267,121,259,105,265,104,1],[267,121,260,106,265,104,1],
 [267,121,261,107,265,105,1],[267,121,261,108,265,106,1],
 [267,121,260,108,264,106,1],[267,121,257,108,263,107,1],
 [268,121,254,109,263,108,1],[270,120,253,110,265,109,1],
 [270,119,255,110,267,110,1],[273,116],[277,112],[280,108]
]
function scoop(n=0){
 const [bx,by,x,y,hx,hy,t]=transfer[n]
 const grip=hx==null?null:[hx-stoveFoot[0]+40,hy+drop-stoveFoot[1]+62]
 const pose=chefMove('serve','sw',7,[bx-stoveFoot[0],by-stoveFoot[1]+Math.min(n,23-n,1)],grip)
 const pan=surface(),spoon=grip?surface():null
 wok(pan,252,110,0,0,t??(n<3?0:1),0)
 if(spoon){
   const turn=n>=13&&n<=16
   const r=turn?(n===13?4:3):5
   const depth=turn?2:1
   // The handle and fist sit behind the metal cup. Nothing points at the mouth.
   spoon.line('k0',x,y-1,hx,hy-2,hx+1,hy+1,x,y+2)
   spoon.line('b4',x,y,hx,hy)
   spoon.line('w4',hx-3,hy,hx+1,hy-1)
   spoon.pic(hx-3,hy-2,grasp,fabric,true)
   spoon.el(x,y+1,r,depth+1,'k0')
   spoon.el(x,y,r-1,depth,'b2')
   spoon.bars('b5',x-r+1,y,x+1)
   if(!turn)spoon.bars('b0',x-r+2,y-1,x+r-2)
   if(n>=6&&n<=15){
     const load=n<13?t:(16-n)/3
     for(let j=0;j<Math.round(6*load);j++){
       const u=x+(j*3%6)-2+(turn?2:0),v=y-1-(j%2)+(turn?1:0)
       spoon.el(u,v,1,1,['r3','g4','w5'][j%3])
       spoon.p(u,v-1,['r5','g7','w8'][j%3])
     }
   }
   if(n>=13&&n<=16){
     const k=n-13
     // A short stream lands inside the near rim. Its tail breaks free.
     const top=[107,108,109,112][k],end=[109,112,114,114][k]
     spoon.line('a74320',262+k,top,264+k,end)
     spoon.line('f8a236',263+k,top,265+k,end)
     spoon.dots('ffdb71',264+k,end-1,263+k,top)
     if(k===1||k===2)spoon.dots('649241',263+k,end-1,264+k,end)
   }
   if((n>=5&&n<=8)||n>=18){
     spoon.bars('k0',243,112,261,244,113,260)
     spoon.bars('b3',244,112,248,250,113,256)
   }
 }
 return {...pose,pan,spoon}
}
function serving(n){
 const spoon=surface()
 const image=cook('finish',n,spoon)
 return {image,spoon}
}
module.exports={uniform,wok,toss,stock,waist,stove,stoveFoot,movingHead,movingArm,portrait,back,counterCell,burner,pass,chef,chefIdle,chefFinish,plating,chefWok,chefMove,scoop,serving}
