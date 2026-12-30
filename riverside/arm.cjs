'use strict'
// Screen projection can shorten either segment. The joint may bend but
// extending a hand past both segment lengths is an art error.
function elbow(sx,sy,ex,ey,hx,hy,upper=10,lower=10){
 const a=upper*upper,b=lower*lower
 const valid=(x,y)=>(x-sx)**2+(y-sy)**2<=a&&(x-hx)**2+(y-hy)**2<=b
 if(valid(ex,ey))return [ex,ey]
 let best=null,score=Infinity
 for(let y=Math.max(sy-upper,hy-lower);y<=Math.min(sy+upper,hy+lower);y++){
   for(let x=Math.max(sx-upper,hx-lower);x<=Math.min(sx+upper,hx+lower);x++){
     const cost=(x-ex)**2+(y-ey)**2
     if(cost<score&&valid(x,y)){best=[x,y];score=cost}
   }
 }
 if(!best)throw Error('Arm out of reach: '+[sx,sy,ex,ey,hx,hy])
 return best
}
module.exports=elbow
