// Run with Node.js. No packages, local server, or network required.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const pixels=require('../art/pixels.cjs')
const png=require('../tools/png.cjs')
const gif=require('../tools/gif.cjs')
const {W,H,duration,fps,sprites,frame,render}=require('./scene.cjs')
process.chdir(path.join(__dirname,'..'))
fs.mkdirSync('v2/godot',{recursive:true})
for(const file of ['main.gd','main.tscn','project.godot']){
  const source=fs.readFileSync('godot/'+file,'utf8')
  fs.writeFileSync('v2/godot/'+file,source.replace('春和小馆 · 午市','春和小馆 · 动作 02'))
}
fs.mkdirSync('preview',{recursive:true})
const opening=17.9
const frames=Array.from({length:fps*duration},(_,i)=>frame(((Math.round(opening*fps)+i)%(fps*duration))/fps))
const gifFrames=process.argv.includes('--no-gif')?[]:Array.from({length:duration*20},(_,i)=>frame(((Math.round(opening*20)+i)%(20*duration))/20))
// Pack sprites by height using one transparent guard pixel along edges.
let regions=[],x=1,y=1,row=0
const width=1024
for(const id of sprites.map((_,i)=>i).sort((a,b)=>sprites[b].h-sprites[a].h)){
 const {w,h}=sprites[id]
 if(x+w+1>width){x=1;y+=row+2;row=0}
 regions[id]=[x,y,w,h];x+=w+2;row=Math.max(row,h)
}
const atlas=pixels(width,y+row+1)
regions.forEach(([x,y],i)=>atlas.blit(sprites[i],x,y))
const data={width:W,height:H,fps,sprites:regions,frames}
for(const [i,frame] of frames.entries()){
 assert.equal(frame.length%3,0)
 for(let j=0;j<frame.length;j+=3){
  const [id,x,y]=frame.slice(j,j+3)
  assert(sprites[id]&&Number.isInteger(x)&&Number.isInteger(y),'Bad placement in frame '+i)
 }
}
const atlasData=png(atlas),json=JSON.stringify(data)
fs.writeFileSync('v2/godot/atlas.png',atlasData)
fs.writeFileSync('v2/godot/scene.json',json)
const html=fs.readFileSync('tools/viewer.html','utf8').replace('__SCENE_JSON__',json).replace('__ATLAS_URL__','data:image/png;base64,'+atlasData.toString('base64'))
assert(!html.includes('__ATLAS_URL__')&&!html.includes('__SCENE_JSON__'))
fs.writeFileSync('春和小馆-V2.html',html.replace('<title>春和小馆 · 午市','<title>春和小馆 · 午市 V2'))
const compare=require('./compare.cjs')
const old=JSON.parse(fs.readFileSync('godot/scene.json','utf8'))
fs.writeFileSync('动作对照.html',compare(old,fs.readFileSync('godot/atlas.png'),data,atlasData))
fs.writeFileSync('preview/Lunch-V2.png',png(render(frames[0]),3))
require('./export.cjs')()
console.log({frames:frames.length,sprites:sprites.length,atlas:[atlas.w,atlas.h],bytes:Buffer.byteLength(html)})
if(gifFrames.length){
 fs.writeFileSync('preview/Compare-V2.gif',require('./compare-gif.cjs')())
 fs.writeFileSync('preview/Chef-V2.gif',require('./compare-gif.cjs')('chef'))
 const animation=gif({width:W,height:H,frames:gifFrames.map(f=>render(f).a),delay:5,scale:2})
 fs.writeFileSync('preview/Lunch-V2.gif',animation)
 console.log('GIF',gifFrames.length,animation.length)
}
