'use strict'
const {meta,blit,px,png,fs,path,root,out,assert,canvas}=require('../kit/core.cjs')
const motion=meta._meta.serviceMotion
const {headings,names,states}=motion
const [cx,cy]=motion.anchor
const runs=[]
for(const from of headings){
 for(const kind of ['standing','walks'])runs.push({kind,from,to:from})
}
function sequence(state,run){
 const {kind,from}=run
 return motion[kind][state.body+from]
}
function pose(state,p,menu=0){
 const d=px(96,72)
 const {key,flip,behind}=p,cell=meta[key]
 if(!behind)blit(d,key,cx,cy,flip)
 if(state.body==='carry'){
   const [u,v]=cell.grip,x=cx+(flip?-u:u),y=cy+v
   if(behind)blit(d,'dishTray',x,y,flip)
   if(state.item)blit(d,state.item.replace('@',menu),x,y)
 }
 if(behind)blit(d,key,cx,cy,flip)
 return d
}
for(const state of states)for(const run of runs){
 const seq=sequence(state,run)
 if(run.kind==='walks')assert.equal(seq.length,20)

 let prev
 for(const p of seq){
   const cell=meta[p.key]
   assert(cell,p.key)
   assert(cell.dy<=-47 && cell.dy+cell.h>=0,"missing head or shoes: "+p.key)
   assert.equal(!!cell.grip,state.body==='carry')
   if(cell.grip){
     const [x,y]=cell.grip,pt=[p.flip?-x:x,y]
     if(prev)assert(Math.hypot(pt[0]-prev[0],pt[1]-prev[1])<=5.1,'grip '+p.key)
     prev=pt
   }
 }
}

const variants=states.flatMap(s=>s.item?.includes('@')?[0,1,2].map(menu=>({...s,menu})):[{...s,menu:0}])
const map=[],frames=[],ids=new Map()
const dir=path.join(root,'..','ServerKit')
fs.mkdirSync(dir,{recursive:true})
for(const state of variants){
 const clips=[]
 for(const run of runs){
   const seq=sequence(state,run)
   const list=seq.map(p=>{
     const art=pose(state,p,state.menu)
     const id=Buffer.from(art.a.buffer).toString('base64')
     if(!ids.has(id)){ids.set(id,frames.length);frames.push(art)}
     return ids.get(id)
   })
   clips.push(list)
 }
 map.push({id:state.id,menu:state.menu,clips})
}
const columns=20
const atlas=px(columns*96,Math.ceil(frames.length/columns)*72)
for(const [i,art] of frames.entries())atlas.blit(art,i%columns*96,Math.floor(i/columns)*72)
const bytes=png(atlas)
const data={width:96,height:72,columns,anchor:[cx,cy],headings,names,runs,states,map,menus:['笋尖汤面','茄汁蛋包饭','小笼配茶']}
fs.writeFileSync(path.join(dir,'server.png'),bytes)
fs.writeFileSync(path.join(dir,'server.json'),JSON.stringify(data,null,1))
const markup=fs.readFileSync(path.join(__dirname,'server_book.html'),'utf8')
out('../Server-Book.html',markup.replace('/*MOTION*/null',JSON.stringify(data)).replace('IMAGE_DATA',bytes.toString('base64')))
console.log('Verified',map.length,'variants with',runs.length,'actions each.',frames.length,'unique cells')
const sampleDir=path.join(dir,'review')
fs.mkdirSync(sampleDir,{recursive:true})
function board(phase){
 const sh=canvas(1176,928)
 sh.rect(0,0,1176,928,'#f5ead5')
 sh.rect(0,0,1176,60,'#18463f')
 sh.label('春和小馆',28,30,22,'#ffd28d',true)
 sh.label('服务员  /  四向行走',1140,30,22,'#fff8e6',true,'right')
 for(let col=0;col<4;col++){
   const h=headings[col],x=126+col*260
   sh.label(names[col],x+125,88,21,'#684634',true,'center')
   for(const [j,state] of states.entries()){
     const top=112+j*161
     if(col===0)sh.label(state.name,66,top+79,22,'#1c514a',true,'center')
     sh.rect(x,top,250,154,j%2?'#fffaf0':'#fff6e6')
     const seq=motion.walks[state.body+h]
     const tick=phase%20
     const q=seq[tick],d=pose(state,q)
     sh.draw(d.crop(8,11,80,54),x+5,top-4,3)
   }
 }
 return sh
}
for(let n=0;n<20;n++)board(n).save('../ServerKit/review/walk'+String(n).padStart(2,'0')+'.png')

// Export ready-to-use transparent strips as well as the deduplicated atlas.
const {zipSync,unzipSync}=require(require('../kit/core.cjs').libs+'/fflate')
const bundle={'server.png':bytes,'server.json':Buffer.from(JSON.stringify(data)),'Server-Book.html':fs.readFileSync(path.join(dir,'..','Server-Book.html'))}
const compass={2:'NE',6:'SE',10:'SW',14:'NW'}
for(const [i,state] of variants.entries()){
 const folder=state.id+(state.item?.includes('@')?'-'+['noodles','rice','buns'][state.menu]:'')
 for(const [j,run] of runs.entries()){
   const list=map[i].clips[j]
   const strip=px(list.length*96,72)
   list.forEach((id,n)=>strip.blit(frames[id],96*n,0))
   const file=run.kind+'-'+compass[run.from]+'.png'
   bundle[folder+'/'+file]=png(strip)
 }
}
const archive=zipSync(bundle,{level:5})
const check=unzipSync(archive)
for(const [key,value] of Object.entries(bundle))assert(Buffer.from(value).equals(Buffer.from(check[key])))
out('../Server-Frames.zip',archive)
console.log('Verified',Object.keys(bundle).length-3,'transparent strips')
