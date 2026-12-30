'use strict'

// Modular restaurant composition prototype.
// The renderer keeps reusable art pieces as assets and only changes actor
// transforms/state. A complete background is never regenerated per animation
// frame. This is intentionally small enough to migrate to Godot nodes later.
const pixels = require('../art/pixels.cjs')
const room = require('../art/room.cjs')
const furniture = require('../art/furniture.cjs')
const fx = require('../art/motion.cjs')
const { waiter, meal } = require('../v2/staff.cjs')
const { guest } = require('../v2/guests.cjs')
const { chef } = require('../v2/chef.cjs')

const WIDTH = 480
const HEIGHT = 270
const FPS = 30

// Asset cache is static. An AnimatedSprite2D or Sprite2D would hold the same
// surfaces in Godot. Animation only selects one actor cel below.
const assets = new Map()
function asset(name, make) {
  if (!assets.has(name)) assets.set(name, make())
  return assets.get(name)
}
function actorCell(key, make) { return asset(key, make) }

function staticNodes() {
  return [
    { id:'room', layer:'background', z:0, x:0, y:0, image:asset('room', room.room), static:true },
    { id:'counter', layer:'counter', z:20, x:0, y:0, image:asset('counter', room.counter), static:true },
    { id:'left-chair', layer:'furniture', z:118, x:98, y:141, image:asset('chair', furniture.chair), static:true },
    { id:'right-chair', layer:'furniture', z:118, x:343, y:137, image:asset('side-chair', furniture.sideChair), static:true },
    { id:'left-table', layer:'furniture', z:150, x:30, y:150, image:asset('table-left', () => furniture.table(false)), static:true },
    { id:'right-table', layer:'furniture', z:150, x:326, y:146, image:asset('table-right', () => furniture.table(true)), static:true },
    { id:'entry', layer:'foreground', z:260, x:0, y:216, image:asset('entry', furniture.lower), static:true }
  ]
}

function shadow(id, x, y, z) {
  return { id, layer:'shadow', z, x:x-14, y:y-2, image:actorCell('shadow', () => fx.shadow(16,3)), static:true }
}

// Each actor owns an animation state and one current cel. The bowl is a
// separate child prop, so it can be transferred from hand to table without
// redrawing the character or the room.
function actorNodes(time) {
  const u = ((time % 14) + 14) % 14
  const side = time >= 14
  const serverState = side ? {x:330,y:193,dir:1,clip:'serve',frame:Math.floor((u%1)*16),step:-1,empty:false}
    : {x:149,y:197,dir:-1,clip:'serve',frame:Math.floor((u%1)*16),step:-1,empty:false}
  const server = waiter(serverState)
  const nodes = [
    shadow('server-shadow', serverState.x, serverState.y, serverState.y-1),
    { id:'server', layer:'actor', z:serverState.y, x:serverState.x-52, y:serverState.y-68,
      image:server.image, state:{type:'server',clip:serverState.clip,frame:serverState.frame}, static:false }
  ]
  if (server.dish) nodes.push({ id:'server-dish', layer:'prop', z:serverState.y+1,
    x:serverState.x+server.dish.x-12, y:serverState.y+server.dish.y-11,
    image:actorCell('meal', () => meal(false)), state:{type:'dish',owner:'server'}, static:false })

  const diners = [
    {id:'blue-cap', kind:1, x:117, y:185, dir:'right', table:'left'},
    {id:'yellow-cap', kind:4, x:362, y:181, dir:'left', table:'right'}
  ]
  for (const diner of diners) {
    const image = actorCell('guest-'+diner.kind, () => guest(diner.kind,diner.dir,-1,false,true,.4).image)
    nodes.push(shadow(diner.id+'-shadow',diner.x,diner.y,diner.y-1))
    nodes.push({ id:diner.id, layer:'actor', z:diner.y, x:diner.x-52, y:diner.y-68,
      image, state:{type:'guest',identity:diner.id,table:diner.table}, static:false })
  }
  const cookImage = actorCell('chef-idle', () => chef(0))
  nodes.push({ id:'chef', layer:'actor', z:80, x:140, y:20, image:cookImage,
    state:{type:'chef',identity:'chef',clip:'cook',frame:0}, static:false })
  return nodes
}

function sortNodes(nodes) {
  const order = { background:0, counter:1, furniture:2, shadow:3, actor:4, prop:5, foreground:6 }
  return nodes.slice().sort((a,b) => (a.z-b.z) || (order[a.layer]-order[b.layer]) || a.id.localeCompare(b.id))
}

// Returns a scene graph. The returned array contains component references,
// transforms and state, rather than a pre-baked frame image.
function compose(time=0) {
  return sortNodes(staticNodes().concat(actorNodes(time)))
}

function render(nodes) {
  const canvas = pixels(WIDTH, HEIGHT)
  for (const node of nodes) canvas.blit(node.image, node.x, node.y)
  return canvas
}

function manifest() {
  return {
    viewport:[WIDTH,HEIGHT], tile:[16,16], fps:FPS,
    staticAssets:['room','counter','chair','side-chair','table-left','table-right','entry','shadow','meal'],
    actors:[
      {id:'server', atlas:'v2/godot/clips/serve.png', pivot:[52,68], states:['idle','carry','serve','turn','collect','return']},
      {id:'chef', atlas:'v2/godot/clips/cook.png', pivot:[64,47], states:['cook','pass']},
      {id:'guest', atlas:'v2/godot/clips/bite1.png', pivot:[52,68], states:['sit','bite','stand']}
    ],
    props:[{id:'dish', atlas:'v2/godot/clips/serve.png', ownerTransfer:'table'}],
    rules:{depth:'feet-y-then-layer',collision:'grid-16px',animation:'state-owned-cel',room:'static-composed-once'}
  }
}

if (require.main === module) {
  const nodes = compose(0)
  if (nodes.length < 10) throw new Error('Expected modular scene nodes')
  if (assets.size < 8) throw new Error('Static assets were not cached')
  const ids = new Set(nodes.map(node => node.id))
  if (ids.size !== nodes.length) throw new Error('Duplicate node id')
  const rendered = render(nodes)
  if (rendered.a.includes(0)) throw new Error('Composed preview has transparent pixels')
  console.log(JSON.stringify({nodes:nodes.length,cachedAssets:assets.size,viewport:[WIDTH,HEIGHT],manifest:manifest()},null,2))
}

module.exports = {WIDTH,HEIGHT,FPS,asset,staticNodes,actorNodes,sortNodes,compose,render,manifest,assets}
