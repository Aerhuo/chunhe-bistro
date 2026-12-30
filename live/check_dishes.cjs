'use strict'
// Inspect a capture, not a mock animation. Verify the set tracked by each
// actor against rim pixels in the frame Godot actually drew.
const {fs,path,libs,assert,root,sprites,meta}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const food=require('../riverside/food.cjs').service
const dir=path.join(root,'..',process.argv[2]||'FourMotion')
const [header,...lines]=fs.readFileSync(path.join(dir,'shift.csv'),'utf8').trim().split(/\r?\n/)
const fields=header.split(',')
const rows=lines.map(line=>Object.fromEntries(line.split(',').map((value,i)=>[fields[i],value])))
const frames=fs.readdirSync(dir).filter(name=>/^frame\d+\.png$/.test(name))
assert.equal(frames.length,rows.length)
const empty=food(0,0)
const rim=[]
for(let y=0;y<14;y++)for(let x=0;x<21;x++){
 const c=empty.get(x,y)
 if(!c||c===0x49283a||![0,1,2].every(id=>[0,1,2].every(n=>food(id,n).get(x,y)===c)))continue
 rim.push([x-10,y-13,c])
}
let largest=0,tracked=0,returned=0,loaded=0,unloaded=0
// A guest may pass in front of a stationary order. Only classify it as
// occluded if one translated guest sprite explains every missing rim pixel.
function foreground(frame,x,y){
 const observed=rim.map(([u,v])=>[u,v,frame.data.readUIntBE(4*((y+v)*frame.width+x+u),3)])
 for(const [key,d] of Object.entries(sprites)){
   if(!/^g\d+_(walk|back)_/.test(key))continue
   for(const sign of [-1,1])for(let cy=0;cy<d.h;cy++)for(let cx=0;cx<d.w;cx++){
     if(!observed.every(([u,v,c])=>d.get(cx+sign*u,cy+v)===c))continue
     let identical=0
     for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){
       const col=d.get(i,j)
       if(col&&col===frame.data.readUIntBE(4*((y+j-cy)*frame.width+x+sign*(i-cx)),3))identical++
     }
     if(identical>150)return key
   }
 }
 return null
}
// For a straight back turn, the actor may cover the entire bowl.
// Require the logged grip and every obscured pixel to match the actual pose.
function coveredByServer(row,frame,x,y){
 if(row.clip!=='backCarry'||row.held!=='1'||row.server_pose!=='s0_backTurn_0')return false
 const cell=meta[row.server_pose],art=sprites[row.server_pose],sign=+row.mirror?-1:1
 if(x!==+row.x+sign*cell.grip[0]||y!==+row.y+cell.grip[1])return false
 return rim.every(([u,v])=>{
   const color=art.get(sign*(x+u-row.x)-cell.dx,y+v-row.y-cell.dy)
   return color&&color===frame.data.readUIntBE(4*((y+v)*frame.width+x+u),3)
 })&&row.server_pose
}
const missing=[],minima={},crossings=[]
let rinsed=0,dirtyTrips=0,faces=0
for(const [i,row] of rows.entries()){
 assert.equal(+row.frame,i)
 assert.equal(+row.directions,4)
 const prev=rows[i-1]
 let mirrorDx=0
 if(prev&&prev.held==='1'&&row.held==='1'&&prev.mirror!==row.mirror&&
    ![prev,row].some(r=>r.clip==='turn'||r.server_pose.includes('Turn'))){
    assert(row.server_set===prev.server_set&&row.server_tray===prev.server_tray)
    for(const r of [prev,row]){
      assert.equal(+r['d'+r.server_set+'x'],+r.x+(+r.mirror?-18:18))
      assert.equal(+r['d'+r.server_set+'y'],+r.y-22)
    }
    mirrorDx=+row.mirror?-36:36
 }
 if(row.rack!==undefined){
   for(let id=0;id<3;id++){
     const x='t'+id+'x',y='t'+id+'y'
     if(prev)assert(Math.hypot(row[x]-prev[x]-(id===+row.server_tray?mirrorDx:0),row[y]-prev[y])<=6.1,'tray jump at '+i)
     if(id===+row.server_tray && +row.server_set<0){
       assert(['unload','retract','carry','stow'].includes(row.clip))
       if(row.clip==='carry'){
         assert.equal(row.server_pose,'s0_carry6_'+row.pose)
         assert.equal(+row.mirror,0)
         assert.equal(+row[x],+row.x+18)
         assert.equal(+row[y],+row.y-22)
       }
     }else if(id===+row.server_tray && row.clip!=='unload'){
       assert(+row.server_set>=0)
       assert.equal(row[x],row['d'+row.server_set+'x'])
       assert.equal(row[y],row['d'+row.server_set+'y'])
     }
   }
   if(prev&&prev.rack!==row.rack){
     const stacking=+row.rack>+prev.rack
     const sorting = 'chef_tray' in row
     const direct=stacking&&row.clip==='stow'
     const owner=sorting&&!direct?'chef_tray':'server_tray'
     const tray=stacking?prev[owner]:row[owner]
     if(direct)assert.equal(prev.clip,'stow')
     else if(sorting)assert.equal(stacking?prev.kitchen:row.kitchen,stacking?'store':'raise')
     else assert.equal(row.clip,'rack')
     assert.notEqual(tray,'-1')
     for(const axis of ['x','y']){
       assert.equal(row['t'+tray+axis],prev['t'+tray+axis])
       if(!sorting||!stacking)assert.equal(row['d'+(sorting?row.chef_set:row.server_set)+axis],row['t'+tray+axis])
     }
     if(stacking)unloaded++
     else loaded++
   }
 }
 if(prev){
   for(let id=0;id<4;id++){
     const x='d'+id+'x',y='d'+id+'y'
     const dist=Math.hypot(row[x]-prev[x]-(id===+row.server_set?mirrorDx:0),row[y]-prev[y])
     assert(dist<=6.1,'set '+id+' jumped at '+i)
     largest=Math.max(largest,dist)
     const tag='r'+id
     if(+prev[tag]>=0&&row[tag]!==prev[tag]){
       assert.equal(prev.kitchen,'wash')
       assert.equal(row.kitchen,'drain')
       assert.equal(+row[tag],-1)
       assert.equal(+row.chef_set,id)
       rinsed++
     }
   }
   if(row.used!==prev.used){
     const adding=+row.used>+prev.used
     const direct=adding&&row.clip==='unload'
     const id=adding?(direct?prev.server_set:prev.chef_set):row.chef_set
     if(direct && row.r0!==undefined){
       assert(+row['r'+id]>=0)
       dirtyTrips++
     }
     if(!direct)assert.equal(adding?prev.kitchen:row.kitchen,adding?'sort':'unload')
     for(const axis of ['x','y'])assert.equal(row['d'+id+axis],prev['d'+id+axis])
   }
   if(row.clean!==prev.clean){
     const puttingBack=+row.clean>+prev.clean
     const id=puttingBack?prev.chef_set:row.chef_set
     assert.equal(puttingBack?prev.kitchen:row.kitchen,puttingBack?'replace':('used' in row?'lift':'plate'))
     for(const axis of ['x','y'])assert.equal(row['d'+id+axis],prev['d'+id+axis])
     if(puttingBack)returned++
   }
 }
 let frame
 for(const role of ['chef','server']){
   const id=+row[role+'_set']
   if(id<0)continue
   if(!frame)frame=PNG.sync.read(fs.readFileSync(path.join(dir,'frame'+String(i).padStart(5,'0')+'.png')))
   if(role==='chef' && row.kitchen==='scoop' && sprites.chef_scoop_23){
     const cell=meta[row.chef_pose],art=sprites[row.chef_pose]
     // Check the eyes, moustache and mouth of the left-facing cook against
     // the unoccluded body in the atlas, using the same foot anchor.
     for(let dx=-9;dx<=3;dx++)for(let dy=-38;dy<=-31;dy++){
       const ink=art.get(dx-cell.dx,dy-cell.dy)
       if(!ink)continue
       const offset=4*((+row.chef_y+dy)*frame.width+(+row.chef_x+dx))
       assert.equal(frame.data.readUIntBE(offset,3),ink,'face covered at frame '+i)
     }
     faces++
   }
   const x=+row['d'+id+'x'],y=+row['d'+id+'y']
   const matches=rim.filter(([u,v,c])=>frame.data.readUIntBE(4*((y+v)*frame.width+x+u),3)===c).length
   const key=role==='chef'?row.kitchen:row.clip
   if(!minima[key]||minima[key][0]>matches)minima[key]=[matches,i]
   if(!matches){
     const actor=role==='server'?coveredByServer(row,frame,x,y):['ready','return'].includes(key)&&[row.left,row.right,row.center].some(state=>['enter','leave'].includes(state))&&foreground(frame,x,y)
     if(actor)crossings.push([i,actor])
     else missing.push([i,key])
   }
   tracked++
 }
}
console.log({frames:rows.length,tracked,faces,returned,loaded,unloaded,rinsed,dirtyTrips,largest,rim:rim.length,minima,crossings,missing:missing.length,examples:missing.slice(0,8)})
if(rows[0].rack!==undefined)assert(loaded&&unloaded,'capture must include separate tray pickup and return')
if(rows[0].r0!==undefined)assert(dirtyTrips&&rinsed>=returned,'residue survives until rinse')
assert(returned>0,'capture must include a complete wash and restock')
assert(!missing.length,'inspect obscured dishes')
