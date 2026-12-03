// Draw the abstract pictures the examples use. Zero dependencies: a tiny PNG writer on node:zlib.
// Run: node scripts/make-example-images.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const W = 720;
const H = 360;
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'examples', 'images');
mkdirSync(out, { recursive: true });

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

function canvas() {
  const px = new Uint8Array(W * H * 3);
  return {
    px,
    set(x, y, c) {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = (y * W + x) * 3;
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
    },
  };
}

function sky(c, top, bottom, steps = 24) {
  const a = hex(top), b = hex(bottom);
  for (let y = 0; y < H; y++) {
    const band = Math.floor((y / H) * steps) / steps;
    const col = mix(a, b, band);
    for (let x = 0; x < W; x++) c.set(x, y, col);
  }
}

function disc(c, cx, cy, r, col) {
  const k = hex(col);
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) c.set(x, y, k);
}

function hills(c, base, amp, freq, phase, col) {
  const k = hex(col);
  for (let x = 0; x < W; x++) {
    const top = Math.round(base + amp * Math.sin(x * freq + phase) + amp * 0.5 * Math.sin(x * freq * 2.3 + phase * 1.7));
    for (let y = Math.max(0, top); y < H; y++) c.set(x, y, k);
  }
}

function rect(c, x0, y0, w, h, col) {
  const k = hex(col);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) c.set(x, y, k);
}

// PNG writer.
const CRC = new Uint32Array(256).map((_, n) => {
  let v = n;
  for (let k = 0; k < 8; k++) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1;
  return v >>> 0;
});
const crc = (buf) => {
  let v = 0xffffffff;
  for (const b of buf) v = CRC[(v ^ b) & 0xff] ^ (v >>> 8);
  return (v ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
}
function png(c) {
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 3 + 1)] = 0;
    Buffer.from(c.px.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4);
  head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const save = (name, c) => {
  writeFileSync(path.join(out, name), png(c));
  console.log(`examples/images/${name}`);
};

// 1. Green hills under a low sun.
{
  const c = canvas();
  sky(c, '#8fb7d9', '#f3d9a4');
  disc(c, 520, 170, 54, '#fff1c2');
  hills(c, 210, 26, 0.011, 0.4, '#7fa77a');
  hills(c, 255, 28, 0.014, 2.0, '#4f8660');
  hills(c, 305, 22, 0.017, 4.1, '#2f6350');
  save('hills.png', c);
}
// 2. Blue sea with a white sail.
{
  const c = canvas();
  sky(c, '#cfe6f5', '#f6fbff');
  for (let i = 0; i < 9; i++) {
    const y0 = 170 + i * 22;
    const col = mix(hex('#6fb4de'), hex('#12507f'), i / 8);
    for (let x = 0; x < W; x++) {
      const top = Math.round(y0 + 5 * Math.sin(x * 0.03 + i));
      for (let y = top; y < H; y++) c.set(x, y, col);
    }
  }
  for (let y = 70; y < 200; y++) for (let x = 340; x < 340 + (y - 70) * 0.55; x++) c.set(x, y, hex('#fbfbf8'));
  for (let y = 100; y < 200; y++) for (let x = 330; x > 330 - (y - 100) * 0.45; x--) c.set(x, y, hex('#ffe8a3'));
  rect(c, 332, 66, 4, 138, '#3b2b22');
  save('sea.png', c);
}
// 3. Bright tiles.
{
  const c = canvas();
  const colours = ['#2457d6', '#f2523f', '#ffc933', '#17a673', '#f08a00', '#fdf7e6'];
  const S = 60;
  for (let ty = 0; ty < H / S; ty++) for (let tx = 0; tx < W / S; tx++) {
    const col = colours[(tx * 3 + ty * 5 + ((tx * ty) % 3)) % colours.length];
    rect(c, tx * S, ty * S, S, S, col);
    disc(c, tx * S + S / 2, ty * S + S / 2, 16 + ((tx + ty) % 3) * 4, colours[(tx + ty * 2 + 2) % colours.length]);
  }
  save('tiles.png', c);
}
// 4. Night skyline with lit windows.
{
  const c = canvas();
  sky(c, '#0b2538', '#2c5a78');
  disc(c, 600, 80, 30, '#e9f1f5');
  let x = 0, seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  while (x < W) {
    const w = 40 + Math.floor(rnd() * 50);
    const h = 90 + Math.floor(rnd() * 160);
    rect(c, x, H - h, w - 4, h, '#0e2d44');
    for (let wy = H - h + 12; wy < H - 12; wy += 18) for (let wx = x + 8; wx < x + w - 14; wx += 14) if (rnd() > 0.45) rect(c, wx, wy, 6, 9, rnd() > 0.5 ? '#14b8a3' : '#f2d27a');
    x += w;
  }
  save('skyline.png', c);
}
// 5. Dunes at dusk.
{
  const c = canvas();
  sky(c, '#35517a', '#f0b27a');
  disc(c, 180, 190, 40, '#fde7b0');
  hills(c, 240, 22, 0.008, 1.0, '#d99a5b');
  hills(c, 285, 26, 0.012, 3.3, '#b97545');
  hills(c, 325, 14, 0.02, 5.2, '#7b4a33');
  save('dunes.png', c);
}
// 6. Allotment rows.
{
  const c = canvas();
  sky(c, '#bcd9ee', '#eef5df');
  rect(c, 0, 150, W, 210, '#6b4a34');
  for (let r = 0; r < 7; r++) {
    const y = 160 + r * 29;
    rect(c, 0, y, W, 14, '#7c5a41');
    for (let x = 20 + (r % 2) * 22; x < W; x += 44) {
      disc(c, x, y + 4, 11 + r, '#3f8f4e');
      disc(c, x + 3, y + 1, 6 + r / 2, '#68b36a');
    }
  }
  save('rows.png', c);
}
