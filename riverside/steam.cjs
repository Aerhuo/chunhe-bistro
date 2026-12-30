'use strict'
const pixels = require('../art/pixels.cjs')

// Register the bottom centre (12, 31) at the rim of the bowl or steamer.
module.exports = function steam(n = 0) {
  const d = pixels(24, 32)
  const tick = ((n | 0) % 24 + 24) % 24
  const phase = tick * Math.PI / 12
  for (let h = 0; h < 15; h++) {
    // A narrow strand curls away from the rim, then breaks into flecks.
    const age = (h + 16 - Math.floor(tick * 2 / 3)) % 16
    if (age >= 12 || (h > 8 && age === 9) || (h > 11 && age % 3)) continue
    const drift = Math.sin(phase - h * 0.48) * Math.min(1.65, h * 0.28)
    const x = 12 + Math.round(drift + h * h / 100)
    d.p(x, 31 - h, h > 9 ? 'f8' : h < 3 ? 'c6' : 'fff8d9')
  }
  return d
}
