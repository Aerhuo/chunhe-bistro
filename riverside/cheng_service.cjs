'use strict'
const px=require('../art/pixels.cjs')
const {movingArm}=require('./kitchen.cjs')
const pair=require('./interaction.cjs')
const {pose}=require('./chef_motion.cjs')
const {putTray}=require('./waitress_art.cjs')
const resting=require('./handoff.cjs').serve(25,false).image
const sleeve={
  0x793344:0x986153,0xa33b45:0xd39a75,0xcc4245:0xf5cc93,0xe95547:0xfff0c2,
  0xff8154:0xfff8dc,0xa13646:0xd39a75,0xca4a46:0xf5cc93,0x832b40:0xb87960,
  0x65293d:0x986153,0xa92a2b:0xd39a75,0xe44126:0xfff0c2,0xff7840:0xfff8dc,
  0xac3432:0xd39a75,0xdf4d3c:0xfff0c2,0xa83135:0xd39a75,0xdf493c:0xfff0c2,0xff8561:0xfff8dc
}
function heading(clip,n){
  const m=clip.match(/^(walk|carry|bowl)(\d)$/)
  return m?2*Number(m[2]):/back|tuck/.test(clip)?4:12
}
module.exports=function cheng(key,{sprite,dx,dy,grip},pad){
  const out=px(sprite.w+2*pad,sprite.h+pad)
  // The original contact layer crosses the table edge with the menu or dish.
  if(/_arm$|_hand$|_reach_\d+$/.test(key)){
    out.blit(sprite,pad,pad)
    out.replace(sleeve)
    return out
  }
  const [,clip,index]=key.split('_'),n=Number(index)
  const a=heading(clip,n),x=pad-dx,y=pad-dy
  const moving=/^(walk|back|carry|bowl|tuck|gather)/.test(clip)
  const t=moving&&n>=0?Math.floor(n*16/20):-1
  const serve=/Serve|unload|give/.test(clip)
  const writing=clip==='record'
  // The original head's top edge follows the bow, even after the tray is released.
  const lean=serve?dx+sprite.a.findIndex(Boolean)+2:0,dip=serve?dy+50:0
  const tray=/carry|Carry|gather/.test(clip)
  const mode=serve||writing||tray?'tray':grip?'bowl':'free'
  const q=pose(a,mode,t,{lean,dip,grip})
  // The source crop ends at the server's sole. Absorb the difference at
  // the knees so both boots stay whole without moving the collar or hands.
  const excess=Math.floor(q.image.a.findLastIndex(Boolean)/80)-62-(dy+sprite.h-1)
  if(excess>0){
    q.image.a.copyWithin(53*80,(53+excess)*80)
    q.image.a.fill(0,(72-excess)*80)
  }
  if(serve){
    // The far sleeve follows the same socket as the separate near wrist.
    // The menu positions use the transfer frames from menu_give.cjs.
    const frame=clip==='give'?[2,2,3,4,5,6,7,8,9,10,11,13,14,15,16,17,18,19,20,22,25][n]:n
    const high=clip==='counterServe'||clip==='unload'
    const end=high?pair.counter:pair.table
    const amount=Math.max(0,Math.min(1,(frame-14)/9))
    const [gx,gy]=grip||[Math.min(26,17+lean),high?-22-3*lean:-22+Math.round(1.6*lean)]
    const hx=Math.round(((frame>=11?end[0]:gx)-3)*(1-amount)+10*amount)
    const hy=Math.round(((frame>=11?end[1]:gy)+(high?4:0))*(1-amount)-15*amount)
    movingArm(out,x+lean+7,y-26+dip,x+lean+10,y-20+dip,x+hx,y+hy,1)
  }
  if(tray&&a<8&&a>2)putTray(out,x+grip[0],y+grip[1])
  out.blit(q.image,x-40,y-62)
  if(writing){
    for(let j=0;j<sprite.h;j++)for(let i=0;i<sprite.w;i++){
      const c=sprite.get(i,j)
      if(c&&c!==resting.get(48+dx+i,62+dy+j))out.p(pad+i,pad+j,sleeve[c]??c)
    }
  }else if(!serve){
    out.blit(q.near,x-40,y-62)
    if(tray&&a>=8){
      putTray(out,x+grip[0],y+grip[1])
      out.blit(q.hands,x-40,y-62)
    }
  }
  return out
}
