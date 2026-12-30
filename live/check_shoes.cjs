'use strict'
// Measure every shoe sole against the actual silhouette of the drawer fronts.
// Use the lowest opaque point in each shoe column, not the middle of the feet.
const {path,root,fs,assert,meta,sprites}=require('../kit/core.cjs')
const dir=path.join(root,'..',process.argv[2]||'DiningGrid')
const lower=Array(512).fill(-1)
const counter=meta.counterCell,art=sprites.counterCell
for(let n=0;n<6;n++)for(let i=0;i<art.w;i++)for(let j=art.h-1;j>=0;j--){
 if(!art.get(i,j))continue
 const x=226+26*n+counter.dx+i
 lower[x]=Math.max(lower[x],123-meta._meta.interaction.height+13*n+counter.dy+j)
 break
}
const [header,...rows]=fs.readFileSync(path.join(dir,'shift.csv'),'utf8').trim().split(/\r?\n/)
const names=header.split(','),stats={}
for(const line of rows){
 const row=Object.fromEntries(line.split(',').map((v,i)=>[names[i],v]))
 const key=row.server_pose,cell=meta[key],pose=sprites[key]
 if(!cell||!pose)continue
 let gap=Infinity
 for(let i=0;i<pose.w;i++){
   for(let j=pose.h-1;j>=0&&j+cell.dy>=-4;j--){
     if(!pose.get(i,j))continue
     const x=+row.x+(+row.mirror?-1:1)*(i+cell.dx)
     if(lower[x]>=0)gap=Math.min(gap,+row.y+j+cell.dy-lower[x]-1)
     break
   }
 }
 if(!Number.isFinite(gap))continue
 if(!stats[row.clip]||gap<stats[row.clip].gap)stats[row.clip]={gap,frame:+row.frame}
}
console.log(stats)
for(const op of ['counterServe','stow','unload','retract']){
 assert(stats[op],'Capture needs a longer service cycle. Missing action: '+op)
 assert(stats[op].gap>0,op+' on cabinet')
}
for(const [op,r] of Object.entries(stats))assert(r.gap>=0,op+' crosses the cabinet at '+r.frame)
