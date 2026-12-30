// Both timelines already start at the opening shot. Times below are playback seconds.
module.exports = function compare(oldScene, oldPng, newScene, newPng) {
  if (oldScene.fps !== newScene.fps || oldScene.frames.length !== newScene.frames.length) {
    throw new Error('两版的帧率和帧数必须相同')
  }
  const json = scene => JSON.stringify(scene).replace(/</g, '\\u003c')
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>春和小馆 · 动作对照</title>
<style>
:root {
  color-scheme: dark;
  --paper: #fff0d3;
  --honey: #ffca77;
  --latte: #c8aa94;
  --ink: #231916;
  --edge: #694838;
  --panel: #382621;
}
* { box-sizing: border-box; }
body {
  margin: 0; min-height: 100vh; min-height: 100svh;
  display: grid; place-items: center;
  background: var(--ink); color: var(--paper);
  font: 14px/1.5 "Microsoft YaHei", "PingFang SC", sans-serif;
}
main { width: min(1440px, 94vw, max(660px, calc((100svh - 224px) * var(--aspect) * 2 + 24px))); padding: 16px 0; }
header, h1, nav, figcaption, .controls, footer, .transport, button { display: flex; align-items: center; }
header, footer { justify-content: space-between; gap: 12px; }
h1 { font-size: 21px; letter-spacing: 2px; gap: 12px; margin: 0; white-space: nowrap; }
h1 span { color: var(--latte); border-left: 1px solid var(--edge); padding-left: 12px; font-size: 14px; font-weight: normal; }
svg { fill: currentColor; shape-rendering: crispEdges; flex: none; }
nav { gap: 4px; }
button {
  color: var(--paper); font: 600 14px/1 "Microsoft YaHei", "PingFang SC", sans-serif;
  min-height: 36px; justify-content: center; white-space: nowrap;
  padding: 0 13px; border: 0; background: transparent; cursor: pointer;
  border-radius: 3px; touch-action: manipulation;
}
button:hover { color: var(--honey); background: #543a31; }
button:active { transform: translateY(1px); }
:focus-visible { outline: 2px dashed var(--paper); outline-offset: 2px; }
nav button[aria-pressed=true], #play {
  background: var(--honey); color: #3a2418;
  box-shadow: inset 0 2px #ffe6ac, 0 3px #ab6235;
}
.panes { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 16px; margin: 19px 0 16px; }
figure { margin: 0; }
figcaption { color: var(--latte); gap: 9px; margin-bottom: 8px; }
figcaption b, .digits, #rate { font: bold 14px/1.4 Consolas, monospace; }
figcaption b { background: var(--latte); color: var(--ink); padding: 0 7px; }
figure + figure b { background: #98dab7; }
figcaption::after { content: ''; flex: 1; border-top: 1px solid var(--edge); }
canvas {
  width: 100%; display: block; cursor: pointer; touch-action: manipulation;
  image-rendering: crisp-edges; image-rendering: pixelated;
  box-shadow: 0 0 0 2px #160f0c, 0 4px #160f0c;
}
.controls { gap: 16px; background: var(--panel); padding: 10px 12px; border-block: 1px solid var(--edge); }
.transport { gap: 5px; }
.transport button { width: 38px; padding: 0; }
.transport svg { width: 14px; height: 14px; }
#play { width: 44px; }
#rate { padding: 0; min-width: 58px; background: #50362b; color: var(--honey); }
#rate:hover { background: #674537; }
#time { color: var(--honey); min-width: 5ch; text-align: right; }
#frame { min-width: 5ch; text-align: center; }
input {
  appearance: none; cursor: pointer; flex: 1; height: 32px; min-width: 32px; margin: 0;
  touch-action: none; background: linear-gradient(to right,var(--honey) var(--fill,0%),#795543 var(--fill,0%)) center/100% 4px no-repeat;
}
input::-webkit-slider-thumb { appearance: none; width: 12px; height: 16px; background: var(--paper); box-shadow: 0 2px #af6b35; }
input::-moz-range-thumb { border: 0; border-radius: 0; width: 12px; height: 16px; background: var(--paper); box-shadow: 0 2px #af6b35; }
input::-moz-range-track { background: transparent; }
footer { margin-top: 11px; font-size: 13px; color: var(--latte); }
footer span:first-child { display: flex; align-items: center; gap: 9px; }
#range { font-weight: normal; }
@media (max-width: 820px) {
  header { flex-direction: column; }
  .panes { margin-top: 14px; gap: 10px; }
  .controls { gap: 8px; padding: 8px; }
  .transport { gap: 2px; }
  .transport button { width: 32px; }
  footer { justify-content: center; }
  .keys { display: none; }
}
@media (max-width: 540px) {
  main { width: 94vw; }
  nav { gap: 0; width: 100%; justify-content: space-between; }
  nav button { font-size: 13px; padding: 0 5px; }
  .controls { flex-wrap: wrap; justify-content: space-between; }
  input { order: -1; flex-basis: 100%; }
  .digits { font-size: 13px; }
}
@media (max-width: 540px) and (orientation: portrait) {
  .panes { grid-template-columns: 1fr; width: min(100%, max(255px, calc((100svh - 340px) * var(--aspect) / 2))); margin-inline: auto; }
  figcaption { font-size: 12px; margin-bottom: 4px; }
}
@media (max-height: 570px) and (orientation: landscape) {
  main { width: min(96vw, max(490px, calc((100svh - 150px) * var(--aspect) * 2))); padding: 6px 0; }
  header { flex-direction: row; }
  h1 span, .keys { display: none; }
  h1 { font-size: 15px; gap: 7px; }
  nav button { padding: 0 7px; min-height: 30px; font-size: 13px; }
  .panes { margin: 7px 0 9px; }
  figcaption { font-size: 12px; margin-bottom: 4px; }
  .controls { padding-block: 4px; }
  footer { margin-top: 5px; }
}
</style>
</head>
<body>
<main>
  <header>
    <h1>
      <svg width="36" height="36" viewBox="0 0 18 18" aria-hidden="true">
        <path fill="#ffeac3" d="M5 2h1v2H5v2H4V4h1zM9 0h1v3H9v2H8V3h1zM13 2h1v2h-1v2h-1V4h1z"/>
        <path fill="#f4ad51" d="M2 9V8h2V7h10v1h2v1z"/>
        <path fill="#9dcc85" d="M6 6h2v2H6zM11 7h2v2h-2z"/>
        <path fill="#ffeac3" d="M0 9h18v2h-1v2h-2v2h-2v2H5v-2H3v-2H1v-2H0z"/>
        <path fill="#da643e" d="M1 11h16v2H1zM3 13h12v1H3z"/>
        <path fill="#ab4732" d="M11 13h4v1h-4zM13 11h4v2h-4z"/>
      </svg>
      春和小馆<span>动作对照</span>
    </h1>
    <nav aria-label="选择对照片段">
      <button id="serve">上菜与转身</button>
      <button id="pass">后厨交接</button>
      <button id="clear">收碗</button>
      <button id="walk">走路</button>
    </nav>
  </header>
  <div class="panes">
    <figure><figcaption><b>V1</b>初版</figcaption><canvas id="before" aria-label="V1 初版动作"></canvas></figure>
    <figure><figcaption><b>V2</b>新版</figcaption><canvas id="after" aria-label="V2 新版动作"></canvas></figure>
  </div>
  <div class="controls" role="group" aria-label="同步播放控制">
    <div class="transport">
      <button id="prev" title="上一帧（←）" aria-label="上一帧" aria-keyshortcuts="ArrowLeft">
        <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M0 0h2v10H0zM8 1h2v8H8V8H6V7H4V6H3V4h1V3h2V2h2z"/></svg>
      </button>
      <button id="play" aria-keyshortcuts="Space">
        <svg viewBox="0 0 10 10" aria-hidden="true"><path id="symbol"/></svg>
      </button>
      <button id="next" title="下一帧（→）" aria-label="下一帧" aria-keyshortcuts="ArrowRight">
        <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M8 0h2v10H8zM0 1h2v1h2v1h2v1h1v2H6v1H4v1H2v1H0z"/></svg>
      </button>
    </div>
    <span class="digits" id="time" title="原片时间"></span>
    <input id="seek" type="range" min="0" step="1" value="0" aria-label="片段进度">
    <span class="digits" id="frame" title="片段帧数"></span>
    <button id="rate" aria-keyshortcuts="1 2" aria-label="半速播放" title="切换原速和半速"></button>
  </div>
  <footer>
    <span>
      <svg width="15" height="15" viewBox="0 0 12 12" aria-hidden="true"><path d="M0 2h1V1h7V0h1v1h1v1h1v1h-1v1H9v1H8V3H2v3H0zM12 10h-1v1H4v1H3v-1H2v-1H1V9h1V8h1V7h1v2h6V6h2z"/></svg>
      同步循环 <b class="digits" id="range"></b>
    </span>
    <span class="keys">空格 暂停或继续　 ← → 逐帧　 1 原速　 2 半速</span>
  </footer>
</main>
<script>
'use strict'
const byId = id => document.getElementById(id)
const clips = [
  ['serve', 0.3, 3.1, 258, 102, 156, 110],
  ['pass', 8.4, 12.7, 136, 0, 176, 119],
  ['clear', 4.9, 7.3, 65, 108, 168, 116],
  ['walk', 2.65, 5.35, 120, 106, 227, 128]
]
function panel(id, scene, url) {
  const canvas = byId(id)
  const ctx = canvas.getContext('2d')
  const atlas = new Image()
  const loaded = new Promise((resolve, reject) => {
    atlas.onload = resolve
    atlas.onerror = reject
    atlas.src = url
  })
  return {canvas, ctx, atlas, scene, loaded}
}
const panels = [
  panel('before', ${json(oldScene)}, 'data:image/png;base64,${oldPng.toString('base64')}'),
  panel('after', ${json(newScene)}, 'data:image/png;base64,${newPng.toString('base64')}')
]
const fps = panels[0].scene.fps
const seek = byId('seek')
let ready = false, playing = true, dragging = false, rate = 0.5
let start, lengthFrames, cropX, cropY, position, shown, request, lastTime
function draw() {
  const frame = Math.floor(position)
  if (!ready || frame === shown) return
  shown = frame
  const index = start + frame
  for (const {canvas, ctx, scene, atlas} of panels) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const list = scene.frames[index]
    for (let i = 0; i < list.length; i += 3) {
      const [sx, sy, w, h] = scene.sprites[list[i]]
      const x = Math.round(list[i + 1]) - cropX, y = Math.round(list[i + 2]) - cropY
      ctx.drawImage(atlas, sx, sy, w, h, x, y, w, h)
    }
  }
  seek.value = frame
  seek.style.setProperty('--fill', frame * 100 / (lengthFrames - 1) + '%')
  byId('time').textContent = (index / fps).toFixed(2) + 's'
  byId('frame').textContent = (frame + 1) + '/' + lengthFrames
}
function tick(now) {
  position = (position + Math.max(0, now - lastTime) * fps * rate / 1000) % lengthFrames
  lastTime = now
  draw()
  request = requestAnimationFrame(tick)
}
function syncClock() {
  cancelAnimationFrame(request)
  if (ready && playing && !dragging && !document.hidden) {
    lastTime = performance.now()
    request = requestAnimationFrame(tick)
  }
}
function selectClip([id, from, to, x, y, width, height]) {
  // Half-open playback interval. A half-frame boundary takes the next full frame.
  start = Math.ceil(from * fps)
  lengthFrames = Math.ceil(to * fps) - start
  cropX = x
  cropY = y
  position = 0
  shown = -1
  seek.max = lengthFrames - 1
  byId('range').textContent = from.toFixed(2) + ' – ' + to.toFixed(2) + ' 秒'
  document.documentElement.style.setProperty('--aspect', width / height)
  for (const [key] of clips) byId(key).setAttribute('aria-pressed', String(id === key))
  for (const {canvas, ctx} of panels) {
    canvas.width = width
    canvas.height = height
    ctx.imageSmoothingEnabled = false
  }
  draw()
  syncClock()
}
function setPlaying(value) {
  playing = value
  const label = playing ? '暂停' : '播放'
  byId('play').setAttribute('aria-label', label)
  byId('play').title = label + '（空格）'
  byId('symbol').setAttribute('d', playing ? 'M1 0h3v10H1zM6 0h3v10H6z' : 'M1 0h2v1h2v1h1v1h2v1h1v2H8v1H6v1H5v1H3v1H1z')
  syncClock()
}
function step(delta) {
  setPlaying(false)
  position = (Math.floor(position) + delta + lengthFrames) % lengthFrames
  draw()
}
function setRate(value) {
  rate = value
  byId('rate').setAttribute('aria-pressed', String(rate === 0.5))
  byId('rate').textContent = rate + '×'
  syncClock()
}
for (const clip of clips) byId(clip[0]).addEventListener('click', () => selectClip(clip))
for (const {canvas} of panels) canvas.addEventListener('click', () => setPlaying(!playing))
byId('play').addEventListener('click', () => setPlaying(!playing))
byId('prev').addEventListener('click', () => step(-1))
byId('next').addEventListener('click', () => step(1))
byId('rate').addEventListener('click', () => setRate(rate === 1 ? 0.5 : 1))
seek.addEventListener('input', () => {
  position = seek.valueAsNumber
  draw()
})
seek.addEventListener('pointerdown', event => {
  if (event.button !== 0) return
  dragging = true
  seek.setPointerCapture(event.pointerId)
  syncClock()
})
function finishScrub() {
  if (!dragging) return
  dragging = false
  syncClock()
}
seek.addEventListener('lostpointercapture', finishScrub)
window.addEventListener('pointerup', finishScrub)
window.addEventListener('pointercancel', finishScrub)
window.addEventListener('blur', finishScrub)
document.addEventListener('visibilitychange', syncClock)
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const key = event.key
  if (![' ', 'ArrowLeft', 'ArrowRight', '1', '2'].includes(key)) return
  event.preventDefault()
  if (key === 'ArrowLeft' || key === 'ArrowRight') step(key === 'ArrowLeft' ? -1 : 1)
  else if (!event.repeat) {
    if (key === ' ') setPlaying(!playing)
    else setRate(key === '1' ? 1 : 0.5)
  }
})
selectClip(clips[0])
setRate(rate)
setPlaying(playing)
Promise.all(panels.map(panel => panel.loaded)).then(() => {
  ready = true
  draw()
  syncClock()
}, () => { byId('range').textContent = '图集加载失败，请检查文件是否完整' })
</script>
</body>
</html>`
}
