// Asset pipeline: Poly Haven glTF -> small web GLBs.
// Leaves: every connected leaf is replaced by one alpha card fitted through its UVs; wood/solid meshes go through meshopt simplify.
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, meshopt, textureCompress, unpartition, flatten, dequantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
import { Logger } from '@gltf-transform/core';
const RAW = process.argv[2], OUT = path.resolve(process.argv[3]), only = process.argv.slice(4);
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
// name: {size, leaf:{keep,scale,center}, ratio, only:[node regex], solid}
const J = {
  island_tree_01: { size: 1024, keep: .8, scale: 1.35, puff: .65, target: { wood: 14000, twig: 34000 } },
  island_tree_02: { size: 1024, keep: .8, scale: 1.35, puff: .65, target: { wood: 12000, twig: 26000 } },
  tree_small_02: { size: 1024, keep: .8, scale: 1.25, puff: .65, target: { wood: 9000, twig: 16000 } },
  tree_small_lo: { src: 'tree_small_02', size: 1024, keep: .32, scale: 1.95, puff: .7, target: { wood: 4000, twig: 6000 }, twigKeep: .6 },
  tree_far: { src: 'tree_small_02', size: 512, keep: .07, scale: 4.2, puff: .8, target: { wood: 700, twig: 60 }, twigKeep: .1 },
  jacaranda_lo: { src: 'jacaranda_tree', size: 1024, keep: .16, scale: 2.5, puff: .7, target: { wood: 6000, twig: 9000 }, twigKeep: .15 },
  island_tree_lo: { src: 'island_tree_01', size: 1024, keep: .34, scale: 2.0, puff: .7, target: { wood: 6000, twig: 9000 }, twigKeep: .6 },
  jacaranda_tree: { size: 1024, keep: .36, scale: 1.75, puff: .65, target: { wood: 12000, twig: 30000 }, twigKeep: .25 },
  searsia_lucida: { size: 1024, keep: 1, scale: 1.15, puff: .5, ratio: .35, nodes: /_[abcd]_/ },
  othonna_cerarioides: { size: 1024, keep: .8, scale: 1.25, puff: .5, ratio: .3, nodes: /_[abcd]$/ },
  didelta_spinosa: { size: 1024, ratio: .12, nodes: /large|medium/ },
  leipoldtia_schultzei: { size: 1024, ratio: .12 }, flower_gazania: { size: 512 },
  periwinkle_plant: { size: 512, ratio: .4 }, shrub_04: { size: 512, ratio: .6 }, shrub_03: { size: 512 },
  flower_heliophila: { size: 512, ratio: .18 }, cheiridopsis_succulent: { size: 512, ratio: .3 },
  grass_medium_01: { size: 512, ratio: .6, nodes: /large|mid|tall/ }, pachira_aquatica_01: { size: 1024, ratio: .5 },
  calathea_orbifolia_01: { size: 1024 }, anthurium_botany_01: { size: 1024, ratio: .4 }, fern_02: { size: 1024 },
  potted_plant_01: { size: 512, ratio: .3 }, potted_plant_02: { size: 1024, ratio: .5 }, potted_plant_04: { size: 512 }, quiver_tree_02: { size: 1024, ratio: .3 },
  boulder_01: { size: 1024, ratio: .1 }, namaqualand_boulders_01: { size: 512, ratio: .12 }, rock_moss_set_01: { size: 1024, ratio: .3 },
  modern_arm_chair_01: { size: 512 }, mid_century_lounge_chair: { size: 1024 }, modern_coffee_table_02: { size: 512, ratio: .6 },
  modern_wooden_cabinet: { size: 1024, ratio: .4 }, modern_ceiling_lamp_01: { size: 256, ratio: .5 },
  ceramic_vase_01: { size: 256, ratio: .3 }, ceramic_vase_02: { size: 256, ratio: .3 }, ceramic_vase_03: { size: 256, ratio: .15 }, ceramic_vase_04: { size: 256, ratio: .3 },
  brass_vase_01: { size: 512, ratio: .3 }, brass_vase_03: { size: 512 }, marble_bust_01: { size: 512, ratio: .4 }, horse_statue_01: { size: 256, ratio: .4 },
  standing_picture_frame_01: { size: 512 }, wooden_bowl_01: { size: 512, ratio: .3 }, wooden_bowl_02: { size: 256, ratio: .5 },
  wine_bottles_01: { size: 256, ratio: .4 }, tea_set_01: { size: 512, ratio: .4 }, food_pears_asian_01: { size: 256, ratio: .4 }, lemon: { size: 256, ratio: .3 },
  wooden_cutting_board: { size: 512, ratio: .3 }, wicker_basket_01: { size: 512, ratio: .4 }, covered_car: { size: 1024, ratio: .8 },
  chess_set: { size: 256, ratio: .25 }, Ottoman_01: { size: 512 }, steel_frame_shelves_03: { size: 512, ratio: .6 },
};
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function comps(P, I) {
  const n = P.length / 3, par = new Int32Array(n).map((_, i) => i), f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let i = 0; i < I.length; i += 3) { const a = f(I[i]); par[f(I[i + 1])] = a; par[f(I[i + 2])] = f(a); }
  const m = new Map(); for (let i = 0; i < I.length; i += 3) { const a = f(I[i]); let l = m.get(a); if (!l) m.set(a, l = []); l.push(I[i], I[i + 1], I[i + 2]); } return [...m.values()];
}
function solve3(A, b) { // symmetric 3x3
  const [a, c, d, e, g, h, i, j, k] = A, det = a * (g * k - h * j) - c * (e * k - h * i) + d * (e * j - g * i); if (Math.abs(det) < 1e-14) return null;
  const inv = [(g * k - h * j), (d * j - c * k), (c * h - d * g), (h * i - e * k), (a * k - d * i), (d * e - a * h), (e * j - g * i), (c * i - a * j), (a * g - c * e)].map(v => v / det);
  return [0, 1, 2].map(r => inv[r * 3] * b[0] + inv[r * 3 + 1] * b[1] + inv[r * 3 + 2] * b[2]);
}
function cards(doc, prim, { keep, scale, puff }) {
  const P = prim.getAttribute('POSITION').getArray(), U = prim.getAttribute('TEXCOORD_0').getArray(), I = prim.getIndices().getArray();
  let cy = 0, cx = 0, cz = 0; const n = P.length / 3; for (let i = 0; i < n; i++) { cx += P[i * 3]; cy += P[i * 3 + 1]; cz += P[i * 3 + 2]; } cx /= n; cy /= n; cz /= n; cy -= .25;
  const pos = [], uv = [], nor = [], idx = [];
  for (const c of comps(P, I)) {
    if (rnd() > keep) continue;
    const vs = [...new Set(c)]; let u0 = 9, u1 = -9, v0 = 9, v1 = -9, su = 0, sv = 0, suu = 0, svv = 0, suv = 0; const N = vs.length, bx = [0, 0, 0], by = [0, 0, 0], bz = [0, 0, 0]; const m = [0, 0, 0];
    for (const i of vs) { m[0] += P[i * 3]; m[1] += P[i * 3 + 1]; m[2] += P[i * 3 + 2]; } m[0] /= N; m[1] /= N; m[2] /= N;
    let mu = 0, mv = 0; for (const i of vs) { mu += U[i * 2]; mv += U[i * 2 + 1]; } mu /= N; mv /= N;
    for (const i of vs) { const u = U[i * 2] - mu, v = U[i * 2 + 1] - mv; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); suu += u * u; svv += v * v; suv += u * v;
      for (let k = 0; k < 3; k++) { const p = P[i * 3 + k] - m[k], b = k == 0 ? bx : k == 1 ? by : bz; b[0] += u * p; b[1] += v * p; } }
    const det = suu * svv - suv * suv; if (Math.abs(det) < 1e-16) continue;
    const M = [bx, by, bz].map(b => [(svv * b[0] - suv * b[1]) / det, (suu * b[1] - suv * b[0]) / det]);
    const nn = [M[1][0] * M[2][1] - M[2][0] * M[1][1], M[2][0] * M[0][1] - M[0][0] * M[2][1], M[0][0] * M[1][1] - M[1][0] * M[0][1]]; const nl = Math.hypot(...nn) || 1;
    const o = [m[0] - cx, m[1] - cy, m[2] - cz], ol = Math.hypot(...o) || 1; const s = nn[0] * o[0] + nn[1] * o[1] + nn[2] * o[2] < 0 ? -1 : 1;
    const q = [0, 1, 2].map(k => (1 - puff) * s * nn[k] / nl + puff * o[k] / ol); const ql = Math.hypot(...q);
    const b = pos.length / 3; for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { for (let k = 0; k < 3; k++) pos.push(m[k] + scale * (M[k][0] * u + M[k][1] * v)); uv.push(u + mu, v + mv); nor.push(q[0] / ql, q[1] / ql, q[2] / ql); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const buf = doc.getRoot().listBuffers()[0], A = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
  for (const s of prim.listSemantics()) prim.setAttribute(s, null);
  prim.setAttribute('POSITION', A('VEC3', new Float32Array(pos))).setAttribute('NORMAL', A('VEC3', new Float32Array(nor))).setAttribute('TEXCOORD_0', A('VEC2', new Float32Array(uv))).setIndices(A('SCALAR', new Uint32Array(idx)));
}
function simp(doc, prim, target, keep = 1) {
  const pa = prim.getAttribute('POSITION').getArray(); let I = Uint32Array.from(prim.getIndices().getArray());
  if (keep < 1) { const out = []; for (const c of comps(pa, I)) if (rnd() < keep) for (const i of c) out.push(i); I = Uint32Array.from(out); }
  const f32 = pa instanceof Float32Array ? pa : Float32Array.from(pa); const cnt = Math.min(I.length, Math.max(12, Math.floor(target) * 3));
  let [o] = MeshoptSimplifier.simplify(I, f32, 3, cnt, .05, []); if (o.length > cnt * 1.6) [o] = MeshoptSimplifier.simplifySloppy(I, f32, 3, null, cnt, .1);
  prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(o)).setBuffer(doc.getRoot().listBuffers()[0]));
}
const alphaFile = m => { const d = `${RAW}/alpha/${m}.jpg`; return fs.existsSync(d) ? d : null; };
for (const [name, o] of Object.entries(J)) {
  if (only.length && !only.includes(name)) continue; const t0 = Date.now();
  const src = o.src || name; const doc = await io.read(`${RAW}/models/${src}/${src}.gltf`), root = doc.getRoot(); doc.setLogger(new Logger(Logger.Verbosity.ERROR));
  if (o.nodes) for (const n of root.listNodes()) if (n.getMesh() && !o.nodes.test(n.getName())) n.dispose();
  const leafy = m => m.getAlphaMode() !== 'OPAQUE' || /leaves/.test(m.getName());
  await doc.transform(prune(), weld());
  for (const me of root.listMeshes()) for (const p of me.listPrimitives()) {
    const m = p.getMaterial(), T = p.getIndices().getCount() / 3; p.setAttribute('TANGENT', null); p.setAttribute('COLOR_0', null); p.setAttribute('TEXCOORD_1', null);
    if (o.keep && /leaves/.test(m.getName())) cards(doc, p, o);
    else if (o.target) /branch/.test(m.getName()) ? simp(doc, p, o.target.twig, o.twigKeep || 1) : simp(doc, p, o.target.wood);
    else if (o.ratio && T > 300) simp(doc, p, T * o.ratio);
  }
  // bake alpha into base colour, drop normal maps on leaves
  const af = alphaFile(src);
  for (const m of root.listMaterials()) {
    if (leafy(m) && !/glass|cork|seal/.test(m.getName())) {
      m.setNormalTexture(null).setOcclusionTexture(null).setDoubleSided(true); const bt = m.getBaseColorTexture();
      if (af && bt) { const { width, height } = await sharp(bt.getImage()).metadata(); const a = await sharp(af).resize(width, height).greyscale().raw().toBuffer(); const rgb = await sharp(bt.getImage()).removeAlpha().raw().toBuffer();
        const out = Buffer.alloc(width * height * 4); for (let i = 0; i < width * height; i++) { out[i * 4] = rgb[i * 3]; out[i * 4 + 1] = rgb[i * 3 + 1]; out[i * 4 + 2] = rgb[i * 3 + 2]; out[i * 4 + 3] = a[i]; }
        const nt = doc.createTexture(name + '_leaf').setMimeType('image/png').setImage(await sharp(out, { raw: { width, height, channels: 4 } }).png().toBuffer()); m.setBaseColorTexture(nt); }
      m.setAlphaMode(af ? 'MASK' : 'OPAQUE').setAlphaCutoff(.4);
    }
    m.setOcclusionTexture(null);
  }
  await doc.transform(prune(), dedup(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [o.size, o.size], quality: 84 }), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(`${OUT}/${name}.glb`, doc);
  let t = 0; for (const me of root.listMeshes()) for (const p of me.listPrimitives()) t += p.getIndices().getCount() / 3;
  console.log(name, 'tris', t, (fs.statSync(`${OUT}/${name}.glb`).size / 1e6).toFixed(2) + 'MB', Date.now() - t0 + 'ms');
}
