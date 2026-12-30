'use strict'
// Periodic stretch of the restaurant veranda for a continuous tracking shot.
const {PNG}=require('../../tools/.sheets/node_modules/pngjs')
const {px,path,png,fs}=require('../../kit/core.cjs')
const {compose}=require('../../kit/tea-house.cjs')
const root=path.resolve(__dirname,'../../preview/FourRooms/Godot')
const room=require(root+'/A.json')
const out=path.resolve(__dirname,'../../preview/CastStudy/WalkFlow')
const cache={}
function art(id){
 const o=room.objects[id]
 if(cache[o.texture])return cache[o.texture]
 const i=PNG.sync.read(fs.readFileSync(root+'/textures/'+o.texture+'.png'))
 const d=px(i.width,i.height)
 d.alpha=new Uint8Array(d.a.length)
 for(let k=0;k<d.a.length;k++){
    d.alpha[k]=i.data[k*4+3]
    d.a[k]=i.data.readUIntBE(k*4,3)
 }
 return cache[o.texture]=d
}
function tile(){
 const d=px(352,200),x0=96,y0=84
 const put=(id,x,y,flip=false)=>compose(d,art(id),x+x0,y+y0,flip)
 const at=(id,x,v,flip=false)=>put(id,x,Math.floor(x/2)+v,flip)
 d.a.fill(0x397459)
 const edge=-45
 for(let row=4;row>=0;row--)for(let i=-6;i<10;i++){
    at([10,11,13,11][(i+row+8)%4],40*i-15*(row%2),edge-14-19*row,i%2===0)
 }
 for(let x=0;x<d.w;x++){
   const v=Math.floor((x-x0)/2)+y0+edge
   d.box(x,v,x,d.h-1,'ca865d')
 }
 for(let i=-4;i<=14;i++)for(let j=0;j<6;j++){
   put(68+((i%5+5)%5)*7+j,32*(i-j)-31,16*(i+j)+edge,true)
 }
 // Trim a single 32 x 16 projected segment from the wooden balustrade.
 const rail=art(238)
 for(let x=0;x<d.w;x++){
   const rx=24+(x%32)
   for(let ry=0;ry<rail.h;ry++){
     const idx=ry*rail.w+rx
     const y=y0+edge+Math.floor((x-rx-x0)/2)+ry-16
     if(rail.alpha[idx])d.p(x,y,rail.a[idx])
   }
 }
 for(let i=-2;i<=2;i++){
   const x=160*i
   put(135,x+3,Math.floor(x/2)+edge+11)
   put(136,x,Math.floor(x/2)+edge-25)
   put(135,x+41,Math.floor(x/2)+edge+29)
   put(142,x+34,Math.floor(x/2)+edge-13)
   put(203,x+93,Math.floor(x/2)+edge+52)
   put(204,x+99,Math.floor(x/2)+edge+50)
   for(const [u,v] of [[5,23],[14,28],[17,27],[34,16],[73,22],[81,19],[87,52],[122,62],[143,21],[146,23],[141,64],[48,61]]){
      d.pic(x0+x+u,y0+edge+Math.floor((u+x)/2)+v,'.a/ba/c.',{a:'ffe6cf',b:'ffb8ae',c:'da917e'})
   }
 }
 fs.writeFileSync(out+'/Veranda.png',png(d))
 // The Godot walk camera needs a continuous patio panorama. Keep the
 // decorative tile reusable by repeating the independently drawn veranda.
 const loop=px(d.w*2,d.h*2)
 for(let ty=0;ty<2;ty++)for(let tx=0;tx<2;tx++)for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){
   const i=y*d.w+x
   if(d.a[i])loop.p(tx*d.w+x,ty*d.h+y,d.a[i])
 }
 fs.writeFileSync(out+'/VerandaLoop.png',png(loop))
 const part=d.crop(32,16,128,88)
 fs.writeFileSync(out+'/Set.png',png(part,4))
 for(let i=0;i<128;i++)for(let j=0;j<88;j++){
   if(d.get(32+i,16+j)!==d.get(192+i,96+j))throw Error('Scroll seam '+i+' '+j)
 }
}
function shade(){
 const d=px(30,12)
 d.alpha=new Uint8Array(d.w*d.h)
 for(let i=0;i<d.a.length;i++){
   const r=Math.hypot((i%30-14.5)/14,(Math.floor(i/30)-5.5)/5)
   d.a[i]=0x512338
   d.alpha[i]=r<.58?80:r<.88?60:r<1?32:0
 }
 fs.writeFileSync(out+'/Shadow.png',png(d))
 const shoe=px(10,3)
 shoe.alpha=new Uint8Array(30)
 for(let z=0;z<30;z++){
    shoe.a[z]=0x482337
    const r=Math.abs(z%10-4.5)/5+Math.abs(Math.floor(z/10)-1)*.32
    shoe.alpha[z]=r<.7?108:r<1.1?60:0
 }
 fs.writeFileSync(out+'/Sole.png',png(shoe))
}
tile()
shade()

