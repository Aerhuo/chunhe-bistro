const {fs,canvas,px,libs,root,path}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const dir=path.join(root,'..','ServeShift')
const v=canvas(1392,376)
v.rect(0,0,1392,376,'#183937')
const trace=fs.readFileSync(path.join(dir,'shift.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split(','))
const at=state=>trace.findIndex(row=>row[9]===state)
const shots=[[at('claimed')+3,'按铃叫服务员'],[at('receiving')+11,'递出菜单'],[at('reading')+29,'桌边等候'],[at('taking')+16,'当场记单']]
for(const [j,[n,name]] of shots.entries()){
 const q=PNG.sync.read(fs.readFileSync(path.join(dir,'frame'+String(n).padStart(5,'0')+'.png')))
 const d=px(86,80)
 for(let y=0;y<80;y++)for(let x=0;x<86;x++)d.p(x,y,q.data.readUIntBE(((128+y)*q.width+108+x)*4,3))
 v.draw(d,2+j*348,54,4)
 v.label('0'+(j+1)+'     '+name,j*348+18,27,20,'#ffe7b9',true)
}
v.save('../ServeSequence.png')