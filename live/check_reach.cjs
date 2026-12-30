'use strict'
// Validate the Godot cell log independently of the sprite and grip tests.
const {assert,fs,path,canvas,px,root,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const name=process.argv[2]||'FourNeighbors',dir=path.resolve(root,'..',name)
function read(file){
 const [head,...rows]=fs.readFileSync(path.join(dir,file+'.csv'),'utf8').trim().split(/\r?\n/)
 const keys=head.split(',')
 return rows.map(row=>Object.fromEntries(row.split(',').map((value,i)=>[keys[i],value])))
}
const shift=read('shift'),trace=read('reach')
const samples={},actors={},chef=new Map()
for(const r of trace){
 const {actor,frame,phase}=r
 const distance=Math.abs(r.actor_u-r.target_u)+Math.abs(r.actor_v-r.target_v)
 assert.equal(distance,1,JSON.stringify(r))
 if('ground_u' in r)assert.deepEqual([+r.ground_u,+r.ground_v],[28+26*r.actor_u,58+26*r.actor_v],JSON.stringify(r))
 assert(shift[+frame])
 actors[actor]=(actors[actor]||0)+1
 if(actor==='chef'){
   assert.equal(shift[+frame].kitchen,phase)
   chef.set(+frame,r)
   samples[phase]??=[]
   samples[phase].push(+frame)
 }
}
const slots={reach_clean:2,reach_used:3,let_go:2,cook:1,prep:1,lift:2,scoop:1,lower:4,settle:4,raise:4,place:5,unload:3,dip:0,wash:0,drain:0,gather:0,replace:2}
for(const r of shift){
 const i=+r.frame,s=slots[r.kitchen]
 if(s==null)continue
 assert(chef.has(i),'missing chef operation '+i)
 const row=chef.get(i)
 assert.deepEqual([+row.actor_u,+row.actor_v,+row.target_u,+row.target_v],[s,-1,s,0])
}
for(const key of ['chef','server','guest0','guest1','guest2'])assert(actors[key]>0,key)
console.log('Checked',shift.length,'frames',actors,'distance 1 only')
for(const phase of Object.keys(slots))console.log(phase,samples[phase]?.[0])
const view=canvas(1112,690)
const ink='#18483f',cream='#fff9ec'
view.rect(0,0,1112,690,'#f5ead3')
view.rect(0,0,1112,55,ink)
view.label('春和小馆   /   厨师站位核对',24,27,22,'#ffda96',true)
view.label('上方为实机截图，下方为对应的地面格',1088,27,17,cream,false,'right')
const labels=['水槽','炉灶','碗架','回收','盘架','出餐']
const picks=[['cook',43,'炒菜'],['lift',5,'取净碗'],['scoop',19,'回锅边盛菜'],['lower',10,'装盘'],['place',12,'放到出餐位'],['replace',10,'净碗归架']]
for(const [j,[phase,offset,title]] of picks.entries()){
 assert(samples[phase]?.length>offset,'capture too short for '+phase)
 const frame=samples[phase][offset],r=chef.get(frame)
 const q=PNG.sync.read(fs.readFileSync(path.join(dir,'frame'+String(frame).padStart(5,'0')+'.png')))
 const u=+r.target_u,center=226+26*u,top=123-require('../riverside/interaction.cjs').metrics.height+13*u
 const art=px(114,70)
 for(let y=0;y<70;y++)for(let x=0;x<114;x++)art.p(x,y,q.data.readUIntBE(4*((y+top-53)*512+center-47+x),3))
 const x=20+j%3*362,y=64+Math.floor(j/3)*310
 view.label((j+1)+'   '+title,x,y+15,18,ink,true)
 view.label((+shift[frame].seconds).toFixed(2)+' 秒',x+342,y+15,15,'#80583d',false,'right')
 view.draw(art,x,y+32,3)
 for(let col=0;col<6;col++){
   const xx=x+col*57
   view.rect(xx,y+247,55,25,col===+r.actor_u?ink:'#e3d9c3')
   if(col===+r.actor_u)view.label('厨师',xx+28,y+259,15,cream,true,'center')
   view.rect(xx,y+274,55,26,col===u?'#ffbc64':cream)
   view.label(labels[col],xx+28,y+287,15,ink,col===u,'center')
 }
}
view.save('../'+name+'-Cells.png')
