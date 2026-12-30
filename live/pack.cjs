'use strict'
const fs=require('node:fs'),path=require('node:path')
const px=require('../art/pixels.cjs'),png=require('../riverside/png.cjs')
const {library}=require('../riverside/library.cjs')
const server=require('../riverside/server.cjs')
const diner=require('../riverside/diners.cjs')
const food=require('../riverside/food.cjs')
const menuRead=require('../riverside/menu_read.cjs')
const guestWalk=require('../riverside/guest_walk.cjs')
const modules=require('../riverside/modules.cjs')
const kitchen=require('../riverside/kitchen.cjs')
const decor=require('../riverside/decor.cjs')
const tiles=require('../riverside/tiles.cjs')
const turn=require('../riverside/turn.cjs')

const images={}, used=new Map(), tileNames=[]
function register(name,d,cx=0,cy=0,grip=null){
  if(images[name])return
  let x=d.w,y=d.h,r=-1,b=-1
  for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)if(d.a[j*d.w+i]){
    x=Math.min(x,i);y=Math.min(y,j);r=Math.max(r,i);b=Math.max(b,j)
  }
  if(r<0)throw Error('empty '+name)
  const sprite=d.crop(x,y,r-x+1,b-y+1)
  const id=sprite.w+':'+Buffer.from(sprite.a.buffer).toString('base64')
  images[name]={sprite,dx:x-cx,dy:y-cy,w:sprite.w,h:sprite.h,grip}
  if(!used.has(id))used.set(id,sprite)
}
function registerExisting(name,v){
  if(images[name])return
  images[name]={sprite:v.sprite,dx:v.dx,dy:v.dy,w:v.w,h:v.h,grip:v.grip}
  const id=v.w+':'+Buffer.from(v.sprite.a.buffer).toString('base64')
  if(!used.has(id))used.set(id,v.sprite)
}
function variant(d,map){
  const out=px(d.w,d.h);out.a.set(d.a);out.replace(map);return out
}
// New guests reuse the three silhouettes with a small wardrobe and hair tint.
// Keep skin and meal colors untouched by limiting replacements to these palettes.
const guestTints=[
  {shirt:['273453','425f91','568bc3','8ccae5','bbe7ed'],wear:['304a3b','527657','78a66f','b4cf83','dce5aa'],hairTo:['342534','583535','814c3e','ab6948','e49b64']},
  {shirt:['87303b','ba4534','e96436','ffad46','ffdb75'],wear:['50345f','75518b','a077b3','c6a3d2','e6cfeb'],hairTo:['2c2037','482949','693959','935076','cc7991']},
  {shirt:['1f2b42','2c435e','36687b','5a9297','91b8ac'],wear:['4a3440','755461','a4787b','c69c91','e3c4a6'],hairTo:['3e3749','5a5364','777687','a8adb7','d8dce1']}
]
function tinted(d,kind){
  const p=guestTints[kind%3],map=[]
  p.shirt.forEach((c,i)=>map.push([c,p.wear[i]]))
  diner.hairPalette[kind%3].forEach((c,i)=>map.push([c,p.hairTo[i]]))
  return variant(d,Object.fromEntries(map.map(([from,to])=>[parseInt(from,16),parseInt(to,16)])))
}
const old=library({plantShadows:false})
const potShadow=px(29,11)
potShadow.el(16,4,12,4,'c87644')
potShadow.el(14,4,8,3,'9b4c38')
register('potShadow',potShadow,14,5)
for(const [name,v] of Object.entries(old))if(!/^(chef|tip)\d+$/.test(name))registerExisting(name,v)
const house=require('../riverside/house.cjs')
register('railRear',house.rail('rear'))
register('railFront',house.rail('front'))
register('pierRear',house.frontStep('rear'))
register('pierFront',house.frontStep('front'))
register('tableTea',require('../riverside/props.cjs').diningLayer('table',2,true),64,64)
// Full-scene layers are intentionally retained as reusable environmental prefabs.
for(const [name,v] of Object.entries({garden:require('../riverside/garden.cjs').garden(),base:require('../riverside/house.cjs').base(),walls:require('../riverside/house.cjs').walls(),rail:require('../riverside/house.cjs').rail(),jetty:require('../riverside/house.cjs').frontStep(),back:kitchen.back(),pass:kitchen.pass(),cabinet:require('../riverside/props.cjs').cabinet()}))register(name,v)
for(let n=0;n<24;n++){register('chef'+n,kitchen.chef(n),...kitchen.stoveFoot);register('chefIdle'+n%8,kitchen.chefIdle(n%8),...kitchen.stoveFoot);if(n<12)register('chefFinish'+n,kitchen.chefFinish(n))}
register('chefFeet',require('../riverside/chef_motion.cjs').stoveLegs(),40,62)
register('wallKitchen',kitchen.back(true))
const metrics=require('../riverside/interaction.cjs').metrics
register('counterCell',kitchen.counterCell(),226,123-metrics.height)
register('wallsExtended',house.walls(14))
register('wallRack',kitchen.back('storage'),-14,7)
for(let i=0;i<2;i++)register('stock'+i,kitchen.stock(i),226,101)

register('burner',kitchen.burner(),252,114)
register('chefWok',kitchen.chefWok(),...kitchen.stove)
require('../riverside/crockery.cjs')(register)
require('../riverside/bins.cjs')(register)
require('../riverside/pass_bell.cjs')(register)
require('../riverside/hanging_bell.cjs')(register)
for(const mode of ['walk','carry','lift','place'])for(const dir of ['sw','se','nw','ne']){
  if(mode==='lift'&&dir!=='se'||mode==='place'&&dir!=='sw')continue
  for(let n=0;n<(mode==='walk'||mode==='carry'?16:8);n++){
    const {image,point,near}=kitchen.chefMove(mode,dir,n)
    const key='chef_'+mode+'_'+dir+'_'+n
    register(key,image,40,62,mode==='walk'?null:point)
    if(near.a.some(Boolean))register(key+'_arm',near,40,62)
  }
}
for(let n=0;n<8;n++){register('lamp'+n,decor.lantern(n),13,0);register('fish'+n,require('../riverside/garden.cjs').koi(n),16,10);register('glint'+n,require('../riverside/garden.cjs').shimmer(n),16,6)}
for(let n=0;n<16;n++)register('cat'+n,decor.cat(n),15,17)
for(const k of ['bamboo','orange','flowers']){const d=decor[k]();register(k,d,Math.floor(d.w/2),d.h-1)}
for(let f=0;f<3;f++)register('leftovers'+f,food.leftovers(f),10,13)
for(let f=0;f<3;f++)for(let n=0;n<3;n++)register('food'+f+'_'+n,food.service(f,n),10,13)
for(let k=0;k<6;k++){
  const kind=k%3
  const rear=(label,sprite)=>register('g'+k+'_rear_'+label,k<3?sprite:tinted(sprite,k),48,62)
  const backDiner=require('../riverside/back_diner.cjs')
  for(let n=0;n<guestWalk.drawIn.length;n++){
    const q=guestWalk.pull(kind,false,n)
    register('g'+k+'_pull_body_'+n,k<3?q.body:tinted(q.body,k),48,62)
    rear('pull_'+n,guestWalk.pull(kind,true,n).body)
  }
  for(let n=0;n<7;n++)rear('sit_'+n,guestWalk.sitBack(kind,n))
  for(let n=0;n<13;n++)rear('press_'+n,backDiner(kind,'press',n))
  for(let n=0;n<24;n++){
    rear('menu_'+n,backDiner(kind,'menu',n))
    for(let f=0;f<4;f++)rear('eat_'+f+'_'+n,backDiner(kind,'eat',n,f))
  }
  for(let f=0;f<4;f++)for(let n=-2;n<24;n++){
    const q=diner(kind,n,f)
    register('g'+k+'_'+f+'_body_'+n,k<3?q.body:tinted(q.body,k),48,62)
    register('g'+k+'_'+f+'_hand_'+n,k<3?q.front:tinted(q.front,k),48,62)
  }
  for(let n=-1;n<16;n++){let q=guestWalk(kind,false,n);register('g'+k+'_walk_'+n,k<3?q:tinted(q,k),48,62);q=guestWalk(kind,true,n);register('g'+k+'_back_'+n,k<3?q:tinted(q,k),48,62)}
  for(let n=0;n<24;n++){
    const q=menuRead(kind,n)
    for(const layer of ['body','front'])register('g'+k+'_menu_'+layer+'_'+n,k<3?q[layer]:tinted(q[layer],k),48,62)
  }
  for(let n=0;n<=6;n++){
    const q=guestWalk.sit(kind,n)
    for(const layer of ['body','front'])register('g'+k+'_sit_'+layer+'_'+n,k<3?q[layer]:tinted(q[layer],k),48,62)
  }
}
require('../riverside/waitress.cjs').registerWaitress(register)
require('../riverside/menu_give.cjs').register(register,images)
require('../riverside/table_bell.cjs').register(register,images,tinted)
const serviceMotion=require('../riverside/server_motion.cjs')()
const chefMotion=require('../riverside/chef_motion.cjs').registerChef(register)
const clips=['tableServe','counterServe','turn','pivot','rotate','rotateFull','carry','walk','back','backCarry']
for(let k=0;k<3;k++){
  const a=images['g'+k+'_walk_0'],b=images['g'+(k+3)+'_walk_0']
  if(Buffer.from(a.sprite.a.buffer).equals(Buffer.from(b.sprite.a.buffer)))throw Error('Unchanged wardrobe '+k)
}
for(const clip of clips){
  const count=clip==='pivot'?12:clip.startsWith('rotate')?4:clip==='turn'?6:(clip==='tableServe'||clip==='counterServe')?16:8
  for(let n=0;n<count;n++){const q=clip.startsWith('rotate')?turn(clip==='rotateFull',n):server(clip,n);register('s1_'+clip+'_'+n,q.image,48,62,q.grip);if(q.overlay)register('s1_reach_'+n,q.overlay,48,62)}
}
for(let k=0;k<3;k++){register('desk'+k,modules.top(k),64,64);register('bench'+k,modules.stool(k),64,64)}
tiles.registerGround(register,old.base)
const mapGrid=require('../riverside/map_parts.cjs')(register,images.groundFrame)
modules.registerDining(register)
require('../riverside/long_table.cjs')(register)
const heart=px(11,10)
heart.pic(0,0,'.ooo...ooo./owwrooorrro/owrrrrrrrro/orrrrrrrrro/.orrrrrrvo./..orrrrvo../...orrvo.../....ovo..../.....o.....',{o:'632c3c',v:'c53245',w:'fff2ad',r:'ff5e54'})
register('enjoyed',heart,5,9)
register('deskLegs',modules.legs(),64,64);register('vase',modules.flowers(),64,64)
for(const item of tiles.tiles()){register(item.name,item.image,item.x,item.y);tileNames.push(item.name)}
register('planter',tiles.planter(),Math.floor(tiles.planter().w/2),tiles.planter().h-1)
require('../riverside/sideboard.cjs')(register)
// Append new seated cels without changing existing atlas coordinates.
for(let k=0;k<6;k++){
  const add=(label,sprite)=>register('g'+k+'_'+label,k<3?sprite:tinted(sprite,k),48,62)
  for(let shape=1;shape<=3;shape++)add('speak_'+shape,diner.speak(k%3,shape))
  add('rear_nod',guestWalk.sitBack(k%3,6,{nod:1}))
}
// Bare bowl, no baked tray. The same grip carries clean or soiled crockery.
for(let k=0;k<6;k++){
  const q=require('../riverside/handoff.cjs').gather(-1,k,true)
  register('s0_cup_'+k,q.image,48,62,q.grip)
}
for(let n=0;n<20;n++){
  const front=px(96,72)
  front.blit(require('../riverside/waitress_base.cjs').make(n,'bowl').sprite,27,9)
  register('s0_bowl6_'+n,front,48,62,[15,-21])
  const rear=require('../riverside/waitress_rear.cjs').rear(n,true,3,4)
  rear.image.pic(60,40,'..xxx/xssfx/xtssx/.xxx.',{x:'a64e48',s:'ffac7c',t:'d9795c',f:'ffd19d'})
  register('s0_bowl2_'+n,rear.image,48,62,[14,-22])
}
require('../riverside/river_props.cjs')(register)
require('../riverside/staff_variants.cjs')(register,images)
const W=2048,meta={},unique=[...used.values()]
let x=0,y=0,row=0
for(const [name,v] of Object.entries(images)){
  const id=v.w+':'+Buffer.from(v.sprite.a.buffer).toString('base64')
  let cell=used.get(id)
  if(!cell._slot){if(x+cell.w>W){x=0;y+=row+1;row=0}cell._slot={x,y};x+=cell.w+1;row=Math.max(row,cell.h)}
  meta[name]={x:cell._slot.x,y:cell._slot.y,w:v.w,h:v.h,dx:v.dx,dy:v.dy}
  if(v.grip)meta[name].grip=v.grip
}
const atlas=px(W,y+row)
for(const s of unique)atlas.blit(s,s._slot.x,s._slot.y)
meta._meta={
  schema:'spring-bistro-art',
  version:32, mapGrid,
  chairPull:guestWalk.drawIn,
  chairStance:guestWalk.stance,
  tableBell:require('../riverside/table_bell.cjs').socket,
  sideHook:require('../riverside/hanging_bell.cjs').sideHook,
  archHook:require('../riverside/hanging_bell.cjs').hook,
  interaction:require('../riverside/interaction.cjs').metrics,
  passBellSocket:require('../riverside/pass_bell.cjs').socket,
  serviceMotion, chefMotion,
  directions:{default:4,modes:[4,8,16],sourceAngles:9,steps:20,stand:-1,behind:[0,1]},
  chef:{directions:['sw','se','nw','ne'],steps:16,lift:'se',place:'sw',contact:5},
  width:atlas.w,
  height:atlas.h,
  viewport:require('../riverside/view.cjs'),
  fps:25,
  anchor:'foot-contact',
  layers:['shadow','rear','body','hands','table-front','food','feedback'],
  categories:{
    scene:['garden','base','walls','railRear','railFront','pierRear','pierFront','back','pass','cabinet','wallKitchen','wallsExtended','wallRack'],
    furniture:['diningLegs','diningTop0','diningTop1','diningTop2','counterCell','cleanCabinet0','dirtyCabinet0','trayCabinet0','burner','table0','table1','tableTea','foot0','foot1','seat0','seat1','desk0','desk1','desk2','bench0','bench1','bench2','deskLegs'],
    characters:['chefFeet','chef0','chefIdle0','g0_0_body_0','g0_walk_0','s0_walk_0'],
    props:['deskBell0','passBell15','passArch','passSideFrame','bellBracket','hangBell19','stock0','stock1','food0_0','bowl0','vase','planter','lamp0','flowers','dishTray','trayShade'],
    feedback:['steam0','glint0','lids0','lids1']
  },
  source:['riverside/straight_arms.cjs','riverside/north_views.cjs','riverside/south_views.cjs','riverside/kitchen.cjs','riverside/handoff.cjs','riverside/waitress.cjs','riverside/waitress_base.cjs','riverside/waitress_art.cjs','riverside/waitress_cloth.cjs','riverside/waitress_pivot.cjs','riverside/waitress_rear.cjs','riverside/vapor.cjs','riverside/server.cjs','riverside/diners.cjs','riverside/food.cjs','riverside/guest_walk.cjs','riverside/modules.cjs','riverside/tiles.cjs'],
  tiles:tileNames
}
meta._meta.source.push('riverside/sideboard.cjs','riverside/map_parts.cjs','riverside/house.cjs','riverside/garden.cjs','riverside/props.cjs','riverside/back_diner.cjs','riverside/long_table.cjs','riverside/menu_give.cjs','riverside/menu_read.cjs','riverside/chef_portrait.cjs','riverside/table_bell.cjs','riverside/arm.cjs','riverside/interaction.cjs','riverside/chef_motion.cjs','riverside/server_motion.cjs','riverside/crockery.cjs','riverside/sink.cjs','riverside/pass_bell.cjs','riverside/hanging_bell.cjs','riverside/bins.cjs')
meta._meta.source.push('riverside/view.cjs','riverside/river_props.cjs')
meta._meta.source.push('riverside/staff_variants.cjs')
meta._meta.categories.scene.push('nearTrees','stoneLight','riverSkiff')
meta._meta.categories.props.push('leftovers0','leftovers1','leftovers2','trayDeck','cleanBin3','dirtyBin2','trayBin2','washTub','washLip')
meta._meta.sideboard={height:22,width:20,length:76,segments:3,fronts:[[1,0],[0,1],[-1,0],[0,-1]]}
meta._meta.categories.props.push(...Object.keys(images).filter(k=>k.startsWith('sideboard_')))
fs.writeFileSync(path.join(__dirname,'atlas.png'),png(atlas))
fs.writeFileSync(path.join(__dirname,'dish_steam.png'),png(require('../riverside/vapor.cjs').sheet()))
fs.writeFileSync(path.join(__dirname,'atlas.json'),JSON.stringify(meta))
fs.writeFileSync(path.join(__dirname,'art_manifest.json'),JSON.stringify(meta._meta,null,2))
console.log('live atlas',atlas.w,atlas.h,'refs',Object.keys(images).length,'unique',unique.length)
