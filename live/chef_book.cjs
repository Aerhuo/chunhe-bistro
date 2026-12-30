'use strict'
const {fs,path,root,meta,assert,px,png,canvas,blit,libs}=require('../kit/core.cjs')
const {zipSync,unzipSync}=require(libs+'/fflate')
const {states,names,directions,clips,layers}=meta._meta.chefMotion
const dir=path.resolve(root,'..','ChefKit')
fs.mkdirSync(dir,{recursive:true})
const write=(file,bytes)=>fs.writeFileSync(path.join(dir,file),bytes)
const width=80,height=72,columns=16
const seen=new Map(),cells=[],archive={}
function draw(key,state){
 const c=meta[key],q=layers[key],d=px(width,height)
 const part=suffix=>blit(d,key+suffix,40,62)
 assert(c&&q,key)
 function load(){
   if(!state)return
   const [u,v]=c.grip
   if(state>=2)blit(d,'dishTray',40+u,62+v)
   if(state!==2)blit(d,state===3?'food0_2':'food0_0',40+u,62+v)
 }
 if(q.behind)load()
 part('')
 if(q.arm)part('_arm')
 if(!q.behind)load()
 if(q.palm)part('_hand')
 return d
}
const list=clips.map(({keys,kind,from,to,state,fps})=>{
 let prev
 const strip=px(width*keys.length,height)
 const frames=keys.map((key,i)=>{
   const d=draw(key,state)
   if(state){
     const [x,y]=meta[key].grip
     if(prev)assert(Math.hypot(x-prev[0],y-prev[1])<=5.1,'hand jump '+key)
     prev=[x,y]
   }
   strip.blit(d,i*width,0)
   const id=Buffer.from(d.a.buffer).toString('base64')
   if(!seen.has(id)){seen.set(id,cells.length);cells.push(d)}
   return seen.get(id)
 })
 const file=['empty','bowl','tray','meal'][state]+'/'+kind+'-'+directions[from]+(to===from?'':'-'+directions[to])+'.png'
 archive[file]=png(strip)
 return {state,kind,from,to,frames,fps}
})
assert.equal(list.length,104)
const sheet=px(columns*width,height*Math.ceil(cells.length/columns))
cells.forEach((c,i)=>sheet.blit(c,width*(i%columns),height*Math.floor(i/columns)))
const data={columns,width,height,anchor:[40,62],states,names,clips:list}
const bytes=png(sheet)
archive['chef.png']=bytes
archive['chef.json']=Buffer.from(JSON.stringify(data))
write('chef.json',archive['chef.json']);write('chef.png',bytes)
function board(kind,t,scale){
 const cw=76*scale,ch=66*scale,w=cw*4+116,h=ch*4+100
 const b=canvas(w,h)
 b.rect(0,0,w,h,'#f4e8ce');b.rect(0,0,w,50,'#16463e')
 b.label('春和小馆   /   厨师',20,25,20,'#ffd493',true)
 b.label(({idle:'四向站姿',walk:'四向行走',turn:'顺时针转向',place:'放下与拿起'})[kind],w-18,25,20,'#fff7dd',true,'right')
 for(let i=0;i<4;i++){
   const x=104+i*cw
   b.label(names[i]+(kind==='turn'?' → '+names[(i+1)%4]:''),x+cw/2,72,18,'#69432d',true,'center')
   for(let j=0;j<4;j++){
     const y=90+j*ch
     if(!i)b.label(states[j],52,y+ch/2,17,'#16463e',true,'center')
     b.rect(x,y,cw-6,ch-5,(i+j)%2?'#fff7e4':'#fffaf0')
     const k=kind==='place'&&!j?'idle':kind
     const clip=list.find(c=>c.state===j&&c.from===i&&c.kind===k&&(k!=='turn'||c.to===(i+1)%4))
     const art=cells[clip.frames[t%clip.frames.length]]
     b.draw(art.crop(2,4,76,66),x-3,y-2,scale)
   }
 }
 return b
}
board('idle',0,4).save('../Chef-Views.png')
for(const [kind,count] of [['walk',16],['turn',9],['place',14]])for(let i=0;i<count;i++)
 board(kind,i,3).save('../ChefKit/'+kind+String(i).padStart(2,'0')+'.png')
console.log(list.length,'strips,',cells.length,'unique images')
if(process.argv.includes('--proof'))process.exit(0)
const html=fs.readFileSync(path.join(__dirname,'chef_book.html'),'utf8').replace('/*MOTION*/null',JSON.stringify(data)).replace('IMAGE_DATA',bytes.toString('base64'))
assert(html.includes(bytes.toString('base64'))&&html.includes(JSON.stringify(data)))
write('../Chef-Book.html',html)
archive['Chef-Book.html']=Buffer.from(html)
const zip=zipSync(archive,{level:5})
const decoded=unzipSync(zip)
for(const name in archive)assert(Buffer.from(decoded[name]).equals(archive[name]),name)
write('../Chef-Frames.zip',zip)
console.log('Verified archive')
