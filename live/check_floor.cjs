'use strict'
// Compare independently placed floor sprites with the painted floor, and
// show the actual occupied cells reported by the running Godot scene.
const {assert,meta,sprites,blit,canvas,px,fs,path,root,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const name=process.argv[2]||'GalleyShift'
const dir=path.join(root,'..',name)
const tiles=fs.readFileSync(path.join(dir,'floor.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
const ground=px(512,336),source=require('../riverside/tiles.cjs').foundation({...meta.base,sprite:sprites.base})
blit(ground,'groundFrame')
assert.equal(tiles.length,72)
const occupied=new Map()
for(const [u,v,x,y,key,kind] of tiles){
 assert.equal(+x,226+26*(u-v))
 assert.equal(+y,123+13*(+u + +v))
 assert(!occupied.has(u+','+v))
 occupied.set(u+','+v,kind)
 blit(ground,key,+x,+y)
}
assert(ground.a.every((c,i)=>source.a[i]===c),'floor seam or missing pixel')
for(const [u,v,,,key,kind] of tiles){
 if(kind!=='table')continue
 const neighbors=[[1,0],[-1,0],[0,1],[0,-1]].map(([du,dv])=>occupied.get((+u+du)+','+(+v+dv)))
 assert(neighbors.includes('chair')&&neighbors.includes('access'),key)
}
for(let u=0;u<6;u++){
 assert.equal(occupied.get(u+',-2'),'storage')
 assert.equal(occupied.get(u+',-1'),'access')
 assert.equal(occupied.get(u+',0'),'counter')
}
console.log('72 cell centres, floor pixels, seats and serving cells OK')
function crop(folder,i,x,y,w,h){
 const file=path.join(root,'..',folder,'frame'+String(i).padStart(5,'0')+'.png')
 const img=PNG.sync.read(fs.readFileSync(file)),d=px(w,h)
 for(let j=0;j<h;j++)for(let k=0;k<w;k++)d.p(k,j,img.data.readUIntBE(4*((y+j)*512+x+k),3))
 return d
}
const cream='#fff4de',ink='#20443e'
const pickup=fs.readFileSync(path.join(dir,'shift.csv'),'utf8').split(/\r?\n/).find(r=>r.includes(',counterServe,13,'))
const shot=canvas(1080,474)
shot.rect(0,0,1080,474,cream)
for(const [i,tag] of ['调整前  /  鞋尖压住柜面','调整后  /  双脚落在过道里'].entries()){
 const x=16+532*i
 shot.label(tag,x,28,20,ink,true)
 shot.draw(crop(i?name:'FourNeighbors',i?Number(pickup.split(',')[0]):401,272,128,129,102),x,50,4)
}
shot.save('../'+name+'-BeforeAfter.png')
const sheet=canvas(1024,654),ctx=sheet.ctx
sheet.rect(0,0,1024,654,cream)
sheet.label('春和小馆    /    地板与家具占格',32,36,23,ink,true)
sheet.label('8 × 9     每格 26 × 26',991,36,18,ink,false,'right')
sheet.draw(ground.crop(24,78,464,244),48,72,2)
const kinds={storage:['#1c4955','柜'],table:['#98452f','桌'],counter:['#197574','柜'],access:['#f8cd6c','站'],chair:['#37547c','座'],stool:['#37547c','凳'],plant:['#526c3d','植'],sideboard:['#734339','边柜']}
for(const [u,v,x,y,key,kind] of tiles){
 const cx=x*2,cy=72+(y-78)*2
 ctx.beginPath();ctx.moveTo(cx,cy-26);ctx.lineTo(cx+52,cy);ctx.lineTo(cx,cy+26);ctx.lineTo(cx-52,cy);ctx.closePath()
 ctx.strokeStyle='#864d3588';ctx.lineWidth=1.5;ctx.stroke()
 if(!kinds[kind])continue
 const [c,t]=kinds[kind]
 ctx.fillStyle=c;ctx.fill()
 sheet.label(t,cx,cy,17,kind==='access'?ink:cream,true,'center')
}
sheet.label('站 ＝ 预留操作位       座 ＝ 顾客座位       凳 ＝ 备用凳       植 ＝ 绿植',512,598,18,ink,true,'center')
sheet.label('浅色木纹为未占用的地板。最下排沿房间外沿裁边。',512,630,16,ink,false,'center')
sheet.save('../'+name+'-Floor.png')
