'use strict'
// All positions used for the guide come from the engine capture.
const {assert,fs,path,canvas,px,root,libs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const name=process.argv[2]||'CellCenter',dir=path.resolve(root,'..',name)
function read(file){
 const [head,...rows]=fs.readFileSync(path.join(dir,file+'.csv'),'utf8').trim().split(/\r?\n/)
 const keys=head.split(',')
 return rows.map(row=>Object.fromEntries(row.split(',').map((v,i)=>[keys[i],v])))
}
const shift=read('shift'),trace=read('reach')
const project=(u,v)=>[226+26*(u-v),123+13*(+u+ +v)]
for(const r of trace){
 const s=shift[r.frame]
 assert.deepEqual([+r.ground_u,+r.ground_v],[28+26*r.actor_u,58+26*r.actor_v])
 assert.equal(Math.abs(r.actor_u-r.target_u)+Math.abs(r.actor_v-r.target_v),1)
 const feet=project(r.actor_u,r.actor_v)
 if(r.actor==='chef')assert.deepEqual([+s.chef_x,+s.chef_y],feet)
 if(r.actor==='server')assert.deepEqual([+s.x,+s.y],feet)
}
// Short clips need not include the six moments used in the long shift sheet.
if(process.argv.includes('--check-only')){
 assert(trace.length>0)
 console.log('Centred contacts',trace.length,'in',shift.length,'frames')
 process.exit(0)
}
const page=canvas(1200,808),c=page.ctx
const ink='#113238',cream='#fff4db',aqua='#4fffd3',gold='#ffcb52'
page.rect(0,0,1200,808,ink)
page.label('春和小馆    /    两格交接',26,37,26,cream,true)
page.label('●  人物格心',784,37,18,aqua,true,'center')
page.label('●  家具格心',926,37,18,gold,true,'center')
page.label('◎  台面落点',1080,37,18,cream,true,'center')
const picks=[
 ['chef','cook',49,'锅边翻炒'],['chef','lift',0,'从碗架取碗'],['chef','place',12,'放到出餐台'],
 ['server','counterServe',13,'服务员取餐'],['server','tableServe',15,'送到客桌'],['guest0','eat',50,'顾客用餐']
]
for(const [i,[actor,phase,offset,title]] of picks.entries()){
 const r=trace.filter(t=>t.actor===actor&&t.phase===phase)[offset]
 const s=shift[r.frame],n=+r.frame
 const [fx,fy]=project(r.actor_u,r.actor_v),[tx,ty]=project(r.target_u,r.target_v)
 const m=require('../riverside/interaction.cjs').metrics
 const h=phase==='lift'?m.height+m.rack+m.bowlRise*Math.min(2,s.clean):phase==='tableServe'||phase==='eat'?m.tableHeight:m.height
 const q=PNG.sync.read(fs.readFileSync(path.join(dir,'frame'+String(n).padStart(5,'0')+'.png')))
 const art=px(126,100),left=(fx+tx)/2-63,top=fy-64
 for(let y=0;y<100;y++)for(let x=0;x<126;x++)art.p(x,y,q.data.readUIntBE(4*((y+top)*q.width+left+x),3))
 const x=18+i%3*393,y=73+Math.floor(i/3)*363
 page.draw(art,x,y,3)
 page.label(title,x+2,y+326,19,cream,true)
 page.label((n/25).toFixed(2)+' s',x+375,y+326,17,'#a7c8bd',false,'right')
 c.save();c.translate(x-left*3+1.5,y-top*3+1.5)
 function edge(color){
   c.lineWidth=5;c.strokeStyle='#0b211ed9';c.stroke()
   c.lineWidth=2.6;c.strokeStyle=color;c.stroke()
 }
 function dot(u,v,color,ring=false){
   c.beginPath();c.arc(3*u,3*v,ring?7:5,0,Math.PI*2)
   if(ring)edge(color)
   else{c.fillStyle=color;c.fill();c.lineWidth=2;c.strokeStyle=ink;c.stroke()}
 }
 function tile(u,v,color){
   c.beginPath();c.moveTo(u*3-78,v*3);c.lineTo(u*3,v*3-39)
   c.lineTo(u*3+78,v*3);c.lineTo(u*3,v*3+39);c.closePath()
   c.fillStyle=color+'28';c.fill();edge(color);dot(u,v,color)
 }
 tile(tx,ty,gold);tile(fx,fy,aqua)
 c.setLineDash([4,5]);c.beginPath();c.moveTo(tx*3,ty*3-7);c.lineTo(tx*3,(ty-h)*3+8)
 edge(cream);c.setLineDash([]);dot(tx,ty-h,cream,true)
 c.restore()
}
page.save('../'+name+'-Pairs.png')
console.log('Centred contacts',trace.length,'in',shift.length,'frames')
