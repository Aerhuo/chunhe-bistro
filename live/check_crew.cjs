const {keys,sprites,assert}=require('../kit/core.cjs')
const frames=keys.filter(k=>/^(g[0-5]_(walk|back)|chef4_free_(ne|se|nw|sw))_\d+$/.test(k))
assert.equal(frames.length,256)
let issues=[]
for(const key of frames){
 const {w,h,a}=sprites[key],seen=new Set()
 for(let i=0;i<a.length;i++){
  if(!a[i]||seen.has(i))continue
  let blob=[i];seen.add(i)
  for(let p of blob)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=p+dy*w+dx
   if(a[j]&&!seen.has(j)&&Math.abs(p%w-j%w)<=1){seen.add(j);blob.push(j)}
  }
  if(blob.length<30)issues.push([key,i%w,i/w|0,blob.length])
 }
}
console.log('Checked',frames.length,'walking sprites, stray pixel groups',issues.length,issues.slice(0,10))
assert.equal(issues.length,0)