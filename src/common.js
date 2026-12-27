// ARCHITECTURE shared by every plan: street front, entrance court, open stair, belvedere, caretaker's lodge.
import { FL, CE, BF } from './levels.js';
export function street(k) {
  k.in('out', 'base', () => {
    k.box('trav', -9.25, -.3, 0, -9.0, 2.9, .3, { f: { bottom: 0 } }); k.box('trav', -3.4, -.3, 0, .05, 2.9, .3, { f: { bottom: 0 } }); k.box('trav', 1.85, -.3, 0, 4.6, 2.9, .3, { f: { bottom: 0 } });
    k.slatsX('bronze', -8.98, -3.42, .1, .2, .06, 2.7, .05, .105); k.b('bronze', -9, .02, .08, -3.4, .08, .22); k.b('bronze', -9, 2.66, .08, -3.4, 2.74, .22); k.collide(-9, 0, .05, -3.4, 2.7, .25);
    // pedestrian gate, left ajar
    k.at(.08, 0, .15, -1.25, () => { k.slatsX('slat', 0, 1.72, -.03, .03, .05, 2.7, .1, .115); k.b('bronze', 0, .05, -.05, 1.72, .1, .05); k.b('bronze', 0, 2.66, -.05, 1.72, 2.7, .05); });
    k.box('fascia', -.1, 2.9, -.25, 2.0, 3.0, 1.0, { f: { bottom: 'ceil' } }); k.strip('x', .1, 1.8, 0, 2.86, .12, .6);
    // number plate 63
    const seg = (x, a) => { const S = { a: [0, .3, .17, .33], d: [0, 0, .17, .03], g: [0, .15, .17, .18], b: [.14, .15, .17, .33], c: [.14, 0, .17, .18], e: [0, 0, .03, .18], f: [0, .15, .03, .33] }; for (const s of a) { const q = S[s]; k.b('brass', x - q[2], 1.75 + q[1], -.03, x - q[0], 1.75 + q[3], 0); } }; seg(-.75, 'afgecd'); seg(-1.0, 'abgcd');
    for (const x of [-2.6, 3.2]) { k.b('bronze', x - .05, 1.9, -.09, x + .05, 2.3, 0); k.b('led', x - .03, 1.92, -.095, x + .03, 1.93, -.02); k.lamp(x, 1.85, -.2, 1.2, { dir: [0, -1, .15], cone: 60 }); }
    // carport: a blade of steel and timber on two columns
    k.in('out', 'roof', () => k.box('fascia', -9.25, 2.62, .5, -3.3, 2.8, 7.7, { f: { bottom: 'ceil', top: 'roofgravel' }, rot: 'b', col: 0 })); for (const z of [1.4, 6.8]) k.b('bronze', -3.6, 0, z - .06, -3.48, 2.62, z + .06, { col: 1 });
    k.in('out', 'roof', () => { k.strip('z', .8, 7.4, 0, 2.6, -6.3, .9, { dir: [0, -1, 0], cone: 80 }); });
  });
}
export function stairs(k) { // straight flight of cantilevered oak treads over an indoor garden
  const n = 19, r = .19, g = .284; for (let i = 1; i <= n; i++) { const x1 = 7.3 - g * (i - 1), y = FL + r * i; k.b('oak', x1 - g - .03, y - .075, 13.3, x1, y, 14.6, { col: 0, rot: 1 }); k.b('led', x1 - g, y - .08, 13.32, x1 - .03, y - .074, 13.335); if (i % 3 === 1) k.lamp(x1 - .15, y - .12, 13.42, .28, { dir: [0, -1, .2], cone: 85 }); k.collide(x1 - g - .03, y - .3, 13.3, x1, y, 14.6); }
  const pts = []; // sloped glass balustrade
  for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6, X = t => 7.25 - t * 5.3, Y = t => FL + .2 + t * 3.55; const g2 = new k.T.BufferGeometry(), P = [X(a), Y(a) - .2, X(b), Y(b) - .2, X(b), Y(b) + .95, X(a), Y(a) + .95], z = 14.63; g2.setAttribute('position', new k.T.Float32BufferAttribute([P[2], P[3], z, P[0], P[1], z, P[6], P[7], z, P[2], P[3], z, P[6], P[7], z, P[4], P[5], z], 3)); g2.setAttribute('normal', new k.T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g2.setAttribute('uv', new k.T.Float32BufferAttribute(new Array(12).fill(0), 2)); k.mesh('glass', g2); }
  k.rod('bronze', [7.25, FL + 1.17, 14.63], [1.95, FL + 4.72, 14.63], .018); for (let i = 0; i < 6; i++) k.collide(7.25 - (i + 1) * .88, FL + .3 + i * .59, 14.62, 7.25 - i * .88, FL + 1.8 + i * .59, 14.66);
  k.box('river', 2.4, FL, 13.3, 6.6, FL + .04, 14.55, { col: 0 }); k.b('bronze', 2.36, FL, 14.55, 6.64, FL + .07, 14.59); k.b('bronze', 2.36, FL, 13.3, 2.4, FL + .07, 14.59);
}
export function belvedere(k) { // the single room up there: glass on three sides, long view over pool, grove and mountains
  const X0 = -4.4, X1 = 6.8, Z0 = 13.15, Z1 = 18.6, T = 6.95;
  k.in('bel', 'roof', () => {
    k.slab('oakfloor', X0, 4.05, Z0, X1, BF, Z1, [[1.9, 13.3, 6.6, 14.7]], { f: { bottom: 0, side: 'fascia' }, col: 0 }); k.collide(X0, 4.0, Z0, 1.9, BF, Z1); k.collide(1.9, 4.0, 14.7, X1, BF, Z1); k.collide(6.6, 4, Z0, X1, BF, 14.7);
    for (const [a, b, y0, y1] of [[X0, -3.4, BF, T], [1.4, X1, BF, T], [-3.4, 1.4, BF, 5.15], [-3.4, 1.4, 6.35, T]]) { k.box('charcoal', a, y0 - (y0 === BF ? .2 : 0), Z0 - .08, b, y1, Z0 + .04, { f: { s: 0 } }); k.box('slat', a, y0, Z0 + .04, b, y1, Z0 + .15, { f: { n: 0 }, rot: 1 }); }
    k.glaze('x', -3.4, 1.4, Z0 + .03, 5.15, 6.35, 3); k.glaze('z', Z0 + .1, Z1 - .02, X0 + .06, BF, T, 4); k.glaze('z', Z0 + .1, Z1 - .02, X1 - .06, BF, T, 4); k.glaze('x', X0, X1, Z1 - .06, BF, T, 7, { open: [3, 4] }); k.glaze('x', .4, 2, Z1 - .14, BF, T - .02, 1);
    k.box('fascia', X0 - .9, T, 12.3, X1 + 1.1, 7.2, 20.3, { f: { bottom: 'ceil', top: 'roofgravel' }, rot: 'b', col: 0 }); k.strip('x', X0 - .6, X1 + .8, 0, T - .02, 20.05, .5, { step: 1.5, zone: 'out' });
    for (const x of [-3, -.6, 1.6, 4.4]) k.down(x, T, 16.6, 1.8); k.down(4.2, T, 14, 1.8);
    k.rail('x', 1.9, 6.6, 14.72, BF); k.rail('z', 13.35, 14.72, 6.6, BF);
    // roof terrace
    k.in('out', 'roof', () => { k.box('deck', -2.0, 4.05, 18.75, X1, BF - .03, 24.6, { f: { bottom: 0 }, rot: 't' }); k.rail('x', -2, X1, 24.55, BF - .03); k.rail('z', 18.8, 24.55, X1 - .05, BF - .03); k.rail('z', 18.8, 24.55, -1.95, BF - .03); k.strip('x', -1.9, X1 - .1, 0, BF, 24.45, .25, { step: 1.4 }); });
  });
}
export function lodge(k) { // caretaker's house by the gate: 32 m2 studio with its own bath
  const X0 = 4.6, X1 = 9.25, Z0 = 0, Z1 = 7.3, F = .15, H = 2.95;
  k.in('out', 'house', () => { k.box('charcoal', X0, -.3, Z0, X1 + .25, H, .12, { f: { s: 0, bottom: 0 } }); k.slatsX('slat', X0, X1 + .2, -.08, -.01, .1, H, .055, .12); k.box('trav', X0, -.3, 7.18, X1, H, Z1, { f: { n: 0, bottom: 0 } }); k.box('trav', X0, -.3, .12, X0 + .12, H, 2.2, { f: { e: 0, bottom: 0 } }); k.box('trav', X0, -.3, 6.5, X0 + .12, H, 7.18, { f: { e: 0, bottom: 0 } }); });
  k.in('lodge', 'house', () => {
    k.box('oakfloor', X0, -.3, .12, X1, F, 7.18, { f: { bottom: 0, side: 'fascia' }, rot: 't' }); k.box('plaster', X0, F, .12, X1, H, .3, { f: { n: 0 } }); k.box('plaster', X0, F, 7.0, X1, H, 7.18, { f: { s: 0 } }); k.box('plaster', X1 - .1, F, .3, X1, H, 7, { f: { e: 0 } }); k.box('plaster', X0 + .12, F, .3, X0 + .22, H, 2.2, { f: { w: 0 } }); k.box('plaster', X0 + .12, F, 6.5, X0 + .22, H, 7, { f: { w: 0 } });
    k.box('plaster', 6.9, F, .3, 7.0, H, 1.7); k.box('plaster', 7.0, F, 2.6, X1 - .1, H, 2.7); k.box('plaster', 6.9, F, 2.45, 7.0, H, 2.7); k.box('plaster', 6.9, 2.4, 1.7, 7.0, H, 2.45); k.b('walnut', 6.93, F, 1.7, 6.97, 2.4, 2.45, { rot: 1, col: 1 }); k.b('kitkat', 7.0, F, .3, X1 - .1, 2.4, .32);
    k.glaze('z', 3.2, 6.5, X0 + .1, F, H, 3); k.at(X0 + .1, 0, 2.22, -.5, () => k.b('walnut', -.02, F, 0, .03, H - .05, .95, { rot: 1 }));
    k.in('lodge', 'roof', () => { k.box('ceilw', X0, H - .05, .12, X1, H, 7.18, { f: { top: 0, side: 0 }, col: 0 }); }); k.down(8, H - .05, 1.5, 1.4); k.down(6, H - .05, 1.4, 1.2); k.down(8.2, H - .05, 4, 1.4); k.down(6, H - .05, 5, 1.4);
  });
  k.in('out', 'roof', () => { k.box('fascia', X0 - .7, H, -.3, X1 + .25, 3.2, 7.9, { f: { bottom: 'ceil', top: 'soil' }, col: 0 }); k.strip('z', .4, 7.4, 0, H - .02, X0 - .45, .45, { step: 1.5 }); });
}
export function entry(k) {
  k.in('out', 'base', () => {
    // floating travertine slabs through gravel
    for (let i = 0; i < 7; i++) k.box('terrace', .1, -.1, .7 + i * 1.18, 2.3, .07, 1.72 + i * 1.18, { f: { bottom: 0 } });
    for (let i = 0; i < 2; i++) k.box('terrace', -.2, -.1, 8.95 + i * .42, 2.6, .15 * (i + 1), 9.75 + i * .42, { f: { bottom: 0 } });
    k.box('terrace', -.55, -.1, 9.79, 2.9, FL, 13, { f: { bottom: 0 } });
    // reflecting pool
    const r = { f: { bottom: 0 } }; k.box('stonedark', -9.25, -.3, 8.55, -.55, .42, 8.8, r); k.box('stonedark', -.8, -.3, 8.8, -.55, .42, 12.75, r); k.box('stonedark', -9.25, -.3, 8.8, -.8, .06, 12.75, { f: { bottom: 0, n: 0, s: 0, e: 0, w: 0 } }); k.box('stonedark', -8.6, -.3, 12.75, -.55, .42, 13, r); k.box('river', -9.25, -.3, 12.75, -8.6, .42, 13, r);
    k.water.push([-9.25, 8.8, -.8, 12.75]);
    for (const x of [-7.6, -5.4, -3.2]) k.lamp(x, .3, 12.3, 1.6, { dir: [0, .85, .5], cone: 70 });
    // olive court: raised bed cut from the same travertine
    k.box('trav', 3.9, -.3, 9.0, 8.1, .5, 9.18, r); k.box('trav', 3.9, -.3, 11.7, 8.1, .5, 11.88, r); k.box('trav', 3.9, -.3, 9.18, 4.08, .5, 11.7, r); k.box('trav', 7.92, -.3, 9.18, 8.1, .5, 11.7, r); k.box('soil', 4.08, .1, 9.18, 7.92, .42, 11.7, { f: { bottom: 0, side: 0 } });
    k.strip('x', 3.95, 8.05, 0, .02, 8.96, .35); k.lamp(5.2, .6, 11.3, 3.6, { dir: [.15, .9, -.35], cone: 60 }); k.lamp(7.0, .6, 9.6, 3.2, { dir: [-.25, .9, .2], cone: 60 }); k.lamp(6, .6, 12.6, 2.6, { dir: [0, .8, .6], cone: 75 });
  });
}
