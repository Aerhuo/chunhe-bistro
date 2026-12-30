'use strict'
// Check pixel correspondence between the captured Godot viewport and the cel atlas.
const {path,fs,assert,libs}=require('../../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const {dressed,foot,shoeAt}=require('./draw.cjs')
const {costume}=require('./cloth.cjs')
const vapor=require('./vapor.cjs')
const out=path.resolve(__dirname,'../../preview/CastStudy/WalkFlow')
const cells=[false,'half',true].flatMap(blink=>[false,true].map(
  carry=>Array.from({length:20},(_,i)=>dressed(i,carry,blink))))
const blinkStarts=[27,105,167,246,336,410]
// Both eyes must close together, with no pupil left on the outside corner.
for(let r=2;r<6;r++)for(let t=0;t<20;t++){
 const base=cells[r%2][t],cel=cells[r][t]
 for(let j=0;j<cel.a.length;j++){
   const x=j%cel.w,y=Math.floor(j/cel.w)
   if(x>=22&&x<=30&&(x-22)%6<3&&y>=14&&y<=16){
     assert.equal(cel.get(x,y),cel.get(22+(x-22)%6,y))
     if(r>=4&&y!==15)assert.equal(cel.get(x,y),base.get(25,15))
   }else assert.equal(cel.a[j],base.a[j],'Blink moved the face or body')
 }
}
// Check the art independently of the renderer. A detached line still
// matches the atlas perfectly if the line is in the source drawing.
const fabric=Array.from({length:20},(_,t)=>costume(t))
for(const [t,d] of fabric.entries()){
 for(let y=28;y<=42;y++){
   const row=d.a.subarray(y*d.w,(y+1)*d.w)
   const first=row.findIndex(Boolean),last=row.findLastIndex(Boolean)
   assert(first>=0&&row.subarray(first,last+1).every(Boolean),'Split apron at '+[t,y])
 }
 // The heel post and the forefoot must be distinct below the arch.
 const shoe=shoeAt(t)
 assert(shoe.some(r=>/KK\.+K/.test(r)),'Missing heel gap at '+t)
 assert(shoe.at(-1).includes('KK'),'Missing contact at '+t)
}
function checkOutline(cycle,first,last){
 for(let t=0;t<20;t++){
   const a=cycle[(t+19)%20],b=cycle[t],c=cycle[(t+1)%20]
   for(let y=first;y<=last;y++)for(let x=1;x<36;x++){
     const before=!!a.get(x,y),now=!!b.get(x,y),after=!!c.get(x,y)
     assert(before!==after||now===before,'One-frame edge at '+[t,x,y])
     const count=[b.get(x-1,y),b.get(x+1,y),b.get(x,y-1),b.get(x,y+1)].filter(Boolean).length
     assert(now?count>=2:count<4,'Spike or pinhole at '+[t,x,y])
   }
 }
}
checkOutline(fabric,28,42)
// Include the ponytail, moving sleeves and apron. The feet cross below.
for(const cycle of cells)checkOutline(cycle,12,44)
const serving=cells[1]
const patch=(f,x,y,w,h)=>f.crop(x,y,w,h).a.join(',')
assert(new Set(serving.map(f=>patch(f,13,27,12,13))).size>=4,'Frozen sleeve')
assert.equal(new Set(serving.map(f=>patch(f,25,29,25,9))).size,1,'Grip slipped')
const heat=vapor.sheet(),{frames,offset}=vapor.layout
const vaporSize=heat.w/frames
const anchors=require(path.join(out,'B-walk.json')).bowl
const clean=[]
let n=0,err=0,planted=0,steamPixels=0
for(let i=0;i<460;i++){
 const img=PNG.sync.read(fs.readFileSync(path.join(out,'frames','f'+String(i).padStart(4,'0')+'.png')))
 const close=i>=140,t=close?(i-140)%160:i%70
 const carrying=close?i>=300:i>=70
 const start=blinkStarts.find(s=>i>=s&&i<s+4)
 const lid=start===undefined?0:[1,2,2,1][i-start]
 const frame=cells[Number(carrying)+2*lid][t%20]
 const x=close?96:60+t,y=close?84:72+Math.floor(t/2)
 // Both tracking passes have the same backdrop. Use the empty-handed shot
 // as the reference for the independently composited steam on the second.
 if(close&&!carrying)clean[t]=img.data
 if(close&&carrying){
   const [bx,by]=anchors[t%20]
   let visible=0
   for(let v=0;v<heat.h;v++)for(let u=0;u<vaporSize;u++){
     const src=v*heat.w+i%frames*vaporSize+u
     const alpha=heat.alpha[src]/255
     if(!alpha)continue
     const dx=bx+offset[0]+u,dy=by+offset[1]+v
     assert(!frame.get(dx,dy),'Steam overlaps food or face')
     const dst=((y-53+dy)*img.width+x-21+dx)*4
     for(let c=0;c<3;c++){
       const rgb=(heat.a[src]>>((2-c)*8))&255
       const expected=Math.round(rgb*alpha+clean[t][dst+c]*(1-alpha))
       assert(Math.abs(img.data[dst+c]-expected)<=1,'Steam mismatch at '+i)
     }
     visible++
   }
   assert(visible>0,'Steam disappeared at '+i)
   steamPixels+=visible
 }
 for(let z=0;z<frame.a.length;z++){
    const c=frame.a[z];if(!c)continue
    const sx=x-21+z%frame.w,sy=y-53+Math.floor(z/frame.w)
    if(close)assert(sx>=32 && sx<160 && sy>=19 && sy<99,'Cropped actor at '+i)
    const at=(sy*img.width+sx)*4
    const actual=img.data.readUIntBE(at,3)
    n++
    if(actual!==c)err++
 }
 for(const near of [true,false]){
   const p=foot(t,near)
   if(p.k===0||p.k>10||!t)continue
   const prev=foot(t-1,near)
   assert.equal(p.x+t,prev.x+t-1)
   assert.equal(p.y+Math.floor(t/2),prev.y+Math.floor((t-1)/2))
   planted++
 }
}
console.log({frames:460,planted,pixels:n,steamPixels,discrepancies:err})
assert.equal(err,0)

