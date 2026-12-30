'use strict'
const {px,meta,canvas,fs,path,libs}=require('./core.cjs')
const {PNG}=require(libs+'/pngjs')
const atlas=PNG.sync.read(fs.readFileSync(path.join(__dirname,'../live/atlas.png')))
const polish=require('./polish-actors.cjs')
const rows=[
 ['s0_walk_1','s0_turn_2','s0_back_2','s0_rotate_1','s0_tableServe_7','chef9'],
 ...[0,1,2].map(k=>['walk_0','back_0','0_body_-1','0_body_11','2_body_6','walk_2'].map((clip,i)=>'g'+(i===5?k+3:k)+'_'+clip))
]
const page=canvas(1440,1680)
for(const [j,row] of rows.entries())for(const [i,key] of row.entries()){
 const frame=px(48,40),chef=key.startsWith('chef')
 const x=chef?26:24,y=chef?47:53
 const keys=[key]
 if(key.includes('_body_'))keys.push(key.replace('body','hand'))
 for(let after=0;after<=1;after++){
  frame.a.fill(0)
  for(const name of keys){
   const m=meta[name],d=px(m.w,m.h)
   for(let t=0;t<d.a.length;t++){
     const o=4*((m.y+Math.floor(t/d.w))*atlas.width+m.x+t%d.w)
     if(atlas.data[o+3])d.a[t]=atlas.data.readUIntBE(o,3)
   }
   frame.blit(after?polish(name,d,m):d,x+m.dx,y+m.dy)
  }
  const v=420*j+210*after
  page.rect(240*i,v,240,210,after?'#efcf9d':'#ddbc8d')
  page.draw(frame.crop(0,0,48,40),240*i,v,5)
  if(i===0)page.label(after?'新':'原',8,v+18,16,'#5c3434',true)
 }
}
const dir=path.join(__dirname,'../preview/FourRooms/ArtQA')
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(path.join(dir,'actors.png'),page.ctx.canvas.toBuffer('image/png'))
