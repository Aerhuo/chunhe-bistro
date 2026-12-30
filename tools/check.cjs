// Offline unit tests for the clock, controls and all rasterized atlas placements.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const zlib=require('node:zlib')
const pixels=require('../art/pixels.cjs')
const art=require('../art/scene.cjs')
process.chdir(path.join(__dirname,'..'))
const html=fs.readFileSync('春和小馆.html','utf8')
const scene=JSON.parse(fs.readFileSync('godot/scene.json','utf8'))
const png=fs.readFileSync('godot/atlas.png')
assert(html.includes(JSON.stringify(scene)) && html.includes(png.toString('base64')))
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1]
const elements=new Map()
function element(id){
 if(!elements.has(id))elements.set(id,{
   style:{setProperty(){}},classList:{add(){},remove(){}}, dataset:{},
   addEventListener(k,fn){this[k]=fn},setAttribute(k,v){this[k]=v},
   getAttribute(){return ''},querySelector(){return element(id+'-icon')},
   getContext(){return {clearRect(){},drawImage(){}}}
 })
 return elements.get(id)
}
const doc=element('doc')
doc.getElementById=element
let tick,clock=0
const ctx=vm.createContext({
 document:doc,window:element('window'),Image:class{},performance:{now:()=>clock},
 cancelAnimationFrame(){tick=null},requestAnimationFrame(fn){tick=fn;return 1},
 clearTimeout(){},setTimeout(){}
})
vm.runInContext(script+';atlas.onload()',ctx)
const pos=()=>element('seek').value
const key=key=>doc.keydown({key,preventDefault(){}})
assert.equal(pos(),0)
tick(clock=1000);assert.equal(pos(),30)
key(' ');assert.equal(tick,null)
key('ArrowRight');assert.equal(pos(),31)
key('ArrowLeft');assert.equal(pos(),30)
key('2');key(' ');tick(clock=2000);assert.equal(pos(),45)
key('1');key('R');assert.equal(pos(),0)
tick(clock=30000);assert.equal(pos(),0)
element('seek').valueAsNumber=839;element('seek').input()
assert.equal(pos(),839)
key('ArrowRight');assert.equal(pos(),0)
console.log('Clock tests passed: play, pause, stepping, speed, seeking, restart and loop')
const blocks={}
for(let offset=8;offset<png.length;){
 const len=png.readUInt32BE(offset),type=png.toString('ascii',offset+4,offset+8)
 blocks[type]=png.subarray(offset+8,offset+8+len)
 offset+=len+12
}
const w=blocks.IHDR.readUInt32BE(0),h=blocks.IHDR.readUInt32BE(4)
const raw=zlib.inflateSync(blocks.IDAT)
assert.equal(raw.length,h*(w+1))
assert.equal(blocks.tRNS[0],0)
const atlas=pixels(w,h)
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const n=raw[(w+1)*j+i+1];atlas.a[j*w+i]=blocks.PLTE.readUIntBE(n*3,3)
}
const tiles=scene.sprites.map(([x,y,tw,th])=>atlas.crop(x,y,tw,th))
let closest=Infinity
for(let i=0;i<scene.frames.length;i++){
 let list=scene.frames[i],canvas=pixels(scene.width,scene.height)
 const t=((Math.round(17.9*scene.fps)+i)%scene.frames.length)/scene.fps
 const s=art.service(t),v=art.visitor(t)
 if(!v.seated&&!v.outside)closest=Math.min(closest,Math.hypot(s.x-v.x,s.y-v.y))
 for(let k=0;k<list.length;k+=3)canvas.blit(tiles[list[k]],list[k+1],list[k+2])
 const ref=art.render(art.frame(t))
 assert(Buffer.from(canvas.a.buffer).equals(Buffer.from(ref.a.buffer)),'Frame mismatch at '+i)
 assert(!canvas.a.includes(0),'Transparent hole at '+i)
}
assert(closest>38)
console.log('Atlas matches all '+scene.frames.length+' source frames. Closest walking NPCs: '+closest.toFixed(1)+' px')
