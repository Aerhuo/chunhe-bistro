'use strict'
// Straight-alpha, warm ivory wisps. Origin is relative to the food sprite.
const px=require('../../art/pixels.cjs')
const layout={offset:[2,-14],frames:32}
const size=16, tau=Math.PI*2
function sheet(){
 const d=px(size*layout.frames,size)
 d.alpha=new Uint8Array(d.a.length)
 for(let t=0;t<layout.frames;t++){
   // The crest travels up the strand. The two plumes take turns so the
   // entire effect never blinks out between exposures.
   for(const [root,base,height,lag] of [[6,13,13,0],[11,14,11,0.48]]){
     const phase=t/layout.frames+lag
     for(let h=0;h<height;h++){
       const u=h/height, wave=tau*(phase-u*0.94)
       const x=root-2.6*u+Math.sin(wave)*Math.min(h*0.34,1.35)
       const alpha=(0.12+0.88*(0.5+0.5*Math.cos(wave-0.55)))*(1-u*u)
       // Vary coverage between adjacent source pixels to avoid a hard
       // sideways snap. No filtering or sprite scaling in the engine.
       for(let i=Math.floor(x);i<=Math.ceil(x);i++){
         const coverage=Math.min(1,1.24-Math.abs(i-x))
         const a=Math.round(220*alpha*coverage)
         if(a<12)continue
         const sx=t*size+i,y=base-h
         d.p(sx,y,'fff9e5')
         d.alpha[y*d.w+sx]=a
       }
     }
   }
 }
 return d
}
module.exports={layout,sheet}
