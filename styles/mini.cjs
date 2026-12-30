'use strict'
// B · A tile-roof noodle shop seen over the entrance.
const pixels=require('../art/pixels.cjs')
module.exports=function draw(n){
 const d=pixels(160,112), {box:B,rr:R,el:E,p:P,pic:S,line:L,bars:A,dots:D}=d
 const ink='55323a', wood='914937', light='fff7d9', jade='225451', red='d84733'
 const round=Math.round
 function plant(x,y){
   E(x,y,9,2,'cb8359')
   R(x-5,y-7,x+5,y,ink,2);R(x-4,y-6,x+4,y-1,'t3')
   B(x-3,y-6,x-2,y-2,'t5');B(x-5,y-6,x+5,y-5,'t6')
   S(x-8,y-17,'.........kk....../....kk..kllk..kk./...klkk.kzgk.kzlK/.kkkzgk.kggkkzggK/KllkgggkkgGkgGGK./KzzlkGGggGGggKK../.KggggGGKGgggzlK./..KKGgKGgggGGggK./.KllzgGGGGGggKK../..KggGgGGgGGK..../...KKKKKKKKK.....',{K:jade,k:'347449',l:'d6ed79',z:'96cd58',g:'5fae4b',G:'358454'})
 }
 function jar(x,y,c=red){
   R(x-2,y-5,x+2,y,ink);B(x-1,y-4,x+1,y-1,c)
   B(x-1,y-7,x+1,y-5,ink);P(x,y-6,'w6');A('c6',x-1,y-3,x+1);P(x-1,y-4,light)
 }
 function mug(x,y){
   E(x+1,y,3,1,'c9814b')
   R(x-2,y-4,x+2,y,ink);B(x-1,y-3,x+1,y-1,light);A('g3',x-1,y-3,x+1);P(x+1,y-1,'t5')
 }
 function steam(x,y){
   for(let k=0;k<2;k++) for(let i=0;i<7;i++){
     const q=(n+i+3*k)%8
     if(q<5 && (x!==103||k===0||i<3)) P(x+k*4+round(Math.sin((q+i)*.8)),y-i, q===4?'ffdfac':'fffee9')
   }
 }
 function soup(x,y){
   R(x-4,y-4,x+4,y,ink,2);A(ink,x-2,y+1,x+2)
   A('a9d3c3',x-3,y-2,x+3,x-2,y-1,x+2)
   A('t3',x-3,y-2,x-2,x+1,y-2,x+3)
   E(x,y-4,5,2,ink);E(x,y-4,4,1,light)
   A('e67632',x-3,y-4,x+3);D('g3',x-3,y-5,x-2,y-5,x+2,y-4)
   D('w8',x-2,y-4,x,y-4);D(red,x+1,y-5,x+2,y-5);P(x,y-5,light)
   steam(x-2,y-7)
 }
 function lamp(x){
   B(x-1,0,x+1,8,ink)
   R(x-5,5,x+5,19,ink,4);R(x-4,6,x+4,18,red,3)
   R(x-3,6,x+1,17,'ff7341',2)
   for(const y of [8,12,16])A('be372a',x-4,y,x+4)
   A(ink,x-2,5,x+2,x-2,19,x+2);B(x,20,x,22,red);A('w7',x-2,9,x-1,x-2,10,x-2,x-2,13,x-2)
 }
 function panel(x,y,w,h){
   R(x+2,y+h-1,x+w+3,y+h+3,'ce8357',2)
   R(x,y,x+w,y+h,ink,2)
   B(x+1,y+1,x+w-1,y+h-1,wood)
   for(let i=x+2;i<x+w-3;i+=5){
     B(i,y+1,i+3,y+h-2,'cd6840')
     B(i,y+1,i,y+h-2,'e58c49')
   }
   B(x+1,y+h-2,x+w-1,y+h-2,'9f4e35')
 }
 // Floorboards, tiled cooking alcove, rafters and the linen shop curtain.
 B(0,0,159,111,'edaa69')
 for(let j=0;j<12;j++){
   const y=30+j*7
   for(let x=(j*13)%31-31;x<160;x+=31){
     B(x+1,y,x+30,y+5,['ffd38a','ffda91','ffcf83'][(j*3+x+64)%3])
     A('ffe6a6',x+1,y,x+29,x+8,y+4,x+13)
     A('f6b872',x+3,y+3,x+6,x+23,y+2,x+27)
   }
 }
 B(0,0,159,33,'79b097')
 for(let j=0;j<6;j++) for(let x=-5+(j%2)*5;x<160;x+=10){
   const y=j*6
   B(x,y,x+8,y+4,'bbddbc');A('daf0cc',x,y,x+7)
 }
 for(const x of [0,154]){
   B(x,0,x+5,111,ink);B(x+1,0,x+4,111,wood);B(x+1,0,x+2,111,'db8450')
   for(const y of [35,58,84]){B(x,y,x+5,y+2,ink);B(x+1,y+1,x+4,y+1,'w6')}
 }
 B(0,0,159,3,ink);B(1,1,158,2,'b86438')
 for(const x of [19,106]){
   for(const y of [11,23]){
     R(x,y,x+34,y+3,ink);A('w6',x+1,y+1,x+33);A(wood,x+2,y+2,x+32)
     for(const dx of [3,29])B(x+dx,y+4,x+dx+1,y+5,wood)
   }
   for(let i=0;i<4;i++) {
     for(let k=0;k<(i%2?2:3);k++){
       let a=x+5+i*8,b=10-k*2
       R(a-3,b-2,a+3,b,ink);A(k%2?'t6':light,a-2,b-1,a+2)
     }
   }
   for(let i=0;i<5;i++)jar(x+5+6*i,22,[red,'t3','w5'][i%3])
 }
 for(let i=0;i<5;i++){
   const x=55+i*10
   R(x,3,x+9,12,jade);B(x+1,3,x+8,11,'288476')
   B(x+1,3,x+2,10,'4fa993');A('75c19a',x+1,10,x+8)
   S(x+3,5,'.yy./yyyy/.yy.',{y:'ffeca9'})
 }
 lamp(11);lamp(148)
 panel(9,30,141,11)
 R(8,26,151,35,ink,2);R(9,27,150,34,'f29951')
 B(10,27,149,31,'ffcd78');A('ffeaa2',10,27,148,10,33,149)
 // Faces share proportions but keep their own hair, accessory and silhouette.
 function face(x,y,k,closed=false){
   const h=['794035','364569','69363a','87452e','844635','938179','57323b'][k]
   const shine=['bb7043','6886ae','a45c46','bb7545','be7453','cbb79e','975451'][k]
   if(k===4 || k===2){
     for(const side of k===2?[-1,1]:[-1]){
       const u=x+side*6
       R(u-3,y-8,u+3,y-2,ink,2);R(u-2,y-7,u+2,y-3,h)
       A(shine,u-1,y-7,u+1);P(u-1,y-6,'ea9663')
     }
   }
   R(x-7,y-6,x+7,y+6,ink,4);R(x-6,y-5,x+6,y+5,h,3)
   R(x-5,y-2,x+5,y+6,ink,3);R(x-4,y-2,x+4,y+5,'ffa76b',2)
   R(x-4,y-1,x+4,y+4,'ffdb9e',2);A('ffdb9e',x-2,y+5,x+2)
   A(h,x-5,y-2,x+5,x-5,y-1,x-2,x+1,y-1,x+3,x-5,y,x-4,x+4,y,x+5)
   A(shine,x-4,y-4,x-1,x+1,y-4,x+3,x-5,y-3,x-4)
   if(k===0){
     R(x-7,y-8,x+7,y-3,ink,2);R(x-4,y-10,x+4,y-5,ink,2)
     R(x-6,y-7,x+6,y-4,light);R(x-3,y-9,x+3,y-5,'ffffee')
     A('dccba9',x-4,y-4,x+4);P(x+2,y-5,'dccba9')
   }
   if(k===1 || k===3){
     R(x-7,y-7,x+7,y-2,ink,3)
     R(x-6,y-6,x+6,y-3,k===3?'ffb324':'4a80ac',2)
     A(k===3?'ffdf45':'71b8d9',x-4,y-6,x+2,x-5,y-5,x)
     R(x-8,y-3,x+(k===3?7:2),y-1,ink)
     A(k===3?'ffde4b':'71b8d9',x-7,y-2,x+(k===3?6:1))
     if(k===3) {A(red,x-6,y-4,x+6);D(light,x+3,y-5,x+4,y-4,x+3,y-3);P(x+3,y-4,'w6')}
   }
   if(k===4 || k===2){
     S(x-7,y-5,'.w./wyw/.w.',{w:k===4?light:'v4',y:k===4?'r4':light})
   }
   const f=k===4?1:k===3?-1:0
   for(const side of [-1,1]){
     const u=x+f+side*2
     if(k===5){R(u-2,y,u+2,y+3,'b1');B(u-1,y+1,u+1,y+2,'c6')}
     if(closed) A(ink,u-1,y+2,u+1)
     else B(u,y+1,u,y+2,'3f2931')
     A('fa8462',x+side*3-1,y+3,x+side*3)
   }
   P(x+f,y+4,k===0?ink:'a94d37')
   if(k===0)A(ink,x-2,y+3,x+2)
 }
 R(66,20,92,30,ink,3);R(67,21,91,29,light,3)
 R(76,23,81,30,red)
 face(79,17,0,n===4)
 for(const x of [68,89]){R(x-2,26,x+2,30,ink);R(x-1,27,x+1,29,'s5')}
 E(57,29,9,3,ink);E(57,28,8,2,'b2');E(57,28,6,1,'f6')
 L(ink,62,28,68,25);D('g2',54,28,55,28,59,27);steam(54,25)
 for(const x of [26,36,119,129]){
   for(let i=0;i<3;i++){
     R(x-4,29-i*2,x+4,32-i*2,ink);B(x-3,30-i*2,x+3,31-i*2,'c6');P(x+1,31-i*2,'t4')
   }
 }
 soup(101,31);plant(12,35);plant(148,35)
 function chair(x,y){
   E(x+1,y,10,3,'d69058')
   R(x-8,y-17,x+8,y-1,ink,2);R(x-7,y-16,x+7,y-2,wood)
   R(x-6,y-11,x+6,y-4,'e98242')
   A('ffc368',x-6,y-16,x+6,x-6,y-5,x+6)
 }
 function guest(x,k){
   const z=k===3&&n>7&&n<12?1:0
   chair(x,74)
   R(x-6,59,x+6,72,ink,3);R(x-5,60,x+5,71,['b7','d3','v3','r4','g4','t3'][k],2)
   A('c6',x-1,63,x+1);B(x,64,x,68,light)
   face(x,56+z,k,k===3?n>=11:n===k*3)
 }
 function table(x){
   for(let a of [x+2,x+39]){B(a,80,a+3,89,ink);B(a+1,81,a+2,88,wood)}
   R(x,65,x+44,85,ink,2);R(x+1,66,x+43,84,wood)
   R(x+1,66,x+43,81,'f79c4c');B(x+2,66,x+42,79,'ffcc74')
   for(let j of [66,71,76,80])A('ffe697',x+2,j,x+42)
   A('c05b31',x+1,82,x+43)
   for(const a of [x+11,x+33]){
     R(a-8,68,a+7,78,'d46240')
     B(a-7,69,a+6,76,'f38051')
     A('ffa763',a-6,69,a+5,a-6,76,a+5)
   }
   jar(x+22,72);mug(x+21,78)
 }
 function backSeat(x,blue){
   chair(x,102)
   R(x-6,86,x+6,97,ink,3);R(x-5,87,x+5,96,blue?'t4':'v3',3)
   for(let u of [x-6,x+6]){R(u-2,85,u+2,90,ink);B(u-1,86,u+1,89,'s5')}
   R(x-7,77,x+7,90,ink,4);R(x-6,78,x+6,89,blue?'d1':'h3',4)
   R(x-5,78,x+5,86,blue?'d2':'h4',3)
   A(blue?'d3':'h5',x-3,79,x+2,x-4,80,x-2,x+2,80,x+3)
   if(!blue){R(x-3,85,x+3,91,ink,2);R(x-2,86,x+2,90,'h4');A('v4',x-1,85,x+1)}
   R(x-8,93,x+8,98,ink);B(x-7,94,x+7,97,wood);A('f6',x-7,94,x+7)
 }
 guest(26,1);guest(48,2);guest(108,3);guest(130,5)
 table(15);table(97)
 for(const x of [26,48,130]){
   E(x,75,6,2,'bf5c39');soup(x,74)
   const m=n%9<4?1:0
   R(x-8,66-m,x-4,70-m,ink);B(x-7,67-m,x-5,69-m,'s5')
   L(wood,x-8,65-m,x-1,70-m);L(wood,x-7,64-m,x,69-m)
 }
 backSeat(36,false);backSeat(118,true)
 // Two planted legs and a bent elbow. The dish keeps its final table
 // coordinates while the server straightens, opens her hand and steps back.
 // Root, foot level, lean, knee bend, bowl center, near hand.
 const [x,y,t,b,u,v,hx,hy]=[
 [76,81,0,0,86,72,82,72],[77,81,0,0,87,72,83,72],
 [79,81,0,0,89,71,85,71],[81,81,0,0,91,71,87,71],
 [83,81,0,0,93,72,89,72],[85,81,1,0,96,72,92,72],
 [87,81,1,0,98,72,94,72],[89,81,1,1,101,73,97,73],
 [91,81,2,1,103,73,99,73],[92,81,2,2,105,74,101,74],
 [92,81,2,2,105,74,100,75],[92,81,2,2,105,74,99,75],
 [92,81,1,1,105,74,98,75],[91,81,1,1,105,74,96,75],
 [90,81,0,0,105,74,93,75],[90,81,0,0,105,74,91,75]
 ][n]
 E(x,y,9,2,'d18a52')
 const stride=[0,1,2,1,0,-1,0,1,2,1,1,1,1,1,0,0][n]
 for(const side of [-1,1]){
   let a=x+side*2+side*stride
   const yy=y-(stride*side<0?1:0)
   R(a-2,y-6,a+2,yy,ink);A('c6',a-1,yy-2,a+1)
 }
 const cx=x+t,cy=y-19+b
 function arm(ax,ay,bx,by){
   for(const [w,c] of [[2,ink],[1,'s5']]){
     for(let i=0;i<=12;i++)E(round(ax+(bx-ax)*i/12),round(ay+(by-ay)*i/12),w,w,c)
   }
   R(ax-2,ay-2,ax+2,ay+2,ink);R(ax-1,ay-1,ax+1,ay+1,light)
 }
 arm(cx+4,cy+7,hx+1,hy-2)
 R(x-5,cy+3,cx+5,y-3,ink,2);R(x-4,cy+4,cx+4,y-4,light)
 R(x-3,cy+5,cx+4,y-4,jade)
 B(x-2,cy+6,cx+3,y-5,'269e62')
 A('85d66b',x-2,y-6,x+2);P(x+2,y-7,light)
 face(cx,cy,4,n===10)
 if(n>=8)E(u,v+1,6,1,'bf5c39')
 soup(u,v)
 // Rounded cuff, bent elbow, upturned palm beneath the bowl.
 const ex=cx-1,ey=cy+11
 for(const [w,c] of [[2,ink],[1,'s3']]){
   for(let j=0;j<=9;j++) E(round(ex+(hx-ex)*j/9),round(ey+(hy-ey)*j/9),w,w,c)
 }
 L('s6',ex,ey-1,hx,hy-1)
 R(hx-1,hy-1,hx+1,hy+1,'s5')
 R(cx-6,cy+6,cx-1,ey+1,ink,2)
 R(cx-5,cy+7,cx-2,ey,'e7c796')
 B(cx-5,cy+7,cx-3,ey-1,light)
 A('t4',cx-4,ey,cx-2)
 if(n>9){
   const y=41-round((n-10)*.6)
   S(103,y,'.kkk.kkk./kpppkpppk/kpwpppppk/kprrrrppk/.kprrrpk./..kprpk../...kpk.../....k....',{k:'8a3336',p:'ff7863',w:light,r:'fa4430'})
   if(n>12) D(light,101,y+2,100,y+3,101,y+4,102,y+3,114,y,114,y+2,113,y+1,115,y+1)
 }
 R(63,99,96,114,jade,2);R(64,100,95,113,'399789')
 for(let i=66;i<=94;i+=4)for(const j of [102,109])A('9ed88e',i,j,i+1)
 for(let x of [0,99]){
   panel(x,103,60,10);R(x,102,x+60,106,ink)
   B(x+1,103,x+59,105,'ed9151');A('ffda85',x+1,103,x+59)
 }
 plant(10,106);plant(150,106);plant(53,108);plant(106,108)
 return d
}
