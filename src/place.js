// GLB instancing shared by the renderer and the baker: pick node(s), recentre on the plot origin, return placed geometry list.
import * as THREE from 'three';
export function pickParts(root, n) { // -> [{geo, mat}] with baked node transforms
  root.updateMatrixWorld(true); const names = n ? (Array.isArray(n) ? n : [n]) : null; const parts = [], bb = new THREE.Box3();
  root.traverse(o => { if (!o.isMesh) return; if (names) { let a = o, ok = false; while (a) { if (names.includes(a.name)) { ok = true; break; } a = a.parent; } if (!ok) return; } const src = o.geometry, g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const s = src.attributes[k]; if (!s) continue; const a = new Float32Array(s.count * s.itemSize); for (let i = 0; i < s.count; i++) for (let j = 0; j < s.itemSize; j++) a[i * s.itemSize + j] = s.getComponent(i, j); g.setAttribute(k, new THREE.BufferAttribute(a, s.itemSize)); } if (src.index) g.setIndex(new THREE.BufferAttribute(new Uint32Array(src.index.array), 1)); g.applyMatrix4(o.matrixWorld); g.computeBoundingBox(); bb.union(g.boundingBox); parts.push({ geo: g, mat: o.material }); });
  if (names && parts.length) { const c = bb.getCenter(new THREE.Vector3()); for (const p of parts) p.geo.translate(-c.x, 0, -c.z); } return parts;
}
