'use strict'
const {deflateSync,crc32}=require('node:zlib')
const be=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(name,buffer){
 const body=Buffer.concat([Buffer.from(name),buffer])
 return Buffer.concat([be(buffer.length),body,be(crc32(body))])
}
module.exports=function png({w,h,a,alpha},scale=1){
 const stride=w*4*scale+1,b=Buffer.alloc(stride*h*scale)
 for(let y=0;y<h;y++){
   let pos=y*scale*stride+1
   for(let x=0;x<w;x++){
     const c=a[y*w+x]
     for(let i=0;i<scale;i++)b.writeUInt32BE(c?c*256+(alpha?alpha[y*w+x]:255):0,pos+4*(x*scale+i))
   }
   for(let i=1;i<scale;i++)b.copyWithin(pos+i*stride,pos,pos+stride-1)
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
 chunk('IHDR',Buffer.concat([be(w*scale),be(h*scale),Buffer.from([8,6,0,0,0])])),
 chunk('IDAT',deflateSync(b,{level:9})),chunk('IEND',Buffer.alloc(0))])
}
