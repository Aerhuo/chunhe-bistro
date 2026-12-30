'use strict'
const {fs,path,root,blit,canvas,px,meta,sprites,assert,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const ink='#153937',paper='#fff0d0',mint='#a9dfc8'
const {side}=meta._meta.interaction
const configs=[[],[0,1,2],[0,1,2,3]]
const moves=[[-1,0],[0,-1],[1,0],[0,1]]
const card=canvas(1080,810)
card.rect(0,0,1080,810,ink)
card.label('春和小馆    /    台面嵌铃',26,34,25,paper,true)
card.label('Godot 实机局部',1052,34,19,mint,false,'right')
card.rect(0,518,1080,292,paper)
function build(occupied,ring){
 const d=px(112,78)
 const paint=(i)=>{
   const [a,b]=moves[i]
   blit(d,'counterCell',56+(a-b)*side,29+(a+b)*side/2)
 }
 for(const i of occupied)if(i<2)paint(i)
 blit(d,'counterCell',56,29)
 blit(d,'passBell'+ring,56,29)
 blit(d,'trayShade',56,29)
 blit(d,'dishTray',56,29)
 blit(d,'food0_2',56,29)
 for(const i of occupied)if(i>1)paint(i)
 return d
}
// Exhaust all 16 neighbour masks for all 16 animation frames.
for(let r=0;r<16;r++){
 const key='passBell'+r,bell=sprites[key],bm=meta[key]
 for(let mask=0;mask<16;mask++){
   const d=build([0,1,2,3].filter(i=>mask&(1<<i)),r)
   for(let y=0;y<bell.h;y++)for(let x=0;x<bell.w;x++){
     const c=bell.get(x,y)
     if(c)assert.equal(d.get(56+bm.dx+x,29+bm.dy+y),c,'bell occluded '+[r,mask,x,y])
   }
 }
}
console.log('256 worktop combinations checked')
for(const [i,list] of configs.entries()){
 card.draw(build(list,15),12+i*360,521,3)
 card.label(['独立出餐台','三面有柜 · 留一侧','四面有柜 · 无法操作'][i],180+i*360,778,19,ink,true,'center')
}
const dir=path.join(root,'..','BellShift')
const lines=fs.readFileSync(path.join(dir,'fixtures.csv'),'utf8').trim().split('\n').slice(1).map(l=>l.split(',').map(Number))
const events=lines.filter((r,i)=>i&&r[7]>lines[i-1][7]).map(r=>r[0])
assert.equal(events.length,1)
const n=events[0]
const q=PNG.sync.read(fs.readFileSync(path.join(dir,'frame'+String(n+32).padStart(5,'0')+'.png')))
const area=px(216,90)
for(let j=0;j<90;j++)for(let i=0;i<216;i++)area.p(i,j,q.data.readUIntBE(4*((104+j)*q.width+228+i),3))
card.draw(area,0,68,5)
card.save('../BellShift-Review.png')
console.log('Strike on frame',n)

assert.equal(lines.length,525)
const bell=fs.readFileSync(path.join(dir,'bell.wav'))
assert.equal(bell.readUInt32LE(24),44100)
assert.equal(bell.toString('ascii',36,40),'data')
for(const [name,start,count,fps] of [['full',0,lines.length,25],['close',287,137,12.5]]){
 const pcm=Buffer.alloc(44+2*Math.round(count*44100/fps))
 bell.copy(pcm,0,0,44)
 pcm.writeUInt32LE(pcm.length-8,4)
 pcm.writeUInt32LE(pcm.length-44,40)
 bell.copy(pcm,44+2*Math.round((n-start)*44100/fps),44)
 fs.writeFileSync(path.join(dir,name+'.wav'),pcm)
}
