'use strict'

// Godot 4 SpriteFrames. A PNG can be shared by multiple animations.
module.exports = function resource(manifest) {
  const textures = new Map(), names = new Set()
  const atlases = [], animations = []
  const quote = JSON.stringify
  for (const {name, file, width, height, count, columns, fps, loop} of manifest.clips) {
    if (typeof name !== 'string' || !name || names.has(name))
      throw new Error('Missing or duplicate animation name: ' + name)
    if (typeof file !== 'string' || !/^[\x20-\x7e]+\.png$/i.test(file) || /[\\/:]/.test(file))
      throw new Error('Expected a PNG filename: ' + file)
    if (![width, height, count, columns].every(v => Number.isSafeInteger(v) && v > 0) ||
        !Number.isFinite(fps) || fps <= 0 || typeof loop !== 'boolean')
      throw new Error('Invalid grid or playback settings for ' + name)
    names.add(name)
    if (!textures.has(file)) textures.set(file, (textures.size + 1) + '_sheet')
    const sheet = textures.get(file), frames = []
    // Stop at count, since the last row may be only partly occupied.
    for (let i = 0; i < count; i++) {
      const id = 'AtlasTexture_' + (atlases.length + 1)
      const x = (i % columns) * width, y = Math.floor(i / columns) * height
      atlases.push(`[sub_resource type="AtlasTexture" id="${id}"]
atlas = ExtResource("${sheet}")
region = Rect2(${x}, ${y}, ${width}, ${height})`)
      frames.push(`{
"duration": 1.0,
"texture": SubResource("${id}")
}`)
    }
    const speed = Number.isInteger(fps) ? fps.toFixed(1) : String(fps)
    animations.push(`{
"frames": [${frames.join(', ')}],
"loop": ${loop},
"name": &${quote(name)},
"speed": ${speed}
}`)
  }
  const external = Array.from(textures, ([file, id]) =>
    `[ext_resource type="Texture2D" path=${quote('res://clips/' + file)} id="${id}"]`)
  const steps = 1 + external.length + atlases.length
  return [
    `[gd_resource type="SpriteFrames" load_steps=${steps} format=3]`,
    external.join('\n'),
    ...atlases,
    `[resource]\nanimations = [${animations.join(', ')}]\n`
  ].join('\n\n')
}
