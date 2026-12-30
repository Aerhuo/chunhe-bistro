'use strict'
const {canvas,fs,root,path,px,libs,assert}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const base=path.join(root,'..')
const read=(mode,file)=>fs.readFileSync(path.join(base,mode+'Shift',file))
const modes=['Side','Wall']
for(const file of ['floor.csv','shift.csv','reach.csv','fixtures.csv','bell.wav'])
 assert(read('Side',file).equals(read('Wall',file)),file+' mismatch between recordings')
const rows=read('Side','fixtures.csv').toString().trim().split('\n').slice(1).map(row=>row.split(',').map(Number))
const strikes=rows.filter((r,i)=>i>0&&r[7]>rows[i-1][7]).map(r=>r[0])
assert.equal(rows.length,525)
assert.equal(strikes.length,1)
const start=strikes[0]-48,len=160
console.log('Matched',rows.length,'frames. Ring',strikes,'close-up starts',start)
const wav=read('Side','bell.wav')
assert.equal(wav.readUInt32LE(24),44100)
assert.equal(wav.toString('ascii',36,40),'data')
function audio(name,offset,frames,fps){
 const a=Buffer.alloc(44+2*Math.round(frames*44100/fps))
 wav.copy(a,0,0,44)
 a.writeUInt32LE(a.length-8,4)
 a.writeUInt32LE(a.length-44,40)
 for(const n of strikes)wav.copy(a,44+2*Math.round((n-offset)*44100/fps),44)
 fs.writeFileSync(path.join(base,'Chime-'+name+'.wav'),a)
}
audio('full',0,rows.length,25)
audio('close',start,len,12.5)
function crop(m,n,w,h,x,y){
 const q=PNG.sync.read(read(m,'frame'+String(n).padStart(5,'0')+'.png'))
 const d=px(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)d.p(i,j,q.data.readUIntBE(4*((j+y)*q.width+x+i),3))
 return d
}
const bg='#123936',paper='#fff1d5',mint='#a9dfc8',gold='#ffd485'
function heading(v,half,detail){
 v.rect(0,0,2*half,68,bg)
 for(const [i,name] of ['短木架悬铃','独立壁铃'].entries()){
   v.label(i?'B':'A',half*i+24,34,26,gold,true)
   v.label(name,half*i+62,34,23,paper,true)
   v.label(detail,(i+1)*half-22,34,17,mint,false,'right')
 }
}
const header=canvas(1520,68)
heading(header,760,'实机局部   /   0.5 倍速')
header.save('../Chime-Header.png')
const poster=canvas(1216,68+480+54+480)
heading(poster,608,'取餐前')
for(let i=0;i<2;i++){
 const x=i*608
 poster.draw(crop(modes[i],353,152,120,284,78),x,68,4)
 poster.rect(x,548,608,54,bg)
 poster.label(i?'B    独立壁铃':'A    短木架悬铃',x+24,575,20,paper,true)
 poster.label('出餐响铃',x+588,575,17,mint,false,'right')
 poster.draw(crop(modes[i],strikes[0]+3,152,120,284,78),x,602,4)
}
poster.rect(606,68,4,1014,bg)
poster.save('../Chime-Compare.png')
