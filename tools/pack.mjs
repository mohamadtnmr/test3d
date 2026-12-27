// Unpacks models/*.glb into files every host serves inline: <name>.json (glTF + base64 geometry) and one .webp per texture.
// Runs before dev and build; the output in public/assets/models is generated and not committed.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), IN = `${R}/models`, OUT = `${R}/public/assets/models`; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
let n = 0, img = 0;
for (const f of fs.readdirSync(IN).filter(f => f.endsWith('.glb'))) {
  const name = f.slice(0, -4), b = fs.readFileSync(`${IN}/${f}`), jl = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + jl)), p = 20 + jl, bin = b.subarray(p + 8, p + 8 + b.readUInt32LE(p));
  for (const m of g.materials || []) { delete m.occlusionTexture; if (m.alphaMode === 'MASK') { delete m.normalTexture; if (m.pbrMetallicRoughness) delete m.pbrMetallicRoughness.metallicRoughnessTexture; } } // maps the renderer never uses, see modelMat in main.js
  const imgOf = t => t.source ?? Object.values(t.extensions || {}).find(e => e.source !== undefined)?.source, usedTex = new Set([...JSON.stringify(g.materials || []).matchAll(/Texture":\{"index":(\d+)/g)].map(m => +m[1])), used = new Set([...usedTex].map(i => imgOf(g.textures[i])));
  const isImg = new Map((g.images || []).filter(i => i.bufferView !== undefined).map((i, q) => [i.bufferView, [i, q]])), map = new Map(), views = [], out = []; let at = 0;
  g.bufferViews.forEach((v, i) => { // geometry stays in one buffer, textures become files
    const m = v.extensions?.EXT_meshopt_compression || v.extensions?.KHR_meshopt_compression, s = m || v, o = s.byteOffset || 0, d = s.buffer === 0 ? bin.subarray(o, o + s.byteLength) : null;
    if (isImg.has(i)) { const [im, q] = isImg.get(i), ext = im.mimeType.split('/')[1].replace('jpeg', 'jpg'); im.uri = `${name}_${q}.${ext}`; delete im.bufferView; if (!used.has(q)) return; fs.writeFileSync(`${OUT}/${im.uri}`, d); img++; return; }
    if (d) { s.byteOffset = at; out.push(d, Buffer.alloc((8 - d.length % 8) % 8)); at += Math.ceil(d.length / 8) * 8; } map.set(i, views.length); views.push(v); });
  g.bufferViews = views; for (const a of g.accessors) { if (a.bufferView !== undefined) a.bufferView = map.get(a.bufferView); if (a.sparse) for (const k of ['indices', 'values']) a.sparse[k].bufferView = map.get(a.sparse[k].bufferView); }
  g.buffers[0].byteLength = at; fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ gltf: g, bin: Buffer.concat(out).toString('base64') })); n++;
}
console.log(`models: ${n} files, ${img} textures`);
