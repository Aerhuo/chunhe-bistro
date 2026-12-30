'use strict'
const px=require('../art/pixels.cjs')
const {direction}=require('./waitress.cjs')
const {leg,paint,head}=require('./waitress_base.cjs')
const {blouse,costume}=require('./waitress_cloth.cjs')
const rear=require('./waitress_rear.cjs')
const {movingArm}=require('./kitchen.cjs')
const sleeves={0x302234:0x3d2332,0xb87960:0x793344,0xe1a664:0xa33b45,
  0xffdfaa:0xcc4245,0xfff0c2:0xe95547,0xfff8dc:0xff8154}

// Kitchen clips use 32 headings and 16 walk exposures. The dress and
// ponytail use 20 exposures, with the same two opposing heel strikes.
function heading(key,n){
  const turn=key.match(/_t(\d+)$/)
  if(turn)return Number(turn[1])
  if(key.startsWith('chef4_out_'))return 19-n
  if(key.startsWith('chef4_swing_'))return [20,20,21,22,24,25,27,28][n]
  if(key.startsWith('chef4_dip_'))return [28,27,26,25,24,22,21,20][n]
  const dir=key.match(/_([ns][ew])_/)
  if(dir)return {ne:4,se:12,sw:20,nw:28}[dir[1]]
  return /^chef_restock/.test(key)?12:20
}

// Render the original clothing without the dining room tray or sleeves.
// Keep the hem over the knees as the shoulders reach across a counter.
function dressed(t,a,lean,dip){
  const d=px(96,72),body=px(52,60),phase=t<0?10:t
  const back=a<8
  if(back){
    // When facing the wall both hands are hidden by the torso. Only
    // the rounded upper sleeves show beyond the shoulder silhouette.
    for(const side of a<3?[-1,1]:[-1]){
      const x=48+lean+side*8,y=33+dip
      d.rr(x-3,y,x+3,y+9,'3d2332',3)
      d.rr(x-2,y+1,x+2,y+8,'a33b45',2)
      d.rr(x-2,y+1,x+1,y+6,'cc4245',1)
      d.bars('e95547',x-1,y+2,x+1)
    }
  }
  for(const near of [false,true]){
    if(back)rear.leg(body,t,3,near)
    else leg(body,t,near)
  }
  d.blit(body,back?29:27,back?12:9)
  body.a.fill(0)
  if(back){
    rear.dress(body,t,3)
    rear.profile(body,t,a<3?4:a<6?3:2)
  }else{
    paint(body,12,15,blouse)
    body.blit(costume(phase),0,0)
    if(a<=9)rear.profile(body,t,1)
    else if(a>=15)body.blit(direction(t,false,8).image.crop(29,12,39,19),0,0)
    else body.blit(head(0,phase),0,0)
  }
  for(let y=0;y<43;y++){
    const bend=Math.min(1,(42-y)/19)
    const x0=29+Math.round(lean*bend),y0=12+y+Math.round(dip*bend)
    // Compress the torso vertically without leaving gaps in the outline.
    for(let x=0;x<body.w;x++){
      const c=body.get(x,y)
      if(c)d.p(x0+x,y0,c)
    }
  }
  return d
}

module.exports=function chun(key,{sprite,dx,dy,grip},pad){
  const out=px(sprite.w+2*pad,sprite.h+pad)
  if(/_(arm|hand)$/.test(key)){
    out.blit(sprite,pad,pad)
    out.replace(sleeves)
    return out
  }
  const n=Number(key.split('_').at(-1))
  const angle=heading(key,n),flip=angle>16,a=flip?32-angle:angle
  const t=/_[ns][ew]_\d+$/.test(key)?Math.round(n*20/16):-1
  const free=/^chef4_free_|^chef_walk_|_put13$|^chef_pass_7$|^chef_place_sw_7$/.test(key)||!grip
  const crown=dx+sprite.a.findIndex(Boolean)+3
  const offset=a<2||a>14?0:1
  const lean=flip?-offset-crown:crown-1-offset
  const dip=Math.max(0,55+dy)
  let d
  if(free){
    d=direction(t,false,Math.round(a/2)).image
  }else{
    d=dressed(t,a,lean,dip)
    // In a side turn the far wrist is baked into the body layer, while
    // the closer one is supplied separately above the carried item.
    if(key.startsWith('chef4_')&&a>=8&&a<12){
      const tray=key.startsWith('chef4_tray_')
      const u=Math.abs(grip[0]),reach=Math.max(0,Math.min(1,(u-9)/17))
      const sx=48+lean+8,sy=36+dip
      const hx=48+u+(tray?9:7)-Math.round(Math.max(0,u-8)*.69)
      const hy=62+grip[1]+(tray?3:0)-Math.round(reach*5)
      const ex=Math.round(sx+3+(hx-sx-3)*(.28+reach*.21))
      const arm=px(96,72)
      movingArm(arm,sx,sy,ex,Math.max(sy+6,hy-2),hx,hy,1,
        tray?'..ooooo./.ohhhffo/ohfffsso/ofsssso./.ooooo..':'.ooooo./ohhffso/offfhso/osfffoo/.ossso./..ooo..')
      arm.replace(sleeves)
      arm.blit(d,0,0)
      d=arm
    }
  }
  // The shorter kitchen stride sometimes places the sole up to three
  // rows higher. Shorten the calf below the hem, preserving the heel.
  const bottom=62+dy+sprite.h-1
  const excess=Math.floor(d.a.findLastIndex(Boolean)/d.w)-bottom
  if(excess>0){
    const start=55*d.w
    d.a.copyWithin(start,start+excess*d.w)
    d.a.fill(0,(bottom+1)*d.w)
  }
  out.blit(d,pad-dx-(flip?47:48),pad-dy-62,flip)
  return out
}
