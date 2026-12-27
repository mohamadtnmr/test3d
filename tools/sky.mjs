// HDR skies -> 4k upper-hemisphere webp (sqrt encoded) for display + small float maps for the baker.
import fs from 'fs'; import sharp from 'sharp'; import * as THREE from 'three'; import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'; import { STATES } from '../src/states.js';
const RAW = process.argv[2]; const L = new HDRLoader(); L.setDataType(THREE.FloatType); const info = {};
for (const s of STATES) {
  const b = fs.readFileSync(`${RAW}/hdri4/${s.hdr}.hdr`), d = L.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), W = d.width, H = d.height, a = d.data; let best = 0, bi = 0;
  for (let i = 0; i < W * H * .5; i++) { const l = a[i * 4] + a[i * 4 + 1] + a[i * 4 + 2]; if (l > best) { best = l; bi = i; } }
  const phi = ((bi % W + .5) / W - .5) * 2 * Math.PI, el = (.5 - (Math.floor(bi / W) + .5) / H) * 180; const target = Math.atan2(s.dir[2], s.dir[0]); const rot = phi - target; // sample phi = world phi + rot
  const R = 6, h = Math.floor(H * .53), out = Buffer.alloc(W * h * 3); for (let i = 0; i < W * h; i++) for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.min(255, Math.sqrt(Math.min(1, a[i * 4 + c] / R)) * 255 + Math.random());
  await sharp(out, { raw: { width: W, height: h, channels: 3 } }).webp({ quality: 88 }).toFile(`public/assets/hdri/${s.sky}.webp`);
  const w2 = 128, h2 = 64, q = W / w2, sm = new Float32Array(w2 * h2 * 3); for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { let r = [0, 0, 0], n = 0; for (let j = 0; j < q; j += 2) for (let i = 0; i < q; i += 2) { const k = ((y * q + j) * W + x * q + i) * 4; for (let c = 0; c < 3; c++) r[c] += Math.min(R, a[k + c]); n++; } for (let c = 0; c < 3; c++) sm[(y * w2 + x) * 3 + c] = r[c] / n; }
  fs.writeFileSync(`bake/sky_${s.sky}.f32`, Buffer.from(sm.buffer)); let m = [0, 0, 0], wt = 0; for (let y = 0; y < 32; y++) { const c0 = Math.cos((.5 - (y + .5) / 64) * Math.PI) * Math.sin((.5 - (y + .5) / 64) * Math.PI); for (let x = 0; x < 128; x++) { for (let c = 0; c < 3; c++) m[c] += sm[(y * 128 + x) * 3 + c] * c0; wt += c0; } } info[s.sky] = { rot, range: R, crop: h / H, avg: m.map(v => +(v / wt).toFixed(4)) }; console.log(s.id, 'sun el', el.toFixed(1), 'peak', best.toFixed(0), info[s.sky]);
}
fs.writeFileSync('src/sky.json', JSON.stringify(info));
