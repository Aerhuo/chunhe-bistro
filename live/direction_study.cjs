'use strict'
const {px,blit,meta,canvas,P,range}=require('../kit/core.cjs')
const names=['北','北偏东','东北','东偏北','东','东偏南','东南','南偏东','南','南偏西','西南','西偏南','西','西偏北','西北','北偏西']
function get(i,loaded,t=-1){
  const a=Math.min(i,16-i),flip=i>8,d=px(96,72)
  const key='s0_'+(loaded?'carry':'walk')+a+'_'+t
  const behind=meta._meta.directions.behind.includes(a)
  const body=()=>blit(d,key,48,62,flip)
  if(!behind)body()
  if(loaded){
    const [dx,dy]=meta[key].grip,x=48+(flip?-dx:dx),y=62+dy
    if(behind)blit(d,'dishTray',x,y,flip)
    blit(d,'food0_2',x,y)
  }
  if(behind)body()
  return d
}
if(require.main!==module){
  module.exports=get
  return
}
require('./view_book.cjs')(get)

// Keep the three sample poses in each column at the same gait phase.
const {rect,label,draw,save}=canvas(1332,818)
rect(0,0,1332,818,'#f7ebd4')
label('春和小馆',38,41,20,'#b44636',true)
label('同一行进方向，三种选图方式',38,89,36,'#422d36',true)
label('服务员   /   端盘步态',1294,50,20,'#755646',true,'right')
const degrees=[225,209,185,150,135,107]
const ids=degrees.map(n=>Math.round(n/22.5))
const samples=[4,8,16].map(count=>degrees.map(n=>{
  const step=360/count,offset=count===4?45:0
  return (Math.round((n-offset)/step)*step+offset)/22.5
}))
for(const [j,i] of ids.entries()){
  const x=174+192*j
  label(names[i]+'  '+degrees[j]+'°',x+91,144,18,'#674738',true,'center')
  for(const [r,n] of [4,8,16].entries()){
    const y=168+r*208,angle=samples[r][j]
    if(j===0){
      label(n+' 向',36,y+68,32,'#482937',true)
      label(360/n+'° 一档',36,y+105,17,'#815444')
    }
    rect(x,y,184,198,'#fff9eb')
    const d=get(angle,true,3)
    const c=x+92-(angle===8?0:angle>8?-17:17)
    rect(c-36,y+171,72,3,'#e6cba8')
    draw(d,c-144,y+171-62*3,3)
  }
}
save('../Directions.png')

const bar=canvas(1728,72)
bar.rect(0,0,1728,72,P.ink)
for(const [i,n] of [4,8,16].entries()){
  const x=i*576
  bar.rect(x+24,20,5,32,P.mint)
  bar.label(n+' 方向',x+46,34,29,P.light,true)
  bar.label((360/n)+'°',x+546,35,23,P.sub,false,'right')
}
bar.save('../DirectionCaption.png')

// Self-contained inspection sheet. Use the same frame cells as the game and
// precompose the occluded dishes so it needs neither an engine nor a server.
const sheet=px(96*20,72*32)
for(let i=0;i<16;i++)for(let t=0;t<20;t++)for(let row=0;row<2;row++){
  sheet.blit(get(i,!!row,t),t*96,(row*16+i)*72)
}
const {png,out}=require('../kit/core.cjs')
out('../DirectionViewer.html',`<!doctype html><html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>春和小馆 · 服务员方向对照</title>
<style>
*{box-sizing:border-box} body{font:16px "Microsoft YaHei",sans-serif;background:#f8eedc;color:#452c32;margin:0}main{max-width:1040px;margin:auto;padding:4vh 3vw}
header,nav{display:flex;gap:9px;flex-wrap:wrap;align-items:center;justify-content:space-between}
h1{font-size:clamp(20px,3vw,29px);margin:12px 0}b{color:#a03a36}section{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:20px 0}
article{background:#fffbef;text-align:center;border:1px solid #e2d1ba;border-radius:10px;padding:14px 0 8px}h2{margin:0;font-size:clamp(16px,2.8vw,25px)}
canvas{width:100%;image-rendering:pixelated}small{display:block;color:#795749;font-size:14px;margin:8px 0}
button{color:inherit;font:inherit;background:#fffbef;border:1px solid #d7c3a8;border-radius:7px;padding:9px 16px;cursor:pointer}
button:hover{border-color:#943d31}button[aria-pressed=true]{background:#964035;color:white;border-color:#964035}
#dirs{display:grid;grid-template-columns:repeat(8,1fr);gap:5px}#dirs button{padding:8px 0}#dirs button small{color:inherit;margin:4px 0 0;font-size:12px;opacity:.75}p{color:#805b48;font-size:14px}
@media(max-width:650px){#dirs{grid-template-columns:repeat(4,1fr)}button{padding:7px}section{gap:4px}article small{font-size:12px}}
</style>
<main><b>春和小馆　/　角色动作</b>
<header><h1>同一步态，三种方向数</h1><nav><button id="load">端盘</button><button id="free">空手</button><button id="pause">暂停</button><button id="step">下一帧</button></nav></header>
<section></section><div id="dirs"></div><p>点选行进方向，或按左右键换方向。空格暂停。每组使用同一时刻的行走帧，朝向根据等距地面上的角度选择。</p></main>
<script>
const names=${JSON.stringify(names)},img=new Image(),el=id=>document.getElementById(id)
let heading=9,loaded=1,frame=3,run=true
const cards=[4,8,16].map(count=>{
 const a=document.createElement('article')
 a.innerHTML='<h2>'+count+' 向</h2><canvas width="96" height="72"></canvas><small></small>'
 document.querySelector('section').append(a)
 return [count,a.querySelector('canvas').getContext('2d'),a.querySelector('small')]
})
const buttons=names.map((name,i)=>{
 const b=document.createElement('button')
 b.innerHTML=name+'<small>'+i*22.5+'°</small>'
 b.onclick=()=>{heading=i;draw()}
 el('dirs').append(b)
 return b
})
function draw(){
 if(!img.naturalWidth)return
 for(const [n,c,caption] of cards){
   const a=n===4?2:0,step=16/n,v=((heading>8?heading-16:heading)-a)/step
   const h=(16+a+step*Math.sign(v)*Math.round(Math.abs(v)))%16
   c.clearRect(0,0,96,72)
   c.fillStyle='#efd9b8';c.beginPath();c.ellipse(48,63,14,3,0,0,7);c.fill()
   c.drawImage(img,frame*96,(loaded*16+h)*72,96,72,0,0,96,72)
   caption.textContent=names[h]+' · '+h*22.5+'°'
 }
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===heading))
 el('load').setAttribute('aria-pressed',loaded===1)
 el('free').setAttribute('aria-pressed',loaded===0)
 el('pause').textContent=run?'暂停':'播放'
}
el('load').onclick=()=>{loaded=1;draw()}
el('free').onclick=()=>{loaded=0;draw()}
el('pause').onclick=()=>{run=!run;draw()}
el('step').onclick=()=>{run=false;frame=(frame+1)%20;draw()}
document.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight',' '].includes(e.key))return
 e.preventDefault()
 if(e.key===' ')run=!run
 else heading=(heading+(e.key==='ArrowRight'?1:15))%16
 draw()
}
img.onload=draw;img.src='data:image/png;base64,${png(sheet).toString('base64')}'
setInterval(()=>{if(run){frame=(frame+1)%20;draw()}},40)
</script></html>`)
