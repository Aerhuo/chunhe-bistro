// The head must not bounce locally during a straight 16-frame stride.
// Inspect registered pixels, independent of sprite trimming or actor translation.
const {px,blit,assert}=require('../kit/core.cjs')
const roles=[]
for(const dir of ['ne','nw','se','sw'])for(const state of ['free','bowl','tray'])roles.push('chef4_'+state+'_'+dir+'_')
for(let k=0;k<6;k++)for(const dir of ['walk','back'])roles.push('g'+k+'_'+dir+'_')
for(const role of roles){
 let first
 for(let n=0;n<16;n++){
  const d=px(96,72)
  blit(d,role+n,48,62)
  const region=d.crop(43,6,11,21)
  assert(region.a.some(Boolean))
  if(!n)first=region.a
  else assert.deepEqual(region.a,first,role+n)
 }
}
console.log('Stable head pixels checked:',roles.length*16,'frames')