'use strict'

const pixels = require('../art/pixels.cjs')
const gif = require('../tools/gif.cjs')
const original = require('../art/scene.cjs')
const revised = require('./scene.cjs')

// Each shot uses the same camera, playback clock and magnification in both versions.
const shots = {
  serve: [250, 98, 150, 116, .3, 2.9],
  chef: [132, 0, 176, 119, 8.4, 12.65]
}

function mount(width, height, left, right, top, w, h) {
  const d = pixels(width, height)
  d.box(0, 0, width - 1, height - 1, 'h1')
  d.rr(1, 1, width - 2, height - 2, 'k3', 2)
  d.rr(1, 1, width - 2, height - 3, 'w7', 2)
  d.rr(2, 2, width - 3, height - 4, 'h2', 1)
  function windowAt(dx, accent, digit) {
    const mid = dx + w / 2
    d.box(dx - 1, top - 1, dx + w, top + h, 'h0')
    d.box(dx, 7, mid - 14, 7, 'c0')
    d.box(mid + 13, 7, dx + w - 1, 7, 'c0')
    d.dots(accent, mid - 14, 7, mid + 13, 7)
    d.rr(mid - 10, 3, mid + 9, 11, accent)
    d.pic(mid - 4, 5, '#.#/#.#/#.#/#.#/.#.', {'#': 'h1'})
    d.pic(mid + 1, 5, digit, {'#': 'h1'})
  }
  windowAt(left, 'w7', '.#./##./.#./.#./###')
  windowAt(right, 't6', '###/..#/###/#../###')
  return d
}

function shot(scene, time, x, y, w, h) {
  const crop = pixels(w, h), list = scene.frame(time)
  for (let i = 0; i < list.length; i += 3) {
    crop.blit(scene.sprites[list[i]], list[i + 1] - x, list[i + 2] - y)
  }
  return crop
}

module.exports = function compareGif(name='serve') {
  const [x,y,w,h,start,end]=shots[name]
  const left = 4, right = left + w + 6, top = 14
  const width = right + w + 4, height = top + h + 4
  const d = mount(width, height, left, right, top, w, h), frames = []
  const fps = original.fps, opening = Math.round(17.9 * fps)
  // Keep every exposure, playing each 30 fps source frame for seven centiseconds.
  for (let i = Math.round(start * fps); i < Math.round(end * fps); i++) {
    const time = ((opening + i) % (original.duration * fps)) / fps
    d.blit(shot(original, time,x,y,w,h), left, top)
    d.blit(shot(revised, time,x,y,w,h), right, top)
    frames.push(d.copy())
  }
  return gif({width, height, frames, delay: 7, scale: 4})
}
