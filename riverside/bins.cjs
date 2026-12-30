'use strict'
const px=require('../art/pixels.cjs')
const bowl=require('./food.cjs').service(0,0)
const {putTray}=require('./waitress_art.cjs')

// The anchor is the first bowl's foot or the carrying grip of the first tray.
const x=18,y=24
const layer=()=>px(37,37)
// A recessed dispenser shares the counter's footprint and worktop.
// Only the near inspection glass changes with the stock below the deck.
function cabinet(kind,level){
 const {metrics:m}=require('./interaction.cjs')
 const d=require('./kitchen.cjs').counterCell()
 const ox=226-m.depth/2,oy=123-m.height+m.depth/4
 const tray=kind==='tray',used=kind==='dirty'
 // Project each column of the window on the same face as the door.
 for(let u=-10;u<=10;u++){
   const a=Math.abs(u),X=ox+u,Y=oy+Math.floor(u/2)
   d.box(X,Y+5,X,Y+14,'t1')
   d.box(X,Y+5,X,Y+13,a===10?'t3':'t0')
   if(a>=9)continue
   d.p(X,Y+13,'t4')
   for(let j=0;j<6;j++){
     // The frame follows the door. Inside it, horizontal porcelain
     // rims stay level in screen space, just like the bowls above.
     const bend=tray?0:Math.max(0,Math.abs(u)-4)>>1
     const z=level-j-Math.floor(u/2)-bend
     let ink=j<2?'162630':'1d3b41'
     if(j===level)ink='4d7774' // spring platform
     if(j<level&&a<=7){
       const band=((z%3)+3)%3
       ink=(tray?['632934','d97040','963f36']:used?['493643','cb9572','836255']:['244350','adcab4','5a8889'])[band]
     }
     if(a===8)ink=u<0?'3d7774':'23454d'
     d.p(X,Y+6+j,ink)
   }
   d.p(X,Y+12,'t0')
 }
 return d
}
function inset(n,kind,id,down){
 const d=layer(),tray=kind==='tray',dirty=kind==='dirty'
 const r=tray?15:12,t=tray?7:5
 const enamel=dirty?'765057':tray?'95412e':'276460'
 const glint=dirty?'e7a360':tray?'ffbb62':'b4e6c6'
 // Narrow enamel collar, shadowed well and flush lifting plate.
 d.el(x,y+2,r+1,t+1,'8c4830')
 d.el(x,y+1,r+1,t+1,'t0')
 d.el(x,y,r+1,t+1,glint)
 d.el(x,y,r,t+1,enamel)
 d.el(x,y,r-1,t,'1a2734')
 d.el(x,y+1,r-2,t-2,'385055')
 if(n===0)d.bars('627d72',x-6,y,x+6,x-5,y+2,x+5)
 for(let i=0;i<n;i++){
   const h=i*(tray?3:4)-down
   if(h<0){
     // The lowest piece is seen through the same fixed opening until
     // the next one covers it. Clip to the resting rim, column by column.
     const opening=layer(),piece=layer()
     for(const [target,v] of [[opening,y],[piece,y-h]]){
       if(tray)putTray(target,x,v)
       else target.blit(bowl,x-10,v-13)
     }
     piece.a.forEach((ink,k)=>{if(ink&&opening.a[k])d.a[k]=ink})
     continue
   }
   if(tray)putTray(d,x,y-h)
   else d.blit(dirty&&i===n-1?require('./food.cjs').leftovers(id):bowl,x-10,y-13-h)
 }
 if(!tray){
   d.line('t0',x-11,y-1,x-7,y+2,x+7,y+2,x+11,y-1)
   d.line(enamel,x-10,y+1,x-7,y+3,x+7,y+3,x+10,y+1)
   d.bars(glint,x-6,y+2,x-2)
 }
 for(const side of [-1,1]){
   const edge=x+side*r
   d.box(edge-1,y-2,edge+1,y+2,'t0')
   d.box(edge-1,y-2,edge+1,y,enamel)
   d.bars(glint,edge-1,y-2,edge+1)
 }
 return d
}
const rack=(n,k=0)=>inset(n,'clean',0,k)
const bucket=(n,id=0,k=0)=>inset(n,'dirty',id,k)
const trays=(n,k=0)=>inset(n,'tray',0,k)

module.exports=function registerBins(add){
 for(const kind of ['clean','dirty','tray'])for(let level=0;level<=6;level++)
   add(kind+'Cabinet'+level,cabinet(kind,level),226,123-require('./interaction.cjs').metrics.height)
 // Only the contents descend. One full stroke is identical to removing
 // the bottom visible piece. The other two move in one-pixel steps.
 for(let k=1;k<=4;k++){
   add('cleanBin3_down'+k,rack(3,k),x,y)
   for(let id=0;id<3;id++)add('dirtyBin3_'+id+'_down'+k,bucket(3,id,k),x,y)
   if(k<=3)add('trayBin3_down'+k,trays(3,k),x,y)
 }
 for(let n=0;n<=3;n++){
   add('cleanBin'+n,rack(n),x,y)
   add('dirtyBin'+n,bucket(n),x,y)
   if(n)for(let id=0;id<3;id++)add('dirtyBin'+n+'_'+id,bucket(n,id),x,y)
   add('trayBin'+n,trays(n),x,y)
 }
}
