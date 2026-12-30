// Validate captured per-surface state and the exact order of a repeat service.
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const dir=path.join(__dirname,'..','preview',process.argv[2]||'Steady')
const read=name=>fs.readFileSync(path.join(dir,name+'.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
const shift=read('shift'),dining=read('dining'),calls=read('calls')
const tables=[[],[],[],[]],phases=[]
let both=0
for(let i=0;i<shift.length;i++){
 const seats=dining.slice(4*i,4*i+4)
 assert.equal(seats.length,4)
 assert.equal(seats[2][2],seats[3][2])
 if(seats[2][9]>=0&&seats[3][9]>=0)both++
 for(const k of [9,10]){
  const ids=seats.map(s=>+s[k]).filter(id=>id>=0)
  assert.equal(ids.length,new Set(ids).size)
 }
 for(const [j,r] of seats.entries()){
   assert.equal(+r[0],i)
   assert.equal(+r[1],j)
   assert.equal(r[9]>=0,r[10]>=0)
   assert.equal(r[9]>=0,r[8]>=0)
   if(['order','cooking','ready','carrying','pickup'].includes(r[3]))assert(+r[9]===-1)
   tables[j].push(r)
 }
}
if(path.basename(dir).endsWith('Long')){
 assert.equal(both,shift.length)
 console.log('Two separate dishes on long table',both,'frames')
 process.exit(0)
}
const seat=tables[1]
let prev=0
for(const state of ['enjoyed','refill_called','refill_claimed','refill_taking','collecting','returning_set','order','cooking','ready','pickup','carrying','placed','eat','paid']){
 const f=seat.findIndex((r,i)=>i>prev&&r[3]===state)
 assert(f>prev,state)
 phases.push([state,f])
 prev=f
}
const index=Object.fromEntries(phases)
const empty=seat.findIndex(r=>+r[9]===-1)
assert(index.collecting<empty && empty<index.returning_set)
for(let i=index.enjoyed;i<=index.paid;i++){
 const r=seat[i]
 assert.equal(+r[6],1)
 for(const k of [4,5,7])assert.equal(r[k],seat[0][k])
 if(i<empty){assert.equal(+r[8],0);assert.equal(r[9],seat[0][9])}
 if(i>=empty&&i<index.placed)assert.equal(+r[9],-1)
 if(i<index.order)assert.notEqual(+r[13],1)
 if(i>=index.refill_taking&&i<index.collecting)assert.equal(shift[i][4],'record')
 if(i===index.collecting)assert.equal(+calls[i][2],+calls[i-1][2]+1)
}
assert.equal(+seat[index.paid][11],54)
assert.equal(+seat[index.paid][12],2)
assert.equal(+shift[index.paid][12]-shift[index.paid-1][12],54)
assert(tables[2].some(r=>r[3]==='sit'))
console.log({frames:shift.length,both,index,empty})
