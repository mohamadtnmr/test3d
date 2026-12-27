// Geometry kit shared by the browser and the offline light baker (no DOM use in here).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class Kit {
  constructor() { this.quads = []; this.meshes = []; this.models = []; this.lamps = []; this.boxes = []; this.water = []; this.zone = 'out'; this.group = 'base'; this.stack = [new THREE.Matrix4()]; this.nocol = false; }
  get M() { return this.stack[this.stack.length - 1]; }
  at(x, y, z, ry, fn) { const m = new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z); this.stack.push(this.M.clone().multiply(m)); fn(); this.stack.pop(); }
  in(zone, group, fn) { const z = this.zone, g = this.group; this.zone = zone; if (group) this.group = group; fn(); this.zone = z; this.group = g; }
  collide(x0, y0, z0, x1, y1, z1) { if (this.nocol) return; const b = new THREE.Box3(V(x0, y0, z0), V(x1, y1, z1)).applyMatrix4(this.M); this.boxes.push([b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z]); }
  // ---- lightmapped architecture -------------------------------------------------
  quad(mat, o, u, v, uv, opt = {}) { this.quads.push({ mat, zone: opt.zone || this.zone, group: opt.group || this.group, o, u, v, uv, d: opt.d || 1 }); }
  /** axis-aligned box. opt.f = {top,bottom,n,s,e,w}: per-face material or 0 to skip; opt.rot rotates grain; opt.col=0 disables collision */
  box(mat, x0, y0, z0, x1, y1, z1, opt = {}) {
    const f = opt.f || {}, r = opt.rot, F = k => (f[k] !== undefined ? f[k] : (f.side !== undefined && 'nsew'.includes(k) ? f.side : mat)); const ro = opt.uo || [0, 0];
    const Q = (k, o, u, v, a, b, c, d) => { const m = F(k); if (!m) return; const R = r === true || (Array.isArray(r) && r.includes(k)) || (typeof r === 'string' && r.includes(k[0])); let uv = [a + ro[0], b + ro[1], c + ro[0], d + ro[1]]; this.quad(m, o, u, v, R ? { r: 1, a: uv } : { r: 0, a: uv }, opt); };
    const X = x1 - x0, Y = y1 - y0, Z = z1 - z0;
    Q('top', [x0, y1, z1], [X, 0, 0], [0, 0, -Z], x0, -z1, x1, -z0); Q('bottom', [x0, y0, z0], [X, 0, 0], [0, 0, Z], x0, z0, x1, z1);
    Q('s', [x0, y0, z1], [X, 0, 0], [0, Y, 0], x0, y0, x1, y1); Q('n', [x1, y0, z0], [-X, 0, 0], [0, Y, 0], -x1, y0, -x0, y1);
    Q('e', [x1, y0, z1], [0, 0, -Z], [0, Y, 0], -z1, y0, -z0, y1); Q('w', [x0, y0, z0], [0, 0, Z], [0, Y, 0], z0, y0, z1, y1);
    if (opt.col !== 0) this.collide(x0, y0, z0, x1, y1, z1);
  }
  /** horizontal slab with rectangular holes */
  slab(mat, x0, y0, z0, x1, y1, z1, holes, opt = {}) {
    const xs = [...new Set([x0, x1, ...holes.flatMap(h => [h[0], h[2]])])].sort((a, b) => a - b), zs = [...new Set([z0, z1, ...holes.flatMap(h => [h[1], h[3]])])].sort((a, b) => a - b);
    const inside = (x, z) => x > x0 && x < x1 && z > z0 && z < z1 && !holes.some(h => x > h[0] && x < h[2] && z > h[1] && z < h[3]);
    for (let j = 0; j < zs.length - 1; j++) { let i = 0; while (i < xs.length - 1) { const mz = (zs[j] + zs[j + 1]) / 2; if (!inside((xs[i] + xs[i + 1]) / 2, mz)) { i++; continue; } let k = i; while (k + 1 < xs.length - 1 && inside((xs[k + 1] + xs[k + 2]) / 2, mz)) k++; const from = this.quads.length; this.box(mat, xs[i], y0, zs[j], xs[k + 1], y1, zs[j + 1], opt);
      for (const q of this.quads.slice(from)) if (q.v[1] && q.u[0]) { // sides where two pieces meet: draw only the part a hole leaves exposed (q.clip, as fractions along u)
        const nz = q.u[0] < 0 ? j - 1 : j + 1, X = xs[k + 1] - xs[i]; let a = Infinity, b = -Infinity; for (let c = i; c <= k; c++) if (nz < 0 || nz > zs.length - 2 || !inside((xs[c] + xs[c + 1]) / 2, (zs[nz] + zs[nz + 1]) / 2)) { a = Math.min(a, xs[c]); b = Math.max(b, xs[c + 1]); }
        const f0 = (a - xs[i]) / X, f1 = (b - xs[i]) / X; q.clip = a > b ? null : q.u[0] < 0 ? [1 - f1, 1 - f0] : [f0, f1]; }
      i = k + 1; } }
  }
  // ---- free meshes (lit by the probe volume) -------------------------------------
  mesh(mat, geo, opt = {}) { const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(this.M); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); this.meshes.push({ mat, zone: opt.zone || this.zone, group: opt.group || this.group, geo: g, occ: opt.occ }); return g; }
  uvw(g, rot, s = 1) { // metre-true uvs by dominant axis, computed in local space
    if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i += 3) { const nx = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2)), ny = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)), nz = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));
      for (let k = i; k < i + 3; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); let a, b; if (ny >= nx && ny >= nz) { a = x; b = -z; } else if (nx > nz) { a = z; b = y; } else { a = x; b = y; } if (rot) [a, b] = [b, a]; uv[k * 2] = a * s; uv[k * 2 + 1] = b * s; } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
  }
  b(mat, x0, y0, z0, x1, y1, z1, o = {}) { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); this.mesh(mat, this.uvw(g, o.rot), o); if (o.col) this.collide(x0, y0, z0, x1, y1, z1); }
  rb(mat, x0, y0, z0, x1, y1, z1, r = .03, o = {}) { const X = x1 - x0, Y = y1 - y0, Z = z1 - z0; const g = new RoundedBoxGeometry(X, Y, Z, o.seg || 3, Math.min(r, X / 2.01, Y / 2.01, Z / 2.01)); if (o.tilt) g.rotateX(o.tilt); if (o.roll) g.rotateZ(o.roll); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); this.mesh(mat, this.uvw(g, o.rot), o); if (o.col) this.collide(x0, y0, z0, x1, y1, z1); }
  /** soft cushion: a box whose faces swell like a filled pillow */
  cushion(mat, x, y, z, w, h, d, o = {}) {
    const g = new THREE.BoxGeometry(w, h, d, 10, 6, 10), p = g.attributes.position, a = w / 2, b = h / 2, c = d / 2, k = o.puff ?? .5, e = o.e ?? 6;
    for (let i = 0; i < p.count; i++) { let u = p.getX(i) / a, v = p.getY(i) / b, t = p.getZ(i) / c; const l = Math.pow(Math.pow(Math.abs(u), e) + Math.pow(Math.abs(v), e) + Math.pow(Math.abs(t), e), 1 / e) || 1; const m = Math.max(Math.abs(u), Math.abs(v), Math.abs(t)); const s = m / l; u *= s; v *= s; t *= s; const f = 1 + k * .32 * (1 - u * u) * (1 - t * t) - k * .10; p.setXYZ(i, u * a, v * b * f, t * c); }
    g.computeVertexNormals(); const q = this.uvw(this.smooth(g)); if (o.rx) q.rotateX(o.rx); if (o.rz) q.rotateZ(o.rz); if (o.ry) q.rotateY(o.ry); q.translate(x, y, z); this.mesh(mat, q, o);
  }
  smooth(g) { // average normals of coincident vertices
    const p = g.attributes.position, n = g.attributes.normal, m = new Map(); const K = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`;
    for (let i = 0; i < p.count; i++) { const k = K(i), a = m.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); m.set(k, a); }
    for (let i = 0; i < p.count; i++) { const a = m.get(K(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } return g;
  }
  cyl(mat, x, y0, y1, z, r0, r1 = r0, o = {}) { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, o.seg || 28, 1, !!o.open); g.translate(x, (y0 + y1) / 2, z); this.mesh(mat, o.keepUV ? g : this.uvw(g), o); if (o.col) this.collide(x - r0, y0, z - r0, x + r0, y1, z + r0); }
  cylZ(mat, r) { const g = new THREE.CircleGeometry(r, 20); this.mesh(mat, g); }
  disc(mat, r) { this.mesh(mat, new THREE.CircleGeometry(r, 48)); }
  ringZ(mat, r0, r1) { const g = new THREE.RingGeometry(r0, r1, 48); g.translate(0, 0, .002); this.mesh(mat, g); }
  get T() { return THREE; }
  lathe(mat, x, y, z, pts, o = {}) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 32); if (o.sx) g.scale(o.sx, 1, o.sz || 1); g.translate(x, y, z); this.mesh(mat, this.uvw(g), o); }
  sph(mat, x, y, z, r, o = {}) { const g = new THREE.SphereGeometry(r, o.seg || 20, o.seg ? o.seg >> 1 : 14); if (o.s) g.scale(...o.s); g.translate(x, y, z); this.mesh(mat, this.uvw(g), o); }
  tube(mat, pts, r, o = {}) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), !!o.closed, 'catmullrom', o.tension ?? .5); this.mesh(mat, this.uvw(new THREE.TubeGeometry(c, o.n || 24, r, o.seg || 8, !!o.closed)), o); }
  rod(mat, a, b, r, o = {}) { const A = V(...a), B = V(...b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r, r, L, o.seg || 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); this.mesh(mat, this.uvw(g), o); }
  extrude(mat, pts, y0, h, o = {}) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 2, curveSegments: 16 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); this.mesh(mat, this.uvw(g, o.rot), o); }
  /** flat picture/rug: unit uvs. dir: 'y' horizontal, 'n','s','e','w' facing */
  plane(mat, x, y, z, w, h, dir, o = {}) { const g = new THREE.PlaneGeometry(w, h); if (dir === 'y') g.rotateX(-Math.PI / 2); if (dir === 'n') g.rotateY(Math.PI); if (dir === 'e') g.rotateY(Math.PI / 2); if (dir === 'w') g.rotateY(-Math.PI / 2); if (dir === 'down') g.rotateX(Math.PI / 2); g.translate(x, y, z); if (o.m) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h); } this.mesh(mat, g, o); }
  slatsX(mat, x0, x1, z0, z1, y0, y1, w = .04, pitch = .09, o = {}) { for (let x = x0; x + w <= x1 + 1e-4; x += pitch) this.b(mat, x, y0, z0, x + w, y1, z1, { rot: 1, ...o }); if (o.collide) this.collide(x0, y0, z0, x1, y1, z1); }
  slatsZ(mat, z0, z1, x0, x1, y0, y1, w = .04, pitch = .09, o = {}) { for (let z = z0; z + w <= z1 + 1e-4; z += pitch) this.b(mat, x0, y0, z, x1, y1, z + w, { rot: 1, ...o }); if (o.collide) this.collide(x0, y0, z0, x1, y1, z1); }
  /** framed glazing in a plane. ax 'x': spans x at depth z; ax 'z': spans z at depth x. n = panes; open = indices left open */
  glaze(ax, a0, a1, at, y0, y1, n, o = {}) {
    const f = o.fw || .045, d = o.fd || .09, m = o.mat || 'bronze', B = (p, q, r, s) => ax === 'x' ? this.b(m, p, r, at - d / 2, q, s, at + d / 2) : this.b(m, at - d / 2, r, p, at + d / 2, s, q);
    B(a0, a1, y1 - f, y1); if (!o.nosill) B(a0, a1, y0, y0 + (o.sill || .03)); const w = (a1 - a0) / n, open = o.open || [];
    for (let i = 0; i <= n; i++) { if (i > 0 && i < n && open.includes(i - 1) && open.includes(i)) continue; const c = a0 + w * i; B(Math.max(a0, c - f / 2), Math.min(a1, c + f / 2), y0, y1); }
    for (let i = 0; i < n; i++) { if (open.includes(i)) continue; const c = a0 + w * (i + .5); ax === 'x' ? this.plane('glass', c, (y0 + y1) / 2, at, w, y1 - y0, 's') : this.plane('glass', at, (y0 + y1) / 2, c, w, y1 - y0, 'e'); const p = a0 + w * i, q = p + w; ax === 'x' ? this.collide(p, y0, at - .05, q, y1, at + .05) : this.collide(at - .05, y0, p, at + .05, y1, q); }
  }
  rail(ax, a0, a1, at, y0, h = 1.0) { ax === 'x' ? (this.plane('glass', (a0 + a1) / 2, y0 + h / 2, at, a1 - a0, h, 's'), this.b('bronze', a0, y0 + h, at - .02, a1, y0 + h + .03, at + .02), this.collide(a0, y0, at - .04, a1, y0 + h, at + .04)) : (this.plane('glass', at, y0 + h / 2, (a0 + a1) / 2, a1 - a0, h, 'e'), this.b('bronze', at - .02, y0 + h, a0, at + .02, y0 + h + .03, a1), this.collide(at - .04, y0, a0, at + .04, y0 + h, a1)); }
  curtain(mat, ax, a0, a1, at, y0, y1, o = {}) { const n = Math.max(12, Math.round((a1 - a0) * 34)), amp = o.amp || .045, k = o.k || 38, pos = [], nor = [], uv = [], P = [], s = 1; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, w = Math.sin(a * k) * amp + Math.sin(a * k * .37 + 1) * amp * .4, dw = Math.cos(a * k) * k * amp; const l = Math.hypot(1, dw); P.push([a, w, -dw / l, 1 / l]); } const push = (p, y, v) => { ax === 'x' ? (pos.push(p[0], y, at + p[1]), nor.push(p[2], 0, p[3])) : (pos.push(at + p[1], y, p[0]), nor.push(p[3], 0, p[2])); uv.push(p[0] * 1.5, v); };
    for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1]; push(a, y0, y0); push(b, y0, y0); push(b, y1, y1); push(a, y0, y0); push(b, y1, y1); push(a, y1, y1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); this.mesh(mat, g, o); }
  // ---- assets & light -----------------------------------------------------------------
  /** place a GLB; o: {n: node name(s) to pick, s: scale, ry, sway, col: [w,h,d]} */
  model(file, x, y, z, o = {}) { const m = this.M.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), V(1, 1, 1).multiplyScalar(o.s || 1))); this.models.push({ file, n: o.n, zone: o.zone || this.zone, group: o.group || this.group, m, tint: o.tint, sway: o.sway, noshadow: o.noshadow, veg: o.veg }); if (o.col) { const c = o.col; this.collide(x - c[0] / 2, y, z - c[2] / 2, x + c[0] / 2, y + c[1], z + c[2] / 2); } }
  lamp(x, y, z, I, o = {}) { const p = V(x, y, z).applyMatrix4(this.M); let d = null; if (o.dir) d = V(...o.dir).transformDirection(this.M).toArray(); this.lamps.push({ p: p.toArray(), I, c: o.c || [1, .80, .58], dir: d, cos: Math.cos((o.cone || 60) * Math.PI / 180), day: o.day || 0 }); }
  down(x, y, z, I = 1.6, cone = 42) { this.cyl('bronze', x, y - .012, y, z, .05, .05, { seg: 16 }); this.cyl('led', x, y - .014, y - .010, z, .032, .032, { seg: 12 }); this.lamp(x, y - .03, z, I, { dir: [0, -1, 0], cone }); }
  strip(ax, a0, a1, b, y, c, I = .5, o = {}) { const w = o.w || ((o.zone || this.zone) === 'out' ? .018 : .012); ax === 'x' ? this.b(o.mat || 'led', a0, y, c - w, a1, y + w, c + w) : this.b(o.mat || 'led', c - w, y, a0, c + w, y + w, a1); const n = Math.max(1, Math.round((a1 - a0) / (o.step || .7))); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n, of = o.off || [0, 0, 0]; ax === 'x' ? this.lamp(a + of[0], y + of[1], c + of[2], I, o) : this.lamp(c + of[0], y + of[1], a + of[2], I, o); } }
  /** merge free meshes by material/zone/group */
  merged() { const m = new Map(); for (const e of this.meshes) { const k = `${e.mat}|${e.zone}|${e.group}`; (m.get(k) || m.set(k, []).get(k)).push(e.geo); } return [...m].map(([k, g]) => { const [mat, zone, group] = k.split('|'); return { mat, zone, group, geo: mergeGeometries(g) }; }); }
}
export { THREE, V };
