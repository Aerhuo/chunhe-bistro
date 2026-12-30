'use strict'
const {P,px,iso,rng}=require('../riverside/iso.cjs')
const world=require('../riverside/world.js')

module.exports=function(){
 const base=[],walls=[],pierRear=[],pierFront=[],railRear=[],railFront=[]
 let d,block,top,rule,front,side,box,p,el
 function part(group,id,name,kind='prop'){
   d=px(512,336)
   group.push({id:'h_'+id,name,kind,d})
   ;({block,top,rule,front,side}=iso(d))
   ;({box,p,el}=d)
 }
 part(base,'foundation','水上木平台','base')
   top(3,3,225,225,-14,'266572');top(1,1,225,225,-13,'1e515b')
   block(0,0,224,224,-12,11,'85422f','612f30','482635')
   for(let i=0;i<224;i+=16){
     front(i,224,14,-9,6,'864036');side(224,i,14,-9,6,'603036')
     front(i,224,14,-7,3,'ac4b32');side(224,i,14,-7,3,'773739')
     front(i+2,224,3,-6,0,'f0974d');side(224,i+2,3,-6,0,'be7150')
   }
   block(0,0,224,224,-4,4,'e09053','d5753e','ab5035')
   rule('ffc87a',0,224,-2,224,224);rule('ea9648',224,0,-2,224,224)
 // Rasterize once to preserve board seams, then extract congruent diamonds.
 const floor=px(512,336)
 iso(floor).top(0,0,224,224,0,'e09053')
   // Invert the projection once to paint narrow floorboards and window light.
   const shades=[
     ['a65038','bd643c','cb7541','d98549','d37d47','e8964b','ea9554'],
     ['c87644','e89958','eba660','f0ae68','e9a260','f5b571','ffc478'],
     ['de985c','ffbf72','ffcd82','ffda90','ffcf7e','ffe097','ffe7a3']
   ]
   for(let y=81;y<304;y++)for(let x=33;x<480;x++){
     const u=(y-80)+Math.floor((x-255)/2),v=u-(x-256)
     if(Math.min(u,v)<1||Math.max(u,v)>222)continue
     const row=Math.floor(v/8),s=v%8,q=(u+row*23+Math.floor(row/3)*8)%53
     let hue=2+(row*7+Math.floor((u+row*23+Math.floor(row/3)*8)/53)*13)%3
     if(s===0||q===0)hue=0
     else if(s===1)hue=5
     else if((q>=14&&q<23&&s===5)||(q>45&&s===3)||(q<10&&s===4))hue--
     else if(q>=27&&q<37&&s===3||q>16&&q<22&&s===6)hue=6
     const ray=v+Math.floor(u*.21)
     let lit=u<14||v<17?0:1
     if(u>20&&u<110&&ray>=50&&ray<193&&(ray-50)%36<32&&u%46>4)lit=2
     floor.p(x,y,shades[lit][hue])
   }
   iso(floor).rule('ffe495',0,223,0,224,223);iso(floor).rule('ffbf6a',223,0,0,223,224)
 // Half-open 2:1 diamonds. Their edges belong to one tile only.
 const plinth=d,owned=new Uint8Array(floor.a.length)
 for(let row=0;row<7;row++)for(let col=0;col<7;col++){
   part(base,'floor_'+row+'_'+col,'木地板 '+(row+1)+'行'+(col+1)+'列','tile')
   const [cx,cy]=P(col*32,row*32)
   for(let y=0;y<32;y++){
     const radius=1+2*Math.min(y,31-y)
     for(let x=cx-radius;x<cx+radius;x++){
       const index=(cy+y)*512+x
       if(owned[index]++)throw Error('Floor overlap')
       p(x,cy+y,floor.a[index]||plinth.a[index])
     }
   }
 }
 // Outside the 7×7 grid the remaining highlighted rim belongs to the platform.
 floor.a.forEach((c,i)=>{if(!owned[i]&&c)plinth.a[i]=c})
 part(base,'bridge','木栈桥','base')
   // A jetty connects the entrance to the lower edge of the viewport.
   block(130,224,55,191,-9,8,'71383b','773b32','46283a')
   for(let v=224;v<415;v+=8){
     block(130,v,55,7,-2,2,'c67945','aa513a','763538')
     rule('f3aa61',130,v,0,185,v)
     rule('d78c4e',130+(v%19),v+3,0,154+(v%19),v+3)
     for(const u of [133,181]){const [x,y]=P(u,v+3);box(x,y,x+1,y,'63363b');p(x,y+1,'ffc26c')}
   }
 part(base,'kitchen_tiles','厨房花砖','base')
   // Kitchen floor has its own tile band.
   for(let u=6;u<161;u+=10)for(let v=7;v<=47;v+=10){
     top(u,v,10,10,0,'7a6052');top(u,v,9,9,0,(u+v)%20===13?'d8a869':'e9c786')
   }
 world.plants.forEach(({origin},i)=>{
   part(base,'shade'+i,'绿植投影 '+(i+1))
   const [x,y]=world.screen(origin)
   el(x+2,y-1,12,4,'c87644')
   el(x,y-1,8,3,'9b4c38')
 })
 for(const u of [130,183]){
   if(u===130)part(pierRear,'bridge_back','栈桥后栏')
   else part(pierFront,'bridge_front','栈桥前栏')
     block(u-1,224,3,191,0,3,'f5','w2','w0')
     block(u,224,2,191,12,3,'f6','w3','w1')
     for(let v=225;v<=414;v+=22){
       block(u-1,v,4,4,-2,20,'f6','w2','w1')
       block(u-2,v-1,6,6,17,3,'w7','w4','w3')
       rule('w8',u-2,v+5,20,u+4,v+5)
     }
   }
 part(pierRear,'flag','面馆幌子')
   block(128,268,4,4,13,49,'ffcf7a','a45130','632b30')
   block(127,267,6,6,58,4,'ffd472','e98639','9e4934')
   block(129,264,2,35,55,2,'ffca6e','9a4c2f','692c31')
   side(131,273,23,22,32,'742234')
   side(131,274,21,23,30,'c62e2d')
   side(131,278,14,23,30,'ef4e2e')
   for(const v of [275,284,292])side(131,v,2,53,3,'ffe29f')
   for(const z of [24,51])side(131,274,21,z,0,'ffb752')
   const flag=(x,y,c)=>d.p(...P(131,294-x,50-y),c)
   const logo=[
    '......o...o.....','.....o...o......','......o...o.....',
    '....o...o...o...','.....o...o...o..','................',
    'oooooooooooooooo','.oooooooooooooo.','..oooooooooooo..',
    '...oooooooooo...','....oooooooo....','.....oooooo.....',
    '................','.....oooooo.....']
   logo.forEach((row,y)=>[...row].forEach((a,x)=>{if(a==='o')flag(x+2,y+5,'fff3b6')}))
 const rnd=rng(71)
 part(walls,'back','厨房后墙','base')
   block(0,0,224,5,0,65,'a04b37','e39b59','763237')
   part(walls,'left','临水侧墙','base')
   block(0,0,5,224,0,65,'ae5544','834533','285653')
   part(walls,'brick','厨房砖饰')
   for(let u=6;u<162;u+=12)for(let z=14;z<61;z+=8){
     front(u,5,11,z,7,'efb575');front(u+1,5,10,z+1,6,rnd(4)?'ffdc98':'ffd18a')
     front(u+2,5,8,z+7,0,'ffecaf')
   }
   part(walls,'wood','入口木饰面')
   for(let u=161;u<224;u+=5){
     front(u,5,4,2,62,'723c36');front(u,5,3,2,62,'974937');front(u,5,1,2,62,'ae663f')
   }
   part(walls,'skirt','侧墙护板')
   for(let s=6;s<224;s+=6){
     side(5,s,4,1,17,'224947');side(5,s,3,2,16,'397975')
     side(5,s,0,2,16,'51a087')
   }
   part(walls,'window','观景窗')
   // A broad picture window. Outside silhouettes run horizontally across the panes.
   const pane=(v0,v1,z0,z1,c,depth=6)=>side(depth,v0,v1-v0,z0,z1-z0,c)
   pane(26,203,14,58,'472931');pane(29,200,16,57,'db7e48')
   const palette=['85cee0','ade5dd','d7f4d2']
   for(let v=30;v<=199;v++){
     const x=P(6,v)[0]
     for(let z=18;z<=56;z++){
       const y=P(6,v,z)[1],k=Math.floor((v+4)/36)
       const a=38+3*Math.cos(x*.075)+Math.floor(2*Math.sin(x*.12))
       const b=30+3*Math.cos(x*.17),c=23+3*Math.sin(x*.32)
       let col=palette[z>46?0:z>38?1:2]
       if(z<a)col='65b6ac'
       if(z<b)col='3c977e'
       if(z<c)col='9bcf60'
       if((v+z)%59<4&&z>33)col='bfebe0'
       p(x,y,col)
     }
   }
   for(let v=34;v<199;v+=3){
     let [x,y]=P(6,v,20+rnd(7))
     el(x,y,3,2,rnd(2)?'65ab62':'9dcb61')
     el(x-1,y-2,2,1,rnd(2)?'c2df70':'dbeb86')
   }
   part(walls,'frame','木窗格与窗台')
   for(let v=29;v<=202;v+=17){
     pane(v,v+1,16,57,'592e31')
     if(v%34===29){pane(v+2,v+3,16,57,'a64c35');pane(v+3,v+3,17,57,'feae58')}
   }
   for(let z of [17,33,51,56]){
     pane(28,201,z,z+1,'642f2d');pane(28,201,z+2,z+2,'efa359')
   }
   block(5,25,6,180,13,3,'ffcd73','ac5035','a04630')
   rule('ffe191',11,25,16,11,205)
   part(walls,'awning','条纹窗帘')
   // Cloth shades, scalloped hem and piped trim.
   for(let v=27;v<201;v+=12){
     const red=(v-27)%24===0
     pane(v,v+11,49,59,red?'b63a31':'d7814b',10)
     pane(v+1,v+10,47,57,red?'cd4032':'ffdc8b',10)
     pane(v+2,v+9,46,55,red?'ed5939':'ffeab2',10)
     pane(v+2,v+9,48,48,red?'ffac5e':'f8bd62',10)
     pane(v+3,v+4,50,56,red?'ff7342':'fff7ce',10)
   }
   part(walls,'door','木门')
   // Noren with a gold rice bowl emblem and split ends.
   front(163,6,54,0,53,'3a2831');front(165,6,50,1,51,'273139')
   for(let u=165;u<214;u+=10){
     front(u,7,8,2,45,'452c34');front(u,7,1,2,45,'81513d')
   }
   part(walls,'noren','金碗门帘')
   for(let u=165;u<214;u+=17){
     front(u,8,15,23,29,'173744');front(u,8,14,24,26,'20545d')
     front(u+1,8,11,25,25,'247174');front(u+3,8,2,28,19,'35827a')
     front(u+1,8,12,26,0,'f8c67a')
     const [x,y]=P(u+7,8,36)
     d.pic(x-5,y-7,'...x.x.x.../..x.x.x..../...x.x.x.../.........../xxxxxxxxxxx/.xxxxxxxxx./..xxxxxxx../....xxx..../...xxxxx...',{x:'ffe59b'})
   }
   block(161,5,56,6,51,3,'ffb85d','984b39','773634')
   // Timber frame and deep glazed green eaves.
   for(const [u,v] of [[0,0],[0,217],[217,0],[1,23],[1,203],[158,0]]){
     part(walls,'post_'+u+'_'+v,'木柱 '+u+'·'+v)
     block(u,v,7,7,0,65,'ffc37b','984337','6a3333')
     front(u+1,v+7,1,1,60,'df7b42');side(u+7,v+5,1,1,60,'9c4c39')
     for(let z of [2,55,59])block(u-1,v-1,9,9,z,2,'cb7641','65323a','472737')
     block(u-1,v-1,9,9,0,4,'735142','654849','462f39')
   }
   for(let right of [false,true]){
     part(walls,right?'roof_right':'roof_left',right?'右侧青瓦檐':'左侧青瓦檐')
     let b=(u,v,w,h,z,r,t,a,s)=>right?block(v,u,h,w,z,r,t,a,s):block(u,v,w,h,z,r,t,a,s)
     b(0,0,8,224,59,6,'a95839','8a3b2f','653437')
     b(0,0,9,224,60,1,'ffab52','e57a3e','bd5733')
     b(-2,-2,12,230,64,4,'294856','24343f','252c3a')
     for(let v=0;v<226;v+=6){
       b(-2,v-1,12,4,67,2,'3c8180','336368','315763')
       b(-2,v,12,1,69,1,'6ca899','4a9286','387775')
       b(8,v-1,2,4,65,2,'488385','264656','1d3c4b')
     }
   }
   function section(e,s,len){
     let b=(v,w,z,h,t,a,c)=>e?block(220,v,3,w,z,h,t,a,c):block(v,220,w,3,z,h,t,a,c)
     b(s,len,0,4,'c36339','8d4534','673035')
     for(let i=s;i<s+len;i+=6)b(i,2,2,10,'d48a43','b15632','843531')
     b(s,len,10,4,'ffb965','a04932','653032')
     b(s,len,12,1,'ffc772','e98b48','b15937')
     const count=Math.round(len/32)
     for(let i=0;i<=count;i++){
       const v=s+Math.round(len*i/count)
       const post=(off,w,z,h,t,a,c)=>e?block(219-off,v-2-off,w,w,z,h,t,a,c):block(v-2-off,219-off,w,w,z,h,t,a,c)
       post(0,5,-4,21,'f2aa53','963c2d','6f2d32')
       post(0,5,2,1,'de8c3f','cc6035','a94837')
       post(1,7,14,3,'c5783b','863735','602e31')
       post(0,5,17,2,'ffcf75','f0a946','ca7035')
     }
   }
 part(railRear,'rail_long','正面长围栏')
 section(false,5,125)
 part(railFront,'rail_short','正面短围栏')
 section(false,185,36)
 part(railFront,'rail_side','侧面围栏')
 section(true,5,216)
 return {base,walls,pierRear,pierFront,railRear,railFront}
}
