'use strict'
// Use only native Godot captures for the comparison. "Shift" predates the art pass.
const {fs,path,assert,px,png,canvas,libs}=require('./core.cjs')
const {PNG}=require(libs+'/pngjs')
const dir=path.resolve(__dirname,'../preview/FourRooms')
const qa=path.join(dir,'ArtQA')
function frame(folder,n){
 const file=path.join(dir,folder,'frame'+String(n).padStart(5,'0')+'.png')
 const im=PNG.sync.read(fs.readFileSync(file))
 const d=px(im.width,im.height)
 assert.equal(d.w,512);assert.equal(d.h,336)
 for(let i=0;i<d.a.length;i++)d.a[i]=im.data.readUIntBE(i*4,3)
 return d
}
const atlas=require('../preview/FourRooms/Godot/atlas.json')
const before=JSON.parse(fs.readFileSync(path.join(qa,'atlas-before.json')))
let grips=0
for(const k in before){
 for(const attr of ['w','h','dx','dy','grip'])assert.deepEqual(atlas[k][attr],before[k][attr],k+' '+attr)
 if(before[k].grip)grips++
}
console.log('Registered sprite keys',Object.keys(before).length,'matching grip points',grips)
const current=frame('Polish',436)
fs.writeFileSync(path.join(qa,'Sakura.png'),png(current,3))
fs.copyFileSync(path.join(dir,'Polish/frame00436.png'),path.join(dir,'runtime-capture.png'))
const board=canvas(2120,1294)
board.rect(0,0,2120,1294,'#10282e')
board.label('樱下茶庭',24,40,34,'#fff0ce',true)
board.label('同一时刻的 Godot 实机画面',210,42,22,'#a3cec1')
board.label('第 436 帧    /    游戏时间 17.64 秒',2096,42,20,'#ffc4b4',false,'right')
for(let [i,folder] of ['Shift','Polish'].entries()){
 const x=i*1048+24,c=i?'#f6ad9d':'#b2d1cb'
 board.rect(x,80,1024,4,c)
 board.label(i?'精修后':'精修前',x,112,25,c,true)
 board.draw(frame(folder,436),x,140,2)
 const details=[
  ['取餐',138,176,123,4],['上菜',462,276,129,4],['用餐',436,144,161,4],['朱红纸伞',436,308,74,3]
 ]
 for(let [k,[title,t,l,top,scale]] of details.entries()){
   const xx=x+k%2*518,yy=834+Math.floor(k/2)*224
   board.rect(xx,yy,506,212,'#1d3a3e')
   board.draw(frame(folder,t).crop(l,top,384/scale,Math.floor(208/scale)),xx+2,yy+2,scale)
   board.label(title,xx+399,yy+77,18,c,true)
   board.label((t/25+.2).toFixed(2)+' 秒',xx+399,yy+112,18,'#efe9d1')
 }
}
board.save('../FourRooms/ArtQA/Compare.png')

const strip=canvas(1488,856)
strip.rect(0,0,1488,856,'#10282e')
strip.label('一杯茶',24,39,32,'#fff0ce',true)
strip.label('顾客从桌上取杯、喝茶、放回的实机动作',170,42,22,'#b4d4cb')
strip.label('Godot   /   25 fps',1464,42,18,'#ffc4b4',false,'right')
for(const [r,[name,folder,times]] of [
 ['精修前','Shift',[628,638,643,648,655,660]],
 ['精修后','Polish',[628,638,643,648,655,660]],
 ['放回茶杯','Polish',[668,673,676,680,685,692]]
].entries()){
 const tint=r?'#f6ad9d':'#b2d1cb',y=79+r*254
 strip.label(name,24,y+16,19,tint,true)
 strip.rect(125,y+15,1339,1,'#35545a')
 for(let [j,n] of times.entries()){
   const x=24+241*j
   strip.draw(frame(folder,n).crop(303,128,78,60),x,y+38,3)
   strip.label((n/25+.2).toFixed(2)+' 秒',x+117,y+235,16,'#ead5b5',false,'center')
 }
}
strip.save('../FourRooms/ArtQA/Tea.png')
