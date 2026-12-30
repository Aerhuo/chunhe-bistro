'use strict';

// GIF image data is a little-endian LZW stream split into 255-byte blocks.
function compress(pixels, minBits) {
  const clear = 1 << minBits;
  const end = clear + 1;
  const dictionary = new Map();
  let next = end + 1, bits = minBits + 1;
  const bytes = [minBits, 0];
  let block = 1, pending = 0, count = 0;

  function putByte(value) {
    if (bytes[block] === 255) {
      block = bytes.length;
      bytes.push(0);
    }
    bytes[block]++;
    bytes.push(value);
  }

  function emit(code) {
    pending |= code << count;
    count += bits;
    while (count >= 8) {
      putByte(pending & 255);
      pending >>>= 8;
      count -= 8;
    }
    // The decoder creates a dictionary entry one code later than the encoder.
    if (next === (1 << bits) && bits < 12) bits++;
  }

  emit(clear);
  let prefix = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const symbol = pixels[i];
    const key = (prefix << 8) | symbol;
    const match = dictionary.get(key);
    if (match !== undefined) {
      prefix = match;
      continue;
    }
    emit(prefix);
    if (next < 4096) {
      dictionary.set(key, next++);
    } else {
      emit(clear);
      dictionary.clear();
      next = end + 1;
      bits = minBits + 1;
    }
    prefix = symbol;
  }
  emit(prefix);
  emit(end);
  if (count) putByte(pending);
  bytes.push(0);
  return Buffer.from(bytes);
}

function diffBounds(frame, previous, width, height) {
  if (!previous) return { x: 0, y: 0, w: width, h: height };
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i++) {
      if (frame[i] === previous[i]) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      bottom = y;
    }
  }
  // Keep the timing and frame count even during still poses.
  if (right < 0) return { x: 0, y: 0, w: 1, h: 1 };
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

function indexRect(frame, previous, stride, rect, scale) {
  const { x, y, w, h } = rect;
  const colors = new Map();
  const transparent = previous !== null;
  const rowSize = w * scale;
  const pixels = new Uint8Array(rowSize * h * scale);
  for (let row = 0; row < h; row++) {
    const start = (y + row) * stride + x;
    const dest = row * rowSize * scale;
    for (let col = 0; col < w; col++) {
      const i = start + col;
      const color = frame[i];
      if (transparent && previous[i] === color) continue;
      let index = colors.get(color);
      if (index === undefined) {
        index = colors.size + Number(transparent);
        if (index === 256) {
          // An opaque patch can devote all 256 indices to actual colors.
          if (transparent) return indexRect(frame, null, stride, rect, scale);
          throw new RangeError('GIF rectangle exceeds 256 colors. No quantization applied.');
        }
        colors.set(color, index);
      }
      const offset = dest + col * scale;
      pixels.fill(index, offset, offset + scale);
    }
    for (let s = 1; s < scale; s++) {
      pixels.copyWithin(dest + s * rowSize, dest, dest + rowSize);
    }
  }
  const depth = Math.max(1, Math.ceil(Math.log2(colors.size + Number(transparent))));
  const palette = Buffer.alloc(3 << depth);
  for (const [rgb, index] of colors) palette.writeUIntBE(rgb, index * 3, 3);
  return { palette, depth, transparent, pixels };
}

// Input: opaque 0xRRGGBB frames at source resolution. Delay is in 1/100 seconds.
module.exports = function encodeGif({ width, height, frames, delay = 5, scale = 2 }) {
  if (![width, height, scale].every(n => Number.isInteger(n) && n > 0) ||
      width * scale > 65535 || height * scale > 65535) {
    throw new RangeError('Expected positive integers and scaled dimensions <= 65535.');
  }
  if (!Number.isInteger(delay) || delay < 0 || delay > 65535) {
    throw new RangeError('GIF delay must be an unsigned 16-bit integer.');
  }
  if (!Array.isArray(frames) || frames.length === 0) throw new TypeError('Expected frames.');
  const chunks = [];
  let previous = null;
  for (const frame of frames) {
    if (!(frame instanceof Uint32Array) || frame.length !== width * height) {
      throw new TypeError('Each GIF frame must be a width * height Uint32Array.');
    }
    const rect = diffBounds(frame, previous, width, height);
    const { palette, depth, transparent, pixels } = indexRect(frame, previous, width, rect, scale);
    if (!previous) {
      const header = Buffer.alloc(13);
      header.write('GIF89a');
      header.writeUInt16LE(width * scale, 6);
      header.writeUInt16LE(height * scale, 8);
      header[10] = 0xf0 | (depth - 1);
      chunks.push(header, palette, Buffer.from('\x21\xff\x0bNETSCAPE2.0\x03\x01\0\0\0', 'latin1'));
    }
    // Disposal method 1 preserves the preceding canvas beneath transparent pixels.
    const control = Buffer.from([0x21, 0xf9, 4, transparent ? 5 : 4, 0, 0, 0, 0]);
    control.writeUInt16LE(delay, 4);
    const descriptor = Buffer.alloc(10);
    descriptor[0] = 0x2c;
    descriptor.writeUInt16LE(rect.x * scale, 1);
    descriptor.writeUInt16LE(rect.y * scale, 3);
    descriptor.writeUInt16LE(rect.w * scale, 5);
    descriptor.writeUInt16LE(rect.h * scale, 7);
    chunks.push(control, descriptor);
    if (previous) {
      descriptor[9] = 0x80 | (depth - 1);
      chunks.push(palette);
    }
    chunks.push(compress(pixels, Math.max(2, depth)));
    previous = frame;
  }
  chunks.push(Buffer.from([0x3b]));
  return Buffer.concat(chunks);
};
