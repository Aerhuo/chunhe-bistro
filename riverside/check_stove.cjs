'use strict'
// The grip can be redrawn. Guard the original flame, pan and flying ingredients
// up to the beginning of the hand, both in the old and the new cooking cels.
const assert=require('node:assert/strict')
const px=require('../art/pixels.cjs')
const kitchen=require('./kitchen.cjs')
const {frame}=require('./stir_fry.cjs')
const {chef}=require('./interaction.cjs')
const [fx,fy]=kitchen.stoveFoot
const wx=fx+chef[0],wy=fy+chef[1]-4
assert.equal(kitchen.toss.length,24)
let checked=0
for(const [n,[dx,dy,,,loft]] of kitchen.toss.entries()){
  const reference=px(300,136),original=kitchen.chef(n)
  kitchen.wok(reference,wx+dx,wy+dy,1,n,0,loft)
  for(const chun of [false,true]){
    const {base,front}=frame(chun,n)
    // Feet remain those of the individual even at the top of the toss.
    const planted=frame(chun,0,true).base
    assert.deepEqual(base.a.subarray(54*base.w),planted.a.subarray(54*base.w))
    for(let y=wy-30;y<wy+12;y++)for(let x=wx-30;x<=wx+dx+10;x++){
      const pixel=reference.get(x,y)
      if(!pixel)continue
      assert.equal(original.get(x,y),pixel)
      assert.equal(front.get(x-fx+48,y-fy+62),pixel,'Wok mismatch at exposure '+n)
      checked++
    }
    // The two thumb pads move with the handle and stay visibly separated.
    for(const [u,v] of [[14,-2],[23,-5]]){
      const value=front.get(48+chef[0]+dx+u,62+chef[1]-4+dy+v)
      assert([0xffac7c,0xffd19d,0xd9795c,0xffe5b9].includes(value),'Grip lost at exposure '+n)
    }
  }
}
console.log('Stove checks passed for both staff, 24 exposures each, '+checked+' pan, fire and ingredient pixels')
