'use strict'
const {fs,root,path,canvas,px,libs,blit,meta,sprites,assert}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const name=process.argv[2]||'CompactShift',kitchen=require('../riverside/kitchen.cjs')
const {height,side,depth}=meta._meta.interaction
// The trouser fill must start below the jacket in every leaning body frame.
const poses=Object.keys(meta).filter(k=>/^chef(?:4_(?:lower|pass|raise|reach|replace|dip|stack)|_(?:scoop|wash|dip))/.test(k)&&!k.endsWith('arm')&&!k.endsWith('hand'))
const trouser=new Set([0x483946,0x675260,0x897477])
for(const k of poses){
 const d=sprites[k],m=meta[k]
 let top=Infinity
 for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){
   const j=m.dy+y
   if(j>=-17&&trouser.has(d.get(x,y)))top=Math.min(top,j)
 }
 assert(top>=-11&&top<=-6,k+' trouser fill starts at '+top)
}
assert(poses.length>=181)
assert(!sprites.chefFeet.a.some(c=>[0xffd391,0xffe3aa,0xf6a064].includes(c)))
console.log(poses.length,'lean and handoff frames checked')
// A vertical cross section through the inside of the lane includes the
// furniture shadows. Measure the visible floor before adding the actor.
function lane(h,n=6,reverse=false,span=depth){
 const width=130+side*(n-1),d=px(width,80+side/2*(n-1))
 const cell=kitchen.counterCell(h,span)
 for(const j of [-1,1])for(let i=0;i<n;i++){
   const x=65+(reverse?n-1-i+j:i-j)*side,y=40+side/2*(i+j)
   if(h===height&&span===depth)blit(d,'counterCell',x,y-h,reverse)
   else d.blit(cell,x-226,y-123)
 }
 const gap=[]
 for(let x=65+side;x<65+side*(n-2);x++){
    const y=40+Math.floor((reverse?width-65-x:x-65)/2)
    let visible=0
    for(let k=y-15;k<=y+5;k++)if(!d.get(x,k))visible++
    gap.push(visible)
 }
 return {d,gap:[Math.min(...gap),Math.max(...gap)]}
}
for(const n of [4,6,8,12])for(const reverse of [false,true]){
 const {gap}=lane(height,n,reverse)
 assert(gap[0]>=12,'narrow lane '+[n,reverse,gap])
}
// Compare the unobscured region of the hips against the recorded body
// as the actor walks past all six cabinets. No trouser pixels may paint
// over the front cabinet in any of the rendered frames.
const folder=path.join(root,'..',name)
const [head,...records]=fs.readFileSync(path.join(folder,'shift.csv'),'utf8').trim().split(/\r?\n/)
const columns=head.split(',')
const front=px(512,336)
for(let i=0;i<6;i++)blit(front,'counterCell',226+i*26,123-height+i*13)
let checked=0
for(const line of records){
 const parts=line.split(',')
 const val=k=>parts[columns.indexOf(k)]
 const key=val('chef_pose')
 if(!poses.includes(key))continue
 const d=sprites[key],m=meta[key],ax=+val('chef_x'),ay=+val('chef_y')
 const q=PNG.sync.read(fs.readFileSync(path.join(folder,'frame'+val('frame').padStart(5,'0')+'.png')))
 for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){
   const u=ax+x+m.dx,v=ay+y+m.dy
   if(y+m.dy< -11||!trouser.has(d.get(x,y))||!front.get(u,v))continue
   const color=q.data.readUIntBE(4*(q.width*v+u),3)
   if(trouser.has(color)){
     const parts=[['cleanBin'+Math.min(3,val('clean')),278,149-height-2],['trayBin'+Math.min(3,val('rack')),330,175-height-2],['dirtyBin'+Math.min(3,val('used')),304,162-height-2],['burner',252,136-height],['washTub',226,123-height],['washLip',226,123-height],['chefWok',252,136-height]]
     const known=parts.some(([k,X,Y])=>{
       const c=meta[k]
       if(!c)return false
       const i=u-X-c.dx,j=v-Y-c.dy
       return i>=0&&i<c.w&&j>=0&&j<c.h&&sprites[k].get(i,j)===color
     })
     assert(known,'unexpected occluder '+[val('frame'),key,u,v,color.toString(16),d.get(x,y).toString(16)])
   }
   checked++
 }
}
assert(checked>0)
console.log(checked,'occluded pixels checked')
const page=canvas(1120,824),bg='#143538',cream='#ffefcb',mint='#86e3c1'
page.rect(0,0,1120,824,bg)
page.label('双排柜台   /   单格过道',24,31,23,cream,true)
page.label('两排使用同一款柜子，柜高均为 18 像素',1095,31,17,cream,false,'right')
for(const [i,span] of [side,depth].entries()){
 const {d,gap}=lane(height,6,false,span)
 console.log('Worktop depth',span,'floor clearance',gap)
 const art=px(d.w,d.h);art.a.fill(0xe8bf8b)
 for(let v=-1;v<=1;v++)for(let j=0;j<6;j++){
   const x=65+26*(j-v),y=40+13*(j+v)
   if(v)art.blit(kitchen.counterCell(height,span),x-226,y-123)
   else if(j===2)blit(art,'chef4_free_se_4',x,y)
 }
 const x=24+i*548
 page.draw(art,x,61,2)
 page.label('台面 '+side+' × '+span,x,377,19,i?mint:cream,true)
 page.label('空位可见地面 '+gap.join('–')+' px',x+520,377,18,i?mint:cream,false,'right')
}
function cut(n,x,y,w,h){
 const f=path.join(root,'..',name,'frame'+String(n).padStart(5,'0')+'.png')
 const q=PNG.sync.read(fs.readFileSync(f)),d=px(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)d.p(i,j,q.data.readUIntBE(((j+y)*q.width+i+x)*4,3))
 return d
}
page.label('Godot 实机   /   后排储物柜与前排工作台各 6 格',24,429,21,cream,true)
for(const [i,[f,x,y,title]] of [[126,246,75,'弯腰取碗'],[224,275,85,'端碗经过'],[312,317,115,'放稳托盘']].entries()){
 const left=24+364*i
 page.draw(cut(f,x,y,86,76),left,457,4)
 page.label(title,left,788,19,mint,true)
 page.label((f/25).toFixed(2)+' s',left+344,788,16,cream,false,'right')
}
page.save('../'+name+'-Aisle.png')