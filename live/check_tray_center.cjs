'use strict'
const {sprites,meta,assert}=require('../kit/core.cjs')
const tray=sprites.dishTray,anchor=meta.dishTray,motion=meta._meta.serviceMotion
assert.equal(tray.w,27)
assert.equal(anchor.dx,-13)
assert.equal(anchor.dy,-7)
for(let y=0;y<tray.h;y++)for(let x=0;x<tray.w;x++)
  assert.equal(!!tray.get(x,y),!!tray.get(tray.w-1-x,y),'asymmetric tray silhouette')
for(const [key,cell] of Object.entries(meta)){
 if(!/^(food[0-2]_[0-2]|leftovers[0-2])$/.test(key))continue
 assert.equal(cell.dx*2+cell.w,1,key+' off center')
}
function score(d,c,x,y){
 let n=0
 for(let v=0;v<tray.h;v++)for(let u=0;u<tray.w;u++){
   const col=tray.get(u,v),i=x+u+anchor.dx-c.dx,j=y+v+anchor.dy-c.dy
   if(col&&i>=0&&i<d.w&&j>=0&&j<d.h&&d.get(i,j)===col)n++
 }
 return n
}
let checked=0,min=Infinity
function validate(key,x,y){
 const d=sprites[key],c=meta[key],count=score(d,c,x,y)
 const others=[]
 for(let j=-2;j<=2;j++)for(let i=-3;i<=3;i++)if(i||j)others.push(score(d,c,x+i,y+j))
 assert(count>Math.max(...others)&&count>106,key+' score '+count+', near '+Math.max(...others))
 min=Math.min(min,count)
 checked++
}
for(const kind of ['standing','walks']){
 for(const [name,list] of Object.entries(motion[kind]))if(name.startsWith('carry'))
 for(const {key,behind} of list)if(!behind)validate(key,...meta[key].grip)
}
for(let i=1;i<=3;i++)validate('trayBin'+i,0,-3*(i-1))
console.log('Centered poses and rack layers:',checked,'minimum matching tray pixels:',min)
