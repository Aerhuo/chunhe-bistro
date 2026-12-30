'use strict'
// Run after the V2 build. No browser, network or third-party packages required.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const zlib = require('node:zlib')
const pixels = require('../art/pixels.cjs')
const art = require('./scene.cjs')
process.chdir(path.join(__dirname, '..'))

const load = dir => ({
  scene: JSON.parse(fs.readFileSync(dir + '/scene.json', 'utf8')),
  png: fs.readFileSync(dir + '/atlas.png')
})
const v1 = load('godot'), v2 = load('v2/godot')
const {width: W, height: H, fps, frames, sprites} = v2.scene
assert.deepEqual([W, H, fps, frames.length], [480, 270, 30, 840])
assert.deepEqual([art.W, art.H, art.fps, art.duration], [W, H, fps, frames.length / fps])

function checkPage(filename, versions) {
  const html = fs.readFileSync(filename, 'utf8')
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1])
  assert(scripts.length, filename + ' missing script')
  for (const script of scripts) new vm.Script(script, {filename})
  const code = scripts.join('\n')
  for (const {scene, png} of versions) {
    assert(code.includes(JSON.stringify(scene)), filename + ' stale timeline')
    assert(code.includes('data:image/png;base64,' + png.toString('base64')), filename + ' stale atlas')
  }
  assert.equal(code.match(/data:image\/png;base64,/g)?.length, versions.length, filename)
}
checkPage('春和小馆-V2.html', [v2])
checkPage('动作对照.html', [v1, v2])
console.log('Both HTML scripts compile and embed the expected timelines and PNGs.')

// A dish must be in the same world pixel immediately before and after
// switching owners. Probe both sides of every exchange, including mirrors.
const {waiter} = require('./staff.cjs')
const {trayAt} = require('./chef.cjs')
const manifest = JSON.parse(fs.readFileSync('v2/clips.json', 'utf8'))
const events = name => manifest.clips.find(clip => clip.name === name).events
for (const base of [0,14]) {
  const dir = base ? 1 : -1
  const exchange = (u,clip,event,taking,target) => {
    for (const delta of [-.0001,.0001]) {
      const actor = art.service(base+u+delta)
      const {dish} = waiter(actor)
      assert.equal(actor.clip,clip)
      assert.equal(actor.frame,events(clip)[event]-(delta<0?1:0))
      assert.equal(!!dish,(delta>0)===taking,event + ' transfer')
      if (dish) assert.deepEqual([actor.x+dish.x,actor.y+dish.y], target,event + ' contact')
    }
  }
  const release = events('pass').release_to_server
  const liftTime = 1.48 + events('lift').take_from_chef * .82/12
  assert(Math.abs(.36+release*2.16/24-liftTime)<1e-8)
  exchange(liftTime,'lift','take_from_chef',true,trayAt(24+release-1))
  exchange(5.475,'serve','release_to_table',false,base?[357,172]:[122,176])
  exchange(9.825,'collect','take_from_table',true,base?[122,176]:[357,172])
  exchange(.06,'dock','release_at_counter',false,[236-dir*36,68])
}
console.log('All 8 tray handoffs match the exported event frames and pixel anchors.')

// Decode the unfiltered 8-bit indexed format produced by tools/png.cjs.
function decode(png) {
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a')
  const blocks = {}
  for (let p = 8; p < png.length;) {
    const n = png.readUInt32BE(p), kind = png.toString('ascii', p+4, p+8)
    assert(p + 12 + n <= png.length, 'Truncated PNG chunk')
    blocks[kind] = png.subarray(p+8, p+8+n)
    p += n + 12
  }
  const {IHDR, PLTE, tRNS, IDAT, IEND} = blocks
  assert(IEND && tRNS.length === 1 && tRNS[0] === 0)
  assert.deepEqual([...IHDR.subarray(8)], [8, 3, 0, 0, 0])
  const w = IHDR.readUInt32BE(0), h = IHDR.readUInt32BE(4)
  const raw = zlib.inflateSync(IDAT), image = pixels(w, h)
  assert.equal(raw.length, (w+1)*h)
  for (let y = 0, p = 0, i = 0; y < h; y++) {
    assert.equal(raw[p++], 0, 'Unexpected PNG filter')
    for (let x = 0; x < w; x++) {
      const index = raw[p++]
      image.a[i++] = index ? PLTE.readUIntBE(index*3, 3) : 0
    }
  }
  return image
}
const atlas = decode(v2.png)
const tiles = sprites.map(([x, y, w, h], id) => {
  assert([x, y, w, h].every(Number.isInteger) && x >= 1 && y >= 1 && w > 0 && h > 0 &&
    x+w < atlas.w && y+h < atlas.h, 'Atlas bounds at sprite ' + id)
  const tile = atlas.crop(x, y, w, h)
  assert(tile.a.some(Boolean), 'Empty sprite ' + id)
  return tile
})

// service() and visitor() give foot anchors. Check the rendered whole-body
// sprite, excluding the ground shadow, even when the doorway clips the guest.
function hasFeet(list, actor) {
  for (let k = 0; k < list.length; k += 3) {
    const {w, h, a} = tiles[list[k]], x = list[k+1], bottom = list[k+2] + h - 1
    if (h < 40 || h > 85 || w < 20 || w > 96 || Math.abs(bottom - actor.y) > 9) continue
    const anchor = Math.round(actor.x - x)
    if (anchor < 0 || anchor >= w) continue
    for (let dx = Math.max(0, anchor-15); dx <= Math.min(w-1, anchor+15); dx++) {
      if (a[(h-1)*w+dx]) return true
    }
  }
  return false
}
const time = i => ((Math.round(17.9*fps) + i) % frames.length) / fps
const actors = t => {
  const guest = art.visitor(t)
  return [art.service(t), guest.seated || guest.outside ? null : guest]
}
let previous = actors(time(-1)), closest = Infinity, maxStep = [0, 0]
let last = null, maxDiff = 0, still = 0
// Include frame 0 again to test the actual playback seam. Generate source
// sprites in build order because IDs are assigned lazily on first encounter.
for (let i = 0; i <= frames.length; i++) {
  const index = i % frames.length, list = frames[index], t = time(index)
  const where = ' at frame ' + index + ' (source ' + t.toFixed(3) + 's)'
  const source = art.frame(t)
  assert.deepEqual(list, source, 'Timeline mismatch' + where)
  assert.equal(list.length % 3, 0, where)
  const canvas = pixels(W, H)
  for (let k = 0; k < list.length; k += 3) {
    const id = list[k], x = list[k+1], y = list[k+2], tile = tiles[id]
    assert(tile && [id, x, y].every(Number.isInteger), 'Bad placement' + where)
    assert(x >= 0 && x + tile.w <= W && y >= 0 && y <= H + 96, 'Out of bounds sprite ' + id + where)
    canvas.blit(tile, x, y)
  }
  const ref = art.render(source)
  assert(Buffer.from(canvas.a.buffer).equals(Buffer.from(ref.a.buffer)), 'Raster mismatch' + where)
  assert(!canvas.a.includes(0), 'Transparent hole' + where)
  if (last) {
    let diff = 0
    for (let p = 0; p < last.length; p++) if (last[p] !== canvas.a[p]) diff++
    maxDiff = Math.max(maxDiff, diff)
    still = diff ? 0 : still + 1
    assert(diff < W*H*0.10 && still < fps, 'Frame flash or one-second freeze' + where)
  }
  last = canvas.a
  const current = actors(t)
  for (const [j, actor] of current.entries()) {
    if (!actor) continue
    const name = j ? 'Guest' : 'Server'
    assert(actor.x >= 0 && actor.x < W && actor.y >= 0 && actor.y < H + j*96, name + ' bounds' + where)
    assert(hasFeet(list, actor), name + ' missing body or misplaced feet' + where)
    if (!previous[j]) continue
    const step = Math.hypot(actor.x - previous[j].x, actor.y - previous[j].y)
    assert(step <= 6, name + ' jumped ' + step.toFixed(1) + 'px' + where)
    maxStep[j] = Math.max(maxStep[j], step)
  }
  const [server, guest] = current
  if (guest) {
    const distance = Math.hypot(server.x - guest.x, server.y - guest.y)
    assert(distance > 32, 'Actor collision' + where)
    closest = Math.min(closest, distance)
  }
  previous = current
}
assert(Number.isFinite(closest) && maxStep.every(v => v > 0), 'Missing walking segment')
console.log(frames.length + ' matching frames. Max changed pixels ' + maxDiff +
  ', max server/guest steps ' + maxStep.map(v => v.toFixed(1)).join('/') +
  ' px, closest foot anchors ' + closest.toFixed(1) + ' px.')

// Walk GIF blocks rather than searching compressed bytes for frame markers.
function checkGif(filename, width, height, frameCount, delayCs) {
  const gif = fs.readFileSync('preview/' + filename + '-V2.gif')
  assert.equal(gif.toString('ascii', 0, 6), 'GIF89a')
  const w = gif.readUInt16LE(6), h = gif.readUInt16LE(8)
  assert.deepEqual([w, h], [width, height])
  const palette = flags => flags & 128 ? 6 << (flags & 7) : 0
  let p = 13 + palette(gif[10]), count = 0, delay = null
  while (p < gif.length && gif[p] !== 0x3b) {
    const kind = gif[p++]
    if (kind === 0x21) {
      if (gif[p++] === 0xf9) delay = gif.readUInt16LE(p+2)
    } else {
      assert.equal(kind, 0x2c, 'Unknown GIF block')
      const [x, y, sw, sh] = [0, 2, 4, 6].map(i => gif.readUInt16LE(p+i))
      assert(sw && sh && x+sw <= w && y+sh <= h, 'GIF bounds at ' + count)
      assert.equal(delay, delayCs, 'GIF delay at ' + count)
      delay = null
      count++
      p += 10 + palette(gif[p+8])
    }
    while (gif[p]) p += 1 + gif[p]
    p++
  }
  assert(p === gif.length - 1 && gif[p] === 0x3b, 'Bad GIF trailer')
  assert.equal(count, frameCount)
  console.log(filename + ' GIF ' + count + ' frames, ' + delayCs*10 + 'ms each.')
}
if (!process.argv.includes('--no-gif')) {
  checkGif('Lunch', 2*W, 2*H, 20*art.duration, 5)
  checkGif('Compare', 1256, 536, 78, 7)
  checkGif('Chef', 1464, 548, 128, 7)
}
