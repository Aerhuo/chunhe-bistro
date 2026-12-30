'use strict'
const px=require('../art/pixels.cjs')
const server=require('./server.cjs')

// Both intermediate cels use the same crown, with the ear, headband knot and
// single visible eye moving around it as the server turns toward the pass.
const ink={o:'301f30',z:'2b263b',h:'293149',j:'414c63',J:'62708a',k:'241d30',
 r:'a92a2b',R:'e44126',a:'ff7840',b:'ffb05a',s:'da754a',m:'ffa96d',f:'ffd593',l:'ffe6b3',
 W:'fff3d4',w:'f6d797',c:'c58862'}
const profile=[
 '.........ooooooo......',
 '.......oohhhjjjhoo....',
 '.....ookhhjJJjjjhho...',
 '....ohhhjJJjjjhhhhho..',
 '...ohhjjjhhhhhhhjjhho.',
 '..ohhjjhhhhrrRRRRRRRo.',
 '..ohhhhrrRRaaabbbbaaRo',
 '.ohrrRRaaRRRRrrrrrrrro',
 '.oRRaRRrrzhhhjjhhhhhho',
 '.oRrrhhhhhjjhhzzjhhzzo',
 '.ohhhjhhhhhzzhmszzhmo.',
 '.ohhjjhhhzzmzzffsmfmo.',
 '.ohhhhhzzmmmszffooomo.',
 '.ozhhhhzosmmzffmffffo.',
 '.ozzhhhhommzsfffoWfffo',
 '..ozzhhhoWmsffffooffo.',
 '..okkzzzzosmmfffjjffo.',
 '...okkzzzzosmmffffffo.',
 '....okkkkzzomfffffro..',
 '......ookkosmmfffffo..',
 '..........osmmffsoo...',
 '...........oooooo.....']
const threeQuarterBack=[
 '........ooooooo.......',
 '......oohhjjjjhoo.....',
 '....oohhhjJJjjjhho....',
 '...ohhhjJJjjjhhhhho...',
 '..ohhjjjhhhhhhhhjjho..',
 '.ohhjjhhhhhhhhhhhhho..',
 '.ohhhhhhhrrRRRRRRRRo..',
 'ohhhrrRRRaaabbbbbbaaRo',
 'orrRaaabbaaRRRRRRRrrro',
 'oRaRRRRrrrrhhjjhhhhho.',
 'orrhhhhhjjjhhhzzhjhho.',
 'ohhjjjhhhhhhhhzzzhzzo.',
 'ohhhhhhhhhzhhzzmszzmo.',
 'ohhjjhhhhzhhzosmmszmo.',
 'ozhhjjhhhhhzzoommzfmo.',
 '.ozhhhhhhzzzzoWmsffmo.',
 '.ozzhzhhzhzzzzosmmfo..',
 '..okzzhzhzzkzkzomffo..',
 '...okzzzzkkkzkosmoo...',
 '.....okkkkkkkoooo.....',
 '........osmmso........']
const knot='ooo....../oRaoo..../oraaRooo./.orRRaaRo/..ooRboro/..oRaro../.oRRroo../oRrooRo../ooo.oao../.....o...'
const bow='oo...oo/oWoooWo/ocWWwco/.owwwo./.owowo./owo.owo/oo...oo'

function arms(d,x,y,u,v,X,Y,far){
 const a=Math.round((x+2*u)/3),b=Math.round((y+2*v)/3)
 function stroke(x,y,X,Y,r,c){
   const steps=Math.max(1,Math.abs(x-X),Math.abs(y-Y))
   for(let i=0;i<=steps;i++)d.el(Math.round(x+(X-x)*i/steps),Math.round(y+(Y-y)*i/steps),r,r,c)
 }
 stroke(x,y,a,b,3,'k0');stroke(a,b,u,v,2,'k0');stroke(u,v,X,Y,2,'k0')
 stroke(a,b,u,v,1,'s3');stroke(u,v,X,Y,1,far?'s3':'s4')
 d.line('s5',u,v-1,X,Y-1)
 stroke(x,y,a,b,2,far?'c3':'b6');stroke(x-1,y,a-1,b,1,far?'b6':'b7')
 d.rr(X-2,Y-2,X+2,Y+2,'s0',2);d.rr(X-1,Y-1,X+1,Y+1,far?'s4':'s5')
 d.p(X,Y-1,'s6')
}
function feet(d,n){
 for(const side of [-1,1]){
   const x=48+side*3,y=n===1?61-side:n===2?62:61+side
   d.rr(x-3,47,x+3,y-2,'k0',2);d.rr(x-2,48,x+2,y-3,side===-1?'t0':'d0',1)
   d.line('t1',x-1,49,x-1,y-5)
   d.box(x-2,y-5,x+1,y-3,'b5');d.box(x-2,y-5,x-1,y-4,'b7')
   d.pic(x-3,y-4,n===1?'..ooo.../.ohhhoo./ohjJJjho/ohhhhzzo/.oooooo.':'.oooooo./ohhjjhho/ohhhhzzo/okkkkko./.ooooo..',ink)
 }
}
module.exports=function turn(carrying,n){
 if(n===0)return server('serve',carrying?0:15)
 const image=px(96,72),grip=carrying?[18,-21]:null
 const {poly,line,pic,bars}=image
 feet(image,n)
 if(n===3){
   // Match stride 2 without its one-pixel rise and lateral weight shift.
   const pose=server(carrying?'backCarry':'back',2)
   image.blit(pose.image.crop(0,0,96,51),-1,1)
   return {image,grip}
 }
 const side=n===1
 if(carrying)arms(image,side?51:46,36,side?57:54,40,65,39,true)
 else arms(image,side?51:44,36,side?53:42,42,side?53:41,48,true)
 poly('k0',42,32,53,32,56,36,54,41,58,49,56,51,40,51,38,49,41,41,40,36)
 poly('b5',43,33,52,33,55,36,52,42,42,41,41,36)
 poly('b7',44,33,52,33,53,38,44,40,42,36)
 if(side)line('t1',52,32,53,39,54,40)
 else {line('t2',42,33,46,42);line('t2',51,33,42,42)}
 poly('t1',43,40,53,39,57,49,55,50,41,50,39,49)
 poly('t2',44,40,52,40,55,48,41,48)
 poly('t3',45,40,50,40,52,48,42,48)
 line('t5',44,40,51,40);bars('t4',41,49,53)
 if(side)image.rr(53,44,56,48,'t1',1)
 pic(side?37:40,40,bow,ink)
 if(carrying)arms(image,side?47:50,36,side?52:55,45,side?62:63,41,false)
 else arms(image,side?46:50,36,side?45:51,42,side?46:51,48,false)
 if(side)pic(32,18,knot,ink)
 pic(37,13,(side?profile:threeQuarterBack).join('/'),ink)
 if(!side)pic(32,19,knot,ink)
 return {image,grip}
}
