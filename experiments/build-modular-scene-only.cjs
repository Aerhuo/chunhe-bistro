'use strict'
const fs=require('node:fs')
const path=require('node:path')
const png=require('../tools/png.cjs')
const m=require('./modular-scene.cjs')
const {waiter,meal}=require('../v2/staff.cjs')
const {guest}=require('../v2/guests.cjs')
const {chef}=require('../v2/chef.cjs')
const enc=image=>'data:image/png;base64,'+png(image).toString('base64')
const staticAssets=m.staticNodes().map(n=>({id:n.id,x:n.x,y:n.y,z:n.z,src:enc(n.image)}))
const serverFrames=Array.from({length:16},(_,i)=>({src:enc(waiter({clip:'serve',frame:i,dir:1,empty:false}).image)}))
const guestAssets={
 blue:enc(guest(1,'right',-1,false,true,.35).image),
 yellow:enc(guest(4,'left',-1,false,true,.35).image),
 chef:enc(chef(0)),
 meal:enc(meal(false))
}
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>春和小馆 · 餐厅场景</title><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#211e24}body{display:grid;place-items:center}canvas{display:block;width:min(100vw,1440px);height:auto;max-height:100vh;image-rendering:pixelated;image-rendering:crisp-edges}</style></head><body><canvas id="canvas" width="480" height="270"></canvas><script>'use strict'
const staticAssets=${JSON.stringify(staticAssets)},serverFrames=${JSON.stringify(serverFrames)},guestAssets=${JSON.stringify(guestAssets)}
const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d'),staticCanvas=document.createElement('canvas')
staticCanvas.width=480;staticCanvas.height=270
const sc=staticCanvas.getContext('2d');ctx.imageSmoothingEnabled=false;sc.imageSmoothingEnabled=false
const images=new Map()
const load=(key,src)=>new Promise(resolve=>{const img=new Image();img.onload=()=>{images.set(key,img);resolve(img)};img.src=src})
let frame=0,last=0
Promise.all([...staticAssets.map((a,i)=>load('s'+i,a.src)),...serverFrames.map((a,i)=>load('w'+i,a.src)),...Object.entries(guestAssets).map(([k,v])=>load(k,v))]).then(()=>{
 staticAssets.slice().sort((a,b)=>a.z-b.z).forEach((a,i)=>sc.drawImage(images.get('s'+i),a.x,a.y))
 requestAnimationFrame(tick)
})
function nodes(){
 const out=[],x=145+Math.round((frame<10?frame:20-frame)*3)
 out.push({z:196,x:x-52,y:129,img:images.get('w'+frame)})
 out.push({z:184,x:65,y:117,img:images.get('blue')})
 out.push({z:181,x:310,y:113,img:images.get('yellow')})
 if(frame>=10)out.push({z:176,x:345,y:165,img:images.get('meal')})
 out.push({z:80,x:140,y:20,img:images.get('chef')})
 return out.sort((a,b)=>a.z-b.z)
}
function draw(){ctx.clearRect(0,0,480,270);ctx.drawImage(staticCanvas,0,0);for(const n of nodes())ctx.drawImage(n.img,n.x,n.y)}
function tick(now){if(now-last>70){frame=(frame+1)%16;last=now;draw()}requestAnimationFrame(tick)}
</script></body></html>`
fs.writeFileSync(path.join(__dirname,'..','模块化餐厅场景.html'),html)
console.log('Wrote scene-only modular HTML with',staticAssets.length,'static assets and',serverFrames.length,'server cels')
