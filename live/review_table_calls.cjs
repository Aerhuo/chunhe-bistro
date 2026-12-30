const {canvas,px,fs,root,path,assert,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const dir=path.join(root,'..','CallShift')
const read=file=>fs.readFileSync(path.join(dir,file))
function crop(n,x,y,w,h){
 const q=PNG.sync.read(read('frame'+String(n).padStart(5,'0')+'.png'))
 const d=px(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)d.p(i,j,q.data.readUIntBE(4*((j+y)*q.width+i+x),3))
 return d
}

const csv=name=>read(name+'.csv').toString().trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
const calls=csv('calls'),shift=csv('shift'),fixtures=csv('fixtures')
const inc=(rows,k)=>rows.flatMap((row,i)=>i&&+row[k]>+rows[i-1][k]?[i]:[])
const ask=inc(calls,1),order=inc(calls,2),ring=inc(fixtures,7)
const serve=shift.findIndex(r=>r[9]==='placed')
console.log('Calls',ask,'tickets',order,'ready',ring,'first delivery',serve)
assert.equal(calls.length,850)
assert.equal(ask.length,2)
assert.equal(order.length,2)
assert(ask[0]<order[0]&&order[0]<ring[0]&&ring[0]<serve)
for(const [i,n] of order.entries()){
 assert.equal(calls[n][4],i===0?'0':'2')
 assert.equal(shift[n][4],'record')
}
function mix(name,start,count,fps){
 const table=read('table.wav'),bell=read('bell.wav')
 const pcm=Buffer.alloc(44+Math.round(44100*count/fps)*2)
 table.copy(pcm,0,0,44)
 for(const [wav,events,gain] of [[table,ask,0.7943],[bell,ring,1]]){
   assert.equal(wav.toString('ascii',36,40),'data')
   assert.equal(wav.readUInt32LE(24),44100)
   for(const f of events)if(f>=start&&f<start+count){
     const offset=Math.round((f-start)*44100/fps)*2
     for(let j=44;j<wav.length&&offset+j<pcm.length;j+=2){
       const value=pcm.readInt16LE(offset+j)+Math.round(gain*wav.readInt16LE(j))
       pcm.writeInt16LE(value,offset+j)
     }
   }
 }
 pcm.writeUInt32LE(pcm.length-8,4)
 pcm.writeUInt32LE(pcm.length-44,40)
 fs.writeFileSync(path.join(dir,name+'.wav'),pcm)
}
mix('full',0,calls.length,25)
mix('detail',0,135,12.5)
const v=canvas(1200,448)
v.rect(0,0,1200,448,'#133a39')
for(const [i,[frame,label]] of [[ask[0]+4,'01    顾客按铃'],[order[0]-17,'02    服务员记单'],[serve+27,'03    送餐到桌']].entries()){
 const x=400*i
 v.label(label,x+22,33,21,'#ffe9bb',true)
 v.draw(crop(frame,103,141,100,94),x,66,4)
}
v.rect(398,66,4,380,'#133a39')
v.rect(798,66,4,380,'#133a39')
v.save('../CallShift-Story.png')
