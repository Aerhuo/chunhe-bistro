'use strict'

const gif = require('../tools/gif.cjs')
const limit = 254

// Choose actual sprite colors. Each new entry covers the most conspicuous
// remaining error. Log weights prevent large static surfaces drowning out faces.
function palette(histogram, count) {
  const colors = Array.from(histogram, ([rgb, stats]) => ({
    rgb, r: rgb >> 16, g: (rgb >> 8) & 255, b: rgb & 255,
    weight: 1 + Math.log2(1 + stats.total / count) + 20 * Math.sqrt(stats.motion / stats.total),
    error: Infinity, target: rgb
  }))
  let pick = colors.reduce((a, b) => a.weight >= b.weight ? a : b)
  for (let i = 0; i < limit; i++) {
    let worst = -1, next
    for (const c of colors) {
      const dr = c.r - pick.r, dg = c.g - pick.g, db = c.b - pick.b
      const error = 3 * dr * dr + 4 * dg * dg + 2 * db * db
      if (error < c.error) {
        c.error = error
        c.target = pick.rgb
      }
      const score = c.error * c.weight
      if (score > worst) {
        worst = score
        next = c
      }
    }
    pick = next
  }
  return new Map(colors.map(c => [c.rgb, c.target]))
}

module.exports = function encode(render, count = 240, scale = 2) {
  let width, height
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Expected a positive frame count')
  const frames = [], histogram = new Map()
  for (let i = 0; i < count; i++) {
    const { a, w, h } = render(i)
    if (!i) { width = w; height = h }
    if (!(a instanceof Uint32Array) || w !== width || h !== height || a.length !== width * height) {
      throw new TypeError('Inconsistent pixel buffer at frame ' + i)
    }
    const previous = frames[i - 1]
    for (let j = 0; j < a.length; j++) {
      const rgb = a[j]
      let entry = histogram.get(rgb)
      if (!entry) {
        entry = { total: 0, motion: 0 }
        histogram.set(rgb, entry)
      }
      entry.total++
      if (previous && previous[j] !== rgb) entry.motion++
    }
    frames.push(a.slice())
  }

  // The GIF writer packs each difference rectangle separately. Applying one
  // mapping before differencing keeps every source color stable across frames.
  if (histogram.size > limit) {
    const map = palette(histogram, count)
    for (const frame of frames) {
      for (let i = 0; i < frame.length; i++) frame[i] = map.get(frame[i])
    }
  }
  return gif({ width, height, frames, delay: 8, scale })
}
