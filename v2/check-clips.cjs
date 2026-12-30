'use strict'
// Offline consistency check for clips.json, the exported Godot resource and its PNGs.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const read = (file, encoding) => fs.readFileSync(path.join(__dirname, file), encoding)
const {clips} = JSON.parse(read('clips.json', 'utf8'))
assert(Array.isArray(clips) && clips.length, 'Empty clip manifest')

// Read tools/png.cjs indexed PNGs. Palette index 0 is the sole transparent
// color. Keep the row filter byte in the stride when inspecting each frame.
function sheet(file) {
  const png = read('godot/clips/' + file)
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a', file)
  const blocks = {}
  for (let p = 8; p < png.length;) {
    const size = png.readUInt32BE(p), type = png.toString('ascii', p+4, p+8)
    assert(p + size + 12 <= png.length, 'Truncated PNG ' + file)
    blocks[type] = png.subarray(p+8, p+8+size)
    p += size + 12
  }
  const {IHDR, PLTE, tRNS, IDAT, IEND} = blocks
  assert(IHDR && PLTE && tRNS && IDAT && IEND, 'Incomplete PNG ' + file)
  assert.deepEqual([...IHDR.subarray(8)], [8, 3, 0, 0, 0], 'Unexpected PNG format ' + file)
  assert.deepEqual([...tRNS], [0], 'Unexpected transparency ' + file)
  const w = IHDR.readUInt32BE(0), h = IHDR.readUInt32BE(4)
  const raw = zlib.inflateSync(IDAT)
  assert.equal(raw.length, (w+1)*h, 'Invalid PNG size ' + file)
  for (let y = 0; y < h; y++) assert.equal(raw[y*(w+1)], 0, 'Unexpected PNG filter ' + file)
  assert(!raw.some(v => v*3 >= PLTE.length), 'Bad palette index ' + file)
  function visible(x, y, width, height) {
    for (let row = y; row < y+height; row++) {
      const p = row*(w+1) + 1 + x
      if (raw.subarray(p, p+width).some(Boolean)) return true
    }
    return false
  }
  return {w, h, visible}
}

// Parse the subset of Godot text resources written by godot-clips.cjs,
// independently of the generator. Resolve all IDs instead of relying on order.
const text = read('godot/actions.tres', 'utf8').replace(/\r\n/g, '\n')
const header = text.match(/^\[gd_resource type="SpriteFrames" load_steps=(\d+) format=3\]/)
assert(header, 'Invalid SpriteFrames header')
const files = new Map(), regions = new Map()
const ext = /^\[ext_resource type="Texture2D" path=("(?:\\.|[^"\\])*") id="([^"]+)"\]$/gm
for (const [,file,id] of text.matchAll(ext)) {
  assert(!files.has(id), 'Duplicate texture ID ' + id)
  files.set(id, JSON.parse(file))
}
const sub = /^\[sub_resource type="AtlasTexture" id="([^"]+)"\]\natlas = ExtResource\("([^"]+)"\)\nregion = Rect2\(([^)]+)\)$/gm
for (const [,id,texture,rect] of text.matchAll(sub)) {
  assert(!regions.has(id), 'Duplicate region ID ' + id)
  assert(files.has(texture), 'Missing texture ' + texture)
  regions.set(id, {file: files.get(texture), rect: rect.split(',').map(Number)})
}
assert.equal(+header[1], 1 + files.size + regions.size, 'Invalid load_steps')
assert.equal(files.size, new Set(clips.map(c => c.file)).size, 'Texture count')
assert.equal(regions.size, clips.reduce((n,c) => n+c.count, 0), 'AtlasTexture count')
const body = text.split('\n[resource]\nanimations = ')
assert.equal(body.length, 2, 'Expected one animations array')
const animations = JSON.parse(body[1]
  .replace(/"name": &"/g, '"name": "')
  .replace(/"texture": SubResource\(("[^"]+")\)/g, '"texture": $1'))
assert(Array.isArray(animations) && animations.length === clips.length, 'Animation count')
const byName = new Map(animations.map(action => [action.name, action]))
assert.equal(byName.size, clips.length, 'Duplicate animation name')

const used = new Set(), sheets = new Map()
for (const {name, file, width, height, columns, count, fps, loop} of clips) {
  assert(typeof file === 'string' && /^[\x20-\x7e]+\.png$/i.test(file) && !/[\\/:]/.test(file), 'Invalid filename ' + file)
  assert([width, height, columns, count].every(n => Number.isSafeInteger(n) && n > 0), 'Invalid grid ' + name)
  assert(Number.isFinite(fps) && fps > 0 && typeof loop === 'boolean', 'Invalid playback ' + name)
  const action = byName.get(name)
  assert(name && action && Array.isArray(action.frames), 'Missing or repeated clip ' + name)
  byName.delete(name)
  assert.deepEqual([action.speed, action.loop, action.frames.length], [fps, loop, count], 'Playback mismatch ' + name)
  if (!sheets.has(file)) sheets.set(file, sheet(file))
  const image = sheets.get(file)
  assert.deepEqual([image.w, image.h], [columns*width, Math.ceil(count/columns)*height], 'Sheet size ' + file)
  for (const [i, frame] of action.frames.entries()) {
    const at = name + ' frame ' + i
    assert.equal(frame.duration, 1, 'Duration ' + at)
    const region = regions.get(frame.texture)
    assert(region && !used.has(frame.texture), 'Missing or reused region ' + at)
    used.add(frame.texture)
    assert.equal(region.file, 'res://clips/' + file, 'Wrong PNG ' + at)
    const [x, y, w, h] = region.rect
    assert(x >= 0 && y >= 0 && x+w <= image.w && y+h <= image.h, 'Out of bounds ' + at)
    assert.deepEqual(region.rect, [i%columns*width, Math.floor(i/columns)*height, width, height], 'Crop ' + at)
    assert(image.visible(x, y, w, h), 'Empty ' + at)
  }
}
console.log('SpriteFrames OK: ' + clips.length + ' clips, ' + sheets.size + ' PNGs, ' + used.size + ' nonempty frames.')
