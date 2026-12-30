'use strict'
const {board,trayFoot}=require('./waitress_art.cjs')
const pair=require('./interaction.cjs')
const chef=require('./kitchen.cjs')

module.exports=function registerDishes(add){
 require('./sink.cjs')(add)
 add('trayDeck',board(),...trayFoot)
 // Touch poses share the exact foot anchor with the walk cycles. Reverse
 // the same clip to release a bowl or collect an empty tray.
 function pose(key,n,dir,point,mode='lift'){
   const {image,near}=chef.chefMove(mode,dir,n,point)
   add('chef_'+key+'_'+n,image,40,62,point)
   if(near.a.some(Boolean))add('chef_'+key+'_'+n+'_arm',near,40,62)
 }
 for(let n=0;n<8;n++){
   const f=[0,.08,.24,.43,.62,.8,.94,1][n]
   function lift(key,x,y,height=-15){
     pose(key,n,x<0||key.startsWith('stack')?'sw':'se',[Math.round(x+(2-x)*f),Math.round(y+(height-y)*f)])
   }
   for(let i=0;i<4;i++){
     lift('stack'+i,0,-8-4*Math.min(i,2),-18)
     lift('restock'+i,0,-8-4*Math.min(i,2))
     lift('bin'+i,...pair.bowl(Math.min(i,2)),-18)
     if(i<3){
       const y=-12-3*i
       lift('board'+i,-8,y)
     }
   }
   const down=[[2,-15],[-1,-15],[-5,-14],[-8,-13],[-10,-12],[-10,-11],[-10,-11],[-10,-11]]
   pose('pass',n,'sw',down[n],'place')
   pose('side',n,'sw',[[2,-18],[1,-18],[-2,-18],[-6,-19],[-10,-20],[-14,-22],[-16,-23],[-16,-23]][n])
   pose('cleanSide',n,'sw',[[2,-15],[1,-15],[-2,-16],[-6,-18],[-10,-20],[-14,-22],[-16,-23],[-16,-23]][n])
   pose('dip',n,'sw',pair.sinkPath[n])
   pose('wash',n,'sw',[pair.chef[0]+[0,1,2,1,0,-1,-2,-1][n],pair.chef[1]],'wash')
 }
 for(let n=0;n<24;n++){
   const {image,near,point,pan,spoon}=chef.scoop(n)
   add('chef_scoop_'+n,image,40,62,point)
   add('chef_scoop_'+n+'_arm',near,40,62)
   add('pan'+n,pan,...chef.stove)
   if(spoon&&spoon.a.some(Boolean))add('spoon'+n,spoon,...chef.stove)
 }
 add('hotWok',chef.chefWok(true),...chef.stove)
}
