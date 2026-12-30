'use strict'
const px=require('../art/pixels.cjs')
const {project:P}=require('./world.js')
function iso(d,project=P) {
 const {poly,line}=d
 function top(u,v,w,l,z,c){
   poly(c,...project(u,v,z),...project(u+w,v,z),...project(u+w,v+l,z),...project(u,v+l,z))
 }
 function front(u,v,w,z,h,c){
   const a=project(u,v,z),b=project(u+w,v,z)
   for(let x=a[0];x<=b[0];x++){
     const y=project(u+x-a[0],v,z)[1];d.box(x,y-h,x,y,c)
   }
 }
 function side(u,v,l,z,h,c){
   for(let t=0;t<=l;t++){
     const [x,y]=project(u,v+t,z);d.box(x,y-h,x,y,c)
   }
 }
 function block(u,v,w,l,z,h,t,a,b){
   front(u,v+l,w,z,h,a);side(u+w,v,l,z,h,b);top(u,v,w,l,z+h,t)
 }
 function rule(c,u,v,z,U,V,Z=z){line(c,...project(u,v,z),...project(U,V,Z))}
 return {project,top,front,side,block,rule}
}
function sheet(draw){
 const d=px(512,336)
 draw(d,iso(d))
 return d
}
function rng(seed){
 let n=seed>>>0
 return max=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return Math.floor(n/4294967296*max)}
}
module.exports={px,iso,sheet,P,rng}
