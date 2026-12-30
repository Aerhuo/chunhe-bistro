'use strict'
const {canvas,fs,root,path,px,libs,assert,blit,sprites,meta}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const folder=path.join(root,'..','InsetShift')
function crop(n,cx,cy,w,h){
 const q=PNG.sync.read(fs.readFileSync(path.join(folder,'frame'+String(n).padStart(5,'0')+'.png')))
 const d=px(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)d.p(i,j,q.data.readUIntBE(4*((j+cy-h/2)*q.width+i+cx-w/2),3))
 return d
}
for(const kind of ['clean','dirty','tray']){
 for(const suffix of kind==='dirty'?['_0','_1','_2']:['']){
   const a=kind+'Bin3'+suffix+'_down'+(kind==='tray'?3:4),b=kind+'Bin2'+suffix
   assert.deepEqual(sprites[a].a,sprites[b].a)
   assert.equal(meta[a].dy,meta[b].dy)
   assert.equal(meta[a].dx,meta[b].dx)
 }
}
const ink='#123936',paper='#fff1d5',mint='#a9dfc8',gold='#ffd485'
const card=canvas(1080,902)
card.rect(0,0,1080,902,ink)
card.label('春和小馆    /    嵌入式餐具柜',30,36,25,paper,true)
card.label('Godot 实机局部',1050,36,19,mint,false,'right')
card.draw(crop(321,310,144,216,108),0,72,5)
card.rect(0,612,1080,290,paper)
for(const [k,label] of ['空柜','台面 3 件','台面 3 件   +   柜内 3 件'].entries()){
 const d=px(106,74)
 for(const [i,kind] of ['clean','dirty','tray'].entries()){
   const x=27+i*26,y=24+i*13
   blit(d,kind+'Cabinet'+(k===2?6:0),x,y)
   blit(d,kind+'Bin'+(k?3:0)+(kind==='dirty'&&k?'_1':''),x,y-2)
 }
 card.draw(d,21+360*k,619,3)
 card.label(label,180+360*k,869,20,ink,true,'center')
}
card.save('../InsetShift-Review.png')
if(process.argv.includes('--card'))process.exit()
const rows=fs.readFileSync(path.join(folder,'fixtures.csv'),'utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
assert.equal(rows.length,2650)
const strikes=rows.filter((r,i)=>i>0&&r[7]>rows[i-1][7]).map(r=>r[0])
function soundtrack(name,n,events,fps){
 const bell=fs.readFileSync(path.join(folder,'bell.wav'))
 assert.equal(bell.readUInt32LE(24),44100)
 assert.equal(bell.toString('ascii',36,40),'data')
 const audio=Buffer.alloc(44+Math.round(n*44100/fps)*2)
 bell.copy(audio,0,0,44)
 audio.writeUInt32LE(audio.length-8,4)
 audio.writeUInt32LE(audio.length-44,40)
 for(const f of events)bell.copy(audio,44+Math.round(f*44100/fps)*2,44)
 fs.writeFileSync(path.join(folder,name+'.wav'),audio)
}
soundtrack('rings',rows.length,strikes,25)
console.log('Bell events',strikes)
let seq=0
const cues=[]
for(const [lo,hi,x,y,title,col,note] of [
 [108,150,285,120,'取净碗',1,'取走一只，柜内的碗随托架升起'],
 [247,288,337,144,'取托盘',3,'取出托盘，下一只回到手边'],
 [299,348,355,154,'出餐',7,'餐放稳后，台面上的铜铃响一次'],
 [1302,1348,316,167,'归还托盘',3,'第 4 只放回时，整摞往柜内沉一层'],
 [1605,1656,285,120,'放回净碗',1,'洗净的碗放回，台面仍只露出 3 只']
]){
 for(let n=lo;n<=hi;n++){
   const card=canvas(960,780)
   card.rect(0,0,960,780,ink)
   card.label(title,28,36,26,paper,true)
   card.label('Godot 实机局部    /    0.5 倍速',932,36,19,mint,false,'right')
   card.draw(crop(n,x,y,120,80),0,70,8)
   card.label(note,28,745,22,paper)
   card.label((col===7?'响铃次数  ':'柜内外总数  ')+rows[n][col],932,745,21,gold,true,'right')
   if(strikes.includes(n))cues.push(seq)
   card.save('../InsetDetail/frame'+String(seq++).padStart(4,'0')+'.png')
 }
}
soundtrack('detail',seq,cues,12.5)
console.log(seq,'frames, detail audio',cues)
