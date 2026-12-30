'use strict'
// Exercise the scripts in both built HTML files with a manual animation clock.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = file => fs.readFileSync(path.join(__dirname, '..', file))
function assets(dir) {
  return {
    scene: JSON.parse(read(dir + '/scene.json')),
    url: 'data:image/png;base64,' + read(dir + '/atlas.png').toString('base64')
  }
}
const v1 = assets('godot'), v2 = assets('v2/godot')

function element() {
  return {
    style: {setProperty() {}}, classList: {add() {}, remove() {}},
    addEventListener(name, fn) { this[name] = fn },
    setAttribute(name, value) { this[name] = value },
    getAttribute(name) { return this[name] },
    querySelector() { return this.icon ||= element() },
    setPointerCapture() {},
    getContext() {
      return {
        clearRect: () => { this.draws = [] },
        drawImage: (image, ...args) => {
          this.atlas = image
          this.draws.push(args)
        }
      }
    }
  }
}

async function openPlayer(filename) {
  const html = read(filename).toString('utf8')
  const nodes = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m => [m[1], element()]))
  const get = id => nodes.get(id)
  const doc = element(), win = element(), images = [], scheduled = new Map()
  doc.getElementById = get
  doc.documentElement = element()
  let clock = 0, token = 0
  const context = vm.createContext({
    document: doc, window: win, performance: {now: () => clock},
    Image: class { constructor() { images.push(this) } },
    clearTimeout() {}, setTimeout() {},
    requestAnimationFrame(fn) { scheduled.set(++token, fn); return token },
    cancelAnimationFrame(id) { scheduled.delete(id) }
  })
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1]
  vm.runInContext(script, context, {filename})
  const running = active => assert.equal(scheduled.size, Number(active), filename + ' animation clock')
  running(false)
  // Reverse arrival order to check that playback waits for both atlases.
  for (const image of images.reverse()) {
    running(false)
    image.onload()
    await new Promise(resolve => setImmediate(resolve))
  }
  running(true)
  const seek = get('seek')
  function advance(ms) {
    running(true)
    const [id, fn] = scheduled.entries().next().value
    scheduled.delete(id)
    clock += ms
    fn(clock)
    running(true)
  }
  function drag(to, playing) {
    seek.pointerdown({button: 0, pointerId: 1})
    running(false)
    clock += 1000
    seek.valueAsNumber = to
    seek.input()
    assert.equal(seek.value, to)
    win.pointerup()
    seek.lostpointercapture()
    running(playing)
  }
  function hideAndReturn() {
    doc.hidden = true
    doc.visibilitychange()
    running(false)
    clock += 3000
    doc.hidden = false
    doc.visibilitychange()
    running(true)
  }
  const key = key => doc.keydown({key, preventDefault() {}})
  return {get, key, seek, advance, running, drag, hideAndReturn}
}

// Compare the actual canvas commands to the atlas regions and timeline on disk.
function checkCanvas(canvas, {scene, url}, index, x = 0, y = 0, w = scene.width, h = scene.height) {
  assert(canvas.atlas.src === url, 'Unexpected atlas')
  assert.deepEqual([canvas.width, canvas.height], [w, h])
  const list = scene.frames[index], expected = []
  for (let i = 0; i < list.length; i += 3) {
    const [sx, sy, sw, sh] = scene.sprites[list[i]]
    expected.push([sx, sy, sw, sh, list[i+1] - x, list[i+2] - y, sw, sh])
  }
  assert.deepEqual(canvas.draws, expected, 'Canvas mismatch at frame ' + index)
}

async function compare() {
  const {get, key, seek, advance, running, drag, hideAndReturn} = await openPlayer('动作对照.html')
  assert.equal(get('time').textContent, '0.30s')
  assert.equal(get('rate').textContent, '0.5×')
  advance(1000)
  assert.equal(seek.value, 15)
  key(' ')
  running(false)
  key('ArrowLeft')
  assert.equal(seek.value, 14)
  key('ArrowRight')
  assert.equal(seek.value, 15)
  get('rate').click()
  get('play').click()
  advance(1000)
  assert.equal(seek.value, 45)
  drag(83, true)
  advance(40)
  assert.equal(seek.value, 0)
  get('pass').click()
  key('2')
  hideAndReturn()
  advance(1000)
  assert.equal(seek.value, 15)
  checkCanvas(get('after'), v2, 267, 136, 0, 176, 119)
  get('before').click()
  drag(23, false)
  const clips = [
    ['serve', 9, 93, 258, 102, 156, 110],
    ['pass', 252, 381, 136, 0, 176, 119],
    ['clear', 147, 219, 65, 108, 168, 116],
    ['walk', 80, 161, 120, 106, 227, 128]
  ]
  let count = 0
  for (const [name, start, end, ...crop] of clips) {
    get(name).click()
    running(false)
    assert.equal(get(name)['aria-pressed'], 'true')
    assert.equal(seek.value, 0)
    assert.equal(seek.max, end - start - 1)
    get('prev').click()
    assert.equal(seek.value, seek.max)
    for (let i = start; i < end; i++) {
      get('next').click()
      assert.equal(seek.value, i - start)
      assert.equal(get('time').textContent, (i / 30).toFixed(2) + 's')
      assert.equal(get('frame').textContent, (i - start + 1) + '/' + (end - start))
      checkCanvas(get('before'), v1, i, ...crop)
      checkCanvas(get('after'), v2, i, ...crop)
      count++
    }
  }
  console.log('动作对照.html：4 段共 ' + count + ' 帧，双画布同步、切段和播放控制通过。')
}

async function single() {
  const {get, key, seek, advance, running, drag, hideAndReturn} = await openPlayer('春和小馆-V2.html')
  assert.equal(seek.max, 839)
  advance(1000)
  assert.equal(seek.value, 30)
  get('speed').click()
  hideAndReturn()
  advance(1000)
  assert.equal(seek.value, 45)
  get('play').click()
  drag(839, false)
  key('ArrowRight')
  assert.equal(seek.value, 0)
  key('ArrowLeft')
  assert.equal(seek.value, 839)
  key('1')
  key('R')
  assert.equal(seek.value, 0)
  advance(28000)
  assert.equal(seek.value, 0)
  drag(839, true)
  advance(40)
  assert.equal(seek.value, 0)
  for (let i = 0; i < 840; i++) {
    assert.equal(seek.value, i)
    checkCanvas(get('screen'), v2, i)
    key('ArrowRight')
    running(false)
  }
  assert.equal(seek.value, 0)
  console.log('春和小馆-V2.html：840 帧，逐帧、拖动、暂停、变速、重播和循环通过。')
}

compare().then(single).catch(error => {
  console.error(error)
  process.exitCode = 1
})
