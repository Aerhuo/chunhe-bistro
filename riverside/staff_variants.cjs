'use strict'
// Keep each action's timing, stance, finger layers and grip. Change only the
// character on the cel, including head direction when the body is turning.
const px=require('../art/pixels.cjs')
const portrait=require('./chef_portrait.cjs')
const {direction}=require('./waitress.cjs')

const whites={
  0x793344:0x986153,0xa33b45:0xd39a75,0xcc4245:0xf5cc93,0xe95547:0xfff0c2,
  0xff8154:0xfff8dc,0xa13646:0xd39a75,0xca4a46:0xf5cc93,0x832b40:0xb87960,
  0x65293d:0x986153,0xa92a2b:0xd39a75,0xe44126:0xfff0c2,0xff7840:0xfff8dc,
  0xac3432:0xd39a75,0xdf4d3c:0xfff0c2,0xa83135:0xd39a75,0xdf493c:0xfff0c2,0xff8561:0xfff8dc
}
const apron={
  0xe1a664:0x235458,0xffd28a:0x387b77,0xfff0c2:0x67b093,0xfff8dc:0x67b093,
  0x473e5e:0x193940,0x584e6d:0x235458,0x786481:0x387b77
}
const trousers={0xffac7c:0x4c3f59,0xd9795c:0x383047,0xffd19d:0x69546c,0xe1a664:0x503244,
  0xffd28a:0x896579,0xfff0c2:0x896579,0xfff8dc:0x896579}
const reds={
  0xd39a75:0x793344,0xf5cc93:0xcc4245,0xfff0c2:0xe95547,0xfff8dc:0xff8154,
  0xb87960:0x793344,0xffdfaa:0xcc4245,0xe1a664:0xa33b45,
  0x193940:0xaf6753,0x235458:0xe1a664,0x387b77:0xffd28a,0x67b093:0xfff0c2
}
// Both crowns have a fixed solid top edge. Following that edge tracks all
// head bobs and deep reaches, even on the full-scene wok cels.
function crown(sprite,width){
  const row=sprite.a.subarray(0,sprite.w),left=row.findIndex(Boolean)
  if(row.filter(Boolean).length!==width)throw Error('Unexpected employee crown')
  return left+3
}
const heads=[]
for(const [angle,view] of [[0,'away'],[2,'back'],[4,'profile'],[6,'front'],[8,'straight']]){
  const cel=direction(0,false,angle).image
  const top=cel.a.findIndex(Boolean),x=top%cel.w+3
  const face=cel.crop(x-20,Math.floor(top/cel.w),41,19)
  for(const right of [false,true]){
    const cap=portrait(view)
    heads.push({cap:cap.crop(0,0,25,26,right),face:face.crop(0,0,41,19,!right)})
  }
}
function matchHead(sprite){
  const center=crown(sprite,6)
  let best,score=-1
  for(const {cap,face} of heads){
    const left=center-crown(cap,6)
    let matches=0
    for(let j=0;j<26;j++)for(let i=0;i<25;i++){
      if(cap.get(i,j)&&cap.get(i,j)===sprite.get(left+i,j))matches++
    }
    if(matches>score){best={cap,face,left};score=matches}
  }
  return best
}
function servingView(key){
  const n=Number(key.split('_').at(-1))
  if(key.startsWith('s1_rotate'))return ['front','profile','back','back'][n]
  if(key.startsWith('s1_turn')&&n>0&&n<5)return 'straight'
  if(key.startsWith('s1_pivot')&&n>=3&&n<=8)return 'straight'
  const match=key.match(/(?:walk|carry|bowl)(\d)_/)
  const a=match?Number(match[1]):/back|tuck/.test(key)?2:6
  return ['away','back','back','back','profile','front','front','front','straight'][a]
}
module.exports=function staffVariants(register,images){
  const pad=24
  for(const [key,{sprite,dx,dy,grip}] of Object.entries(images)){
    const serving=/^s[01]_/.test(key)
    if((!serving&&!/^chef/.test(key))||key==='chefWok')continue
    const body=!/(_arm|_hand|_reach_\d+|Feet)$/.test(key)
    const out=px(sprite.w+2*pad,sprite.h+pad)
    const center=body&&serving?crown(sprite,7):0
    const swap=body&&!serving?matchHead(sprite):null
    for(let y=0;y<sprite.h;y++)for(let x=0;x<sprite.w;x++){
      const c=sprite.get(x,y)
      if(!c)continue
      if(serving&&body&&(y<18||y<=20&&x<center-8))continue
      if(swap&&y<26&&x>=swap.left&&x<swap.left+25&&swap.cap.get(x-swap.left,y))continue
      const lower=serving&&body&&y>=29&&Math.abs(dx+x)<=12
      const pants=dy+y>=-9
      const color=serving?(lower?(pants?trousers:apron)[c]:undefined)??whites[c]:reds[c]
      out.p(x+pad,y+pad,color??c)
    }
    if(serving&&body){
      const left=/^s1_(turn_[3-5]|pivot_([6-9]|1[01]))$/.test(key)
      out.blit(portrait(servingView(key)),pad+center-12,pad-5,!left)
    }
    if(swap){
      const cx=pad+swap.left+12
      // The straight-on chin is one pixel shorter than the turned profile.
      out.box(cx-2,pad+21,cx+2,pad+24,0xa64e48)
      out.blit(swap.face,cx-20,pad+5)
    }
    register((serving?'acheng_':'xiaochun_')+key,out,pad-dx,pad-dy,grip)
  }
}
