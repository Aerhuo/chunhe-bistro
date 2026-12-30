'use strict'
const fs=require('node:fs'),path=require('node:path')
const {library,renderer}=require('./library.cjs')
const {cycle}=require('./play.js')
const png=require('./png.cjs'),px=require('../art/pixels.cjs')
const file=(name)=>path.resolve(__dirname,'..',name)
const images=library(),render=renderer(images)
const verified=require('./check.cjs')(images,render)
const w=1024,meta={},unique=new Map()
let x=0,y=0,row=0
// Shelf pack the trimmed, independently anchored sprites. Static poses share cells.
for(const [name,{w:sw,h,dx,dy,grip,sprite}] of Object.entries(images).sort((a,b)=>b[1].h-a[1].h)){
 const identity=sw+':'+Buffer.from(sprite.a.buffer).toString('base64')
 if(!unique.has(identity)){
   if(x+sw>w){x=0;y+=row+1;row=0}
   unique.set(identity,{x,y,sprite})
   row=Math.max(row,h);x+=sw+1
 }
 const slot=unique.get(identity)
 meta[name]={x:slot.x,y:slot.y,w:sw,h,dx,dy}
 if(grip)meta[name].grip=grip
}
const atlas=px(w,y+row)
for(const c of unique.values())atlas.blit(c.sprite,c.x,c.y)
const data=png(atlas)
fs.writeFileSync(file('riverside/atlas.png'),data)
fs.writeFileSync(file('riverside/atlas.json'),JSON.stringify(meta))
const js=['world.js','play.js'].map(p=>fs.readFileSync(path.join(__dirname,p),'utf8')).join('\n;\n')
const html=`<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>春和小馆 · 河畔午市</title>
<link rel="icon" href="data:,">
<style>
*{margin:0}body{display:grid;height:100vh;height:100dvh;background:#142f34;place-items:center;overflow:hidden}
canvas{display:block;width:min(100vw,152.38095vh);width:min(100vw,152.38095dvh);height:auto;image-rendering:pixelated;image-rendering:crisp-edges;box-shadow:0 0 72px #0c2229}
</style></head>
<body><canvas width="512" height="336" aria-label="河畔小馆里，厨师在翻锅，服务员在送面，三位客人临水用餐。"></canvas>
<script>
${js}
const cells=${JSON.stringify(meta)}
const ctx=document.querySelector('canvas').getContext('2d',{alpha:false})
ctx.imageSmoothingEnabled=false
const art=new Image()
function paint(id,x=0,y=0,flip=false){
 const c=cells[id]
 if(flip)ctx.setTransform(-1,0,0,1,2*x+1,0)
 ctx.drawImage(art,c.x,c.y,c.w,c.h,x+c.dx,y+c.dy,c.w,c.h)
 if(flip)ctx.resetTransform()
}
let time=38,previous=0
function update(now){
 if(previous)time=(time+Math.min(now-previous,100)/80)%cycle
 previous=now
 compose(time,cells,paint)
 requestAnimationFrame(update)
}
document.addEventListener('visibilitychange',()=>{previous=0})
art.onload=()=>requestAnimationFrame(update)
art.src='data:image/png;base64,${data.toString('base64')}'
</script></body></html>`
fs.writeFileSync(file('春和小馆-河畔.html'),html)
fs.mkdirSync(file('preview'),{recursive:true})
fs.writeFileSync(file('preview/Riverside.png'),png(render(53),3))
console.log('Verified',verified,Object.keys(meta).length,'asset references,',unique.size,'unique sprites,',atlas.w,atlas.h)
if(!process.argv.includes('--quick')){
 const encode=require('./encode.cjs')
 fs.writeFileSync(file('preview/Riverside.gif'),encode(i=>render(i+38),cycle))
 fs.writeFileSync(file('preview/Riverside-Service.gif'),encode(i=>render(i+38).crop(112,104,216,136),cycle,4))
 console.log('GIF created')
}
