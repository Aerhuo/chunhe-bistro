// Measure the same pixel of the planted shoe between successive 25 Hz samples.
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const {foot}=require('../riverside/waitress_base.cjs')
const dir=path.join(__dirname,'..','preview',process.argv[2]||'ServeShift')
const rows=fs.readFileSync(path.join(dir,'shift.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
let count=0,slips=0, jumps=0, checks=0
function stance(r){
 const t=+r[5],rear=[2,14].includes(+r[14]),near=t<10,f=foot(t,near),sign=near?1:-1
 const x=f.x+(rear?2*sign:0)
 const y=rear?(near?2:0)-f.y+t%2:f.y
 return [+r[2]+(r[6]==='1'?-x:x),+r[3]+y,near]
}
for(let i=1;i<rows.length;i++){
 const a=rows[i-1],b=rows[i]
 if(!['walk','back','carry','backCarry'].includes(a[4])||b[4]!==a[4]||b[14]!==a[14])continue
 const r=stance(a),s=stance(b)
 const dy=(+b[3])-(+a[3])
 checks++
 if(([2,14].includes(+a[14])?1:-1)*dy>0)jumps++
 if(s[2]!==r[2])continue
 count++
 if(r[0]!==s[0]||r[1]!==s[1]){if(slips<3)console.log(i,r,s);slips++}
}
console.log({frames:rows.length,checks,jumps,count,slips})
assert(count>100 && jumps===0 && slips===0)
const trace=fs.readFileSync(path.join(dir,'calls.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(r=>r.split(','))
assert.equal(trace.length,rows.length)
const bells=[],tickets=[]
for(let f=1;f<rows.length;f++){
 if(+trace[f][1]>+trace[f-1][1])bells.push(f)
 if(+trace[f][2]>+trace[f-1][2])tickets.push(f)
}
for(const col of [9,11]){
 const states=rows.map(r=>r[col])
 const bell=bells.find(f=>['called','claimed'].includes(states[f]))
 const give=states.indexOf('receiving'),read=states.indexOf('reading'),take=states.indexOf('taking'),done=states.indexOf('order')
 assert(bell>0 && bell<give && give<read && read<take && take<done)
 assert.equal(rows[read][4],'give')
 assert.equal(+rows[read][5],11)
 assert.equal(rows[take][4],'record')
 assert(tickets.includes(done))
 assert.equal(bells.filter(f=>f>=bell&&f<=done&&['claimed','called'].includes(states[f])&&states[f-1]==='waiting_menu').length,1)
 const anchor=rows[give].slice(2,4)
 for(let f=give;f<=done;f++){
   assert.deepEqual(rows[f].slice(2,4),anchor)
   assert(['give','listen','record'].includes(rows[f][4]))
   assert.equal(trace[f][3],'order')
   assert.equal(+trace[f][4],col-9)
 }
 console.log({table:col-9,bell,give,read,take,done,anchor})
}
