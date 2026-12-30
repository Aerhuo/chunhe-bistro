'use strict'
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {deflateSync,crc32}=require('node:zlib')
const pixels=require('../art/pixels.cjs')
const encode=require('../tools/gif.cjs')
const png=require('../tools/png.cjs')
const {board,ink,paper}=require('./board.cjs')
const output=path.join(__dirname,'..','preview')
const save=(name,data)=>fs.writeFileSync(path.join(output,name),data)
fs.mkdirSync(output,{recursive:true})
const rgb=v=>[v>>16,(v>>8)&255,v&255]
const distance=(a,b)=>(a[0]-b[0])**2*2+(a[1]-b[1])**2*3+(a[2]-b[2])**2*1.5
const nearest=(p,candidates)=>candidates.reduce((a,b)=>distance(rgb(a),rgb(p))<distance(rgb(b),rgb(p))?a:b)
const word=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function fullColor(d){
 function chunk(type,bytes){
   const block=Buffer.concat([Buffer.from(type),bytes])
   return Buffer.concat([word(bytes.length),block,word(crc32(block))])
 }
 const stride=1+d.w*3
 const buf=Buffer.alloc(stride*d.h)
 for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++)buf.writeUIntBE(d.get(x,y),y*stride+x*3+1,3)
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(d.w),word(d.h),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(buf,{level:9})),chunk('IEND',Buffer.alloc(0))])
}
// Keep every original pixel in the HTML and PNG. For GIF only, share similar
// colours between samples so that the ink mapping never changes between frames.
function reduce(items){
 const freq=new Map()
 for(const {frames} of items)for(const frame of frames){
   const weight=480*336/(frame.w*frame.h)
   for(const c of frame.a)freq.set(c,(freq.get(c)||0)+weight)
 }
 const keep=new Set([ink,paper,...items.flatMap(d=>d.colors)])
 const swatches=[...new Set([...freq.keys(),...keep])].map(color=>({color,group:[color],rgb:rgb(color),w:freq.get(color)||0}))
 while(swatches.length>255){
   let best=Infinity,a=-1,b=-1
   for(let i=0;i<swatches.length;i++)for(let j=i+1;j<swatches.length;j++){
     const x=swatches[i],y=swatches[j],fix=keep.has(x.color),fixY=keep.has(y.color)
     if(fix&&fixY)continue
     const chooseX=fix||(!fixY&&x.w>=y.w)
     const cost=distance(x.rgb,y.rgb)*(1+Math.sqrt(chooseX?y.w:x.w))
     if(cost<best){best=cost;a=chooseX?i:j;b=chooseX?j:i}
   }
   swatches[a].w+=swatches[b].w
   swatches[a].group.push(...swatches[b].group)
   swatches.splice(b,1)
 }
 const map=new Map()
 for(const {color,group} of swatches)for(const c of group)map.set(c,color)
 return a=>a.map(c=>map.get(c))
}
const probes=[
 [0x432131,0x924530,0x2c8064,0xe94c27,0xf7b56e,0xfff4d4],
 [0x572c37,0xb55f42,0x219069,0xf94c32,0xffc765,0xfff5cf],
 [0x964749,0xc67854,0x77bd9d,0xfb9e83,0xffdc92,0xfffae0],
 [0x201d42,0x364989,0x5ac8cc,0xee6669,0xffbb45,0xffebbc],
 [0x41293c,0x99553c,0x167277,0xde6338,0xffc36c,0xffedb0]
]
const items=require('./index.cjs').map((it,i)=>{
 const draw=it.make||require('./'+it.file+'.cjs')
 const frames=Array.from({length:16},(_,n)=>draw(n))
 const {w,h}=frames[0]
 const palette=new Set()
 for(const f of frames){
   assert(f.w===w&&f.h===h&&w*7===h*10,it.id+' inconsistent frame dimensions')
   assert(!f.a.includes(0),it.id+' transparent hole')
   for(const c of f.a)palette.add(c)
 }
 assert.deepEqual(draw(4).a,frames[4].a,it.id+' changed for an identical pose')
 const unique=new Set(frames.map(f=>crc32(Buffer.from(f.a.buffer))))
 assert(unique.size>=10,it.id+' missing animation')
 const colors=probes[i]?probes[i].map(v=>nearest(v,[...palette])):[...palette].sort((a,b)=>rgb(a)[1]-rgb(b)[1])
 if(it.id==='F')assert.equal(palette.size,4)
 const sheet=pixels(w*4,h*4)
 frames.forEach((f,n)=>sheet.blit(f,(n%4)*w,Math.floor(n/4)*h))
 const src='data:image/png;base64,'+(palette.size>255?fullColor(sheet):png(sheet)).toString('base64')
 console.log(it.id,it.name,w,h,palette.size+' inks',unique.size+' distinct poses')
 return {...it,w,h,frames,colors,src}
})
const embedded=items.map(({frames,make,file,...it})=>it)
const template=fs.readFileSync(path.join(__dirname,'viewer.html'),'utf8')
const boardUrl='data:image/png;base64,'+fullColor(board(items,4)).toString('base64')
const html=template.replace('__STYLES__',()=>JSON.stringify(embedded)).replace('__BOARD__',boardUrl)
fs.writeFileSync(path.join(__dirname,'..','画风对照.html'),html)
save('Styles.png',fullColor(board(items,4)))
if(!process.argv.includes('--no-gif')){
 const reduceBoard=reduce(items)
 const frames=Array.from({length:16},(_,n)=>reduceBoard(board(items,n).a))
 const still=(n,count)=>Array(count).fill(frames[n])
 const sequence=[...still(0,3),...frames,...still(15,9)]
 save('Styles.gif',encode({width:1020,height:1242,scale:1,delay:10,frames:sequence}))
}
