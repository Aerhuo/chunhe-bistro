'use strict'
// Keep original pivot offsets and grip points for every distinct pose.
// Layout scenery stays in A.tscn as editable sprites, separate from the moving atlas.
const {fs,path,sprites,meta,png,px}=require('./core.cjs')
const retouch=require('./retouch.cjs')
const {petal}=require('./tea-garden.cjs')
const {sip}=require('./tea-service.cjs')
const dest=path.resolve(__dirname,'../preview/FourRooms/Godot')
const index={}, cells=new Map()
const width=1024
let x=0,y=0,h=0
function append(key,d,info){
 const hash=d.w+':'+Buffer.from(d.a.buffer).toString('base64')+(d.alpha?':'+Buffer.from(d.alpha).toString('base64'):'')
 if(!cells.has(hash)){
   if(x+d.w>width){y+=h+1;x=0;h=0}
   cells.set(hash,{d,pos:{x,y}})
   x+=d.w+1
   h=Math.max(h,d.h)
 }
 index[key]={...info,...cells.get(hash).pos}
}
for(const [key,raw] of Object.entries(sprites)){
 if(!/^(s0_|g[0-5]_|chef|cat\d|food\d|tip\d|lamp\d|steam\d|fish\d|glint\d|shadow$|saucer$)/.test(key)) continue
 append(key,retouch(key,raw),meta[key])
}
for(let i=0;i<4;i++)append('petal'+i,petal(i),{w:5,h:4,dx:-2,dy:-2})
for(let k=0;k<6;k++)for(let i=0;i<24;i++)append('g'+k+'_sip_'+i,sip(k,i),{w:32,h:34,dx:-16,dy:-34})
const atlas=px(width,y+h)
atlas.alpha=new Uint8Array(atlas.a.length).fill(255)
for(const {d,pos} of cells.values()){
  atlas.blit(d,pos.x,pos.y)
  if(d.alpha)for(let j=0;j<d.h;j++)atlas.alpha.set(d.alpha.subarray(j*d.w,(j+1)*d.w),pos.x+(pos.y+j)*width)
}
fs.writeFileSync(path.join(dest,'atlas.png'),png(atlas))
fs.writeFileSync(path.join(dest,'atlas.json'),JSON.stringify(index))
console.log('animation atlas',atlas.w,atlas.h,Object.keys(index).length,'references',cells.size,'cells')
