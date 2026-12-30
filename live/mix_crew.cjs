const {canvas,px,fs,root,path,assert,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const dir=path.join(root,'..',process.argv[2]||'CrewShift')
const read=file=>fs.readFileSync(path.join(dir,file))
const csv=name=>read(name+'.csv').toString().trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
const calls=csv('calls'),shift=csv('shift'),fixtures=csv('fixtures')
const inc=(rows,k)=>rows.flatMap((row,i)=>i&&+row[k]>+rows[i-1][k]?[i]:[])
const ask=inc(calls,1),order=inc(calls,2),ring=inc(fixtures,7)
const serve=shift.findIndex(r=>r[9]==='placed')
console.log('Calls',ask,'tickets',order,'ready',ring,'first delivery',serve)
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
