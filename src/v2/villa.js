// ARCHITECTURE, plan 2. Plot 19 x 63 m: x -9.5..9.5 (west..east), z 0 (street, north) .. 63 (grove, south).
// Water suite: front corner of the main volume, bed facing the reflecting pool. Primary suite: far end of the wing, behind library and spa. Grove suite: a small house of its own at the edge of the trees.
import { FL, CE, WC, BF } from '../levels.js'; import { street, entry, stairs, belvedere, lodge } from '../common.js';
export const ROOMS = [ // name, x0,z0,x1,z1 (for labels and area schedule)
  ['Carport', -9.25, .5, -3.4, 7.6], ["Caretaker's lodge", 4.6, .3, 9.25, 7.3], ['Olive court', 2.9, 7.6, 9.25, 13], ['Water suite', -8.1, 13.3, -4.05, 20.6], ['Guest WC', -4, 13.3, -2, 14.95], ['Foyer', -1.9, 13.3, 2.2, 16.6], ['Laundry', -2.9, 18.15, -2, 20.6],
  ['Kitchen', -8.1, 20.75, -1.6, 25], ['Dining', -1.5, 18.5, 1.6, 25], ['Living', 2.2, 14.9, 8.1, 25], ['Library', -8.2, 25.3, -1.4, 31.2], ['Sauna & spa', -6.6, 31.4, -1.4, 35.7], ['Primary suite', -8.2, 35.8, -1.4, 45.9],
  ['Pool', 3, 29.6, 7, 44.6], ['Jacuzzi', 3, 44.6, 5.8, 47.4], ['Grove suite', .6, 48.2, 8.7, 52.3], ['Fire garden', -8, 48.6, -2.2, 53], ['Grove (10 m)', -9.25, 53, 9.25, 63],
];
export const FIRE = [-5.1, 50.65, 2.3]; // centre x, z and radius of the fire garden
export const STONES = [[-1.35, 49.1], [-1.4, 50], [-1.35, 50.9], [-1.15, 51.8], [-.8, 52.7], [-.45, 53.6], [-.25, 54.5], [-.3, 55.4], [-.6, 56.3], [-1.05, 57.1], [-1.65, 57.8], [-2.35, 58.4]];

export function buildVilla(k) { site(k); street(k); entry(k); living(k); water(k); wing(k); belvedere(k); pool(k); groveHouse(k); garden(k); lodge(k); }

/** straight wall along ax with door openings [from, to, head height] */
function wall(k, ax, a0, a1, c0, c1, y1, mat, doors = [], o = {}) {
  const B = (p, q, y0, y) => q - p > .01 && (ax === 'x' ? k.box(mat, p, y0, c0, q, y, c1, o) : k.box(mat, c0, y0, p, c1, y, q, o)); let a = a0;
  for (const [d0, d1, h = 2.85] of doors) { B(a, d0, FL, y1); B(d0, d1, h, y1); a = d1; } B(a, a1, FL, y1);
}
/** walnut door leaf hinged at x,z, swung to ry */
const leaf = (k, x, z, ry, w = .9, h = 2.84) => k.at(x, 0, z, ry, () => { k.b('walnut', 0, FL + .01, -.02, w, h, .02, { rot: 1 }); for (const s of [-.05, .03]) k.b('brass', w - .1, 1.42, s, w - .07, 1.6, s + .02); });

function site(k) {
  k.in('out', 'base', () => {
    const G = (m, x0, z0, x1, z1, y = 0, o = {}) => k.box(m, x0, y - .3, z0, x1, y, z1, { f: { bottom: 0 }, d: .7, ...o });
    G('asphalt', -40, -9, 40, -2, -.08, { d: .12 }); G('paver', -40, -2, 40, 0, 0, { d: .2 });
    G('paver', -9.25, .3, -3.2, 8.4); G('gravel', -3.2, .3, 4.6, 8.4); G('gravel', -.5, 8.4, 2.9, 13); G('gravel', 2.9, 7.3, 9.25, 13);
    G('soil', -9.25, 13, -8.35, 47.7, .3); G('soil', 8.35, 13, 9.25, 25.1, .3); G('soil', 7.5, 28.7, 9.25, 47.4, .33);
    G('grass', -9.25, 48.5, -.6, 53.2); G('grass', -.6, 52.9, 9.25, 53.2); G('grass', -9.25, 53.2, 9.25, 63); G('gravel', 9.0, 47.4, 9.25, 52.9, .1);
    const cap = { f: { top: 'bronze', bottom: 0 } };
    k.box('plaster', -9.5, -.3, 0, -9.25, 2.75, 63.25, { ...cap, d: .8 });
    k.box('plaster', 9.25, -.3, 0, 9.5, 2.75, 27.6, { ...cap, d: .8 }); k.box('trav', 9.2, -.3, 27.6, 9.5, 3.05, 47.4, { f: { top: 'trav', bottom: 0 } }); k.box('plaster', 9.25, -.3, 47.4, 9.5, 2.75, 63.25, { ...cap, d: .8 });
    k.box('plaster', -9.25, -.3, 63, 9.25, 2.75, 63.25, { ...cap, d: .8 });
  });
}
function living(k) {
  const Z0 = 13, Z1 = 25.1;
  k.in('out', 'house', () => { // north elevation: water + smoked slats | door | travertine. In front of the water suite the slats open up into a screen.
    const c = { f: { s: 0, bottom: 0 } }; k.box('charcoal', -8.35, 0, Z0, -7.9, CE, Z0 + .12, c); k.box('charcoal', -7.9, 0, Z0, -4.3, FL, Z0 + .12, c); k.box('charcoal', -4.3, 0, Z0, -.5, CE, Z0 + .12, c);
    k.slatsX('slat', -4.3, -.55, 12.88, 12.96, .46, CE, .055, .12); k.slatsX('slat', -7.86, -4.35, 12.88, 12.96, .46, CE, .055, .36); k.slatsX('slat', -8.35, -7.86, 12.88, 12.96, .46, CE, .055, .12);
    k.box('trav', 2.1, 0, Z0, 8.35, CE, Z0 + .12, { f: { s: 0, bottom: 0 } }); k.box('trav', 8.23, 0, Z0, 8.35, CE, 14.9, { f: { w: 0, n: 0, bottom: 0 } }); k.box('charcoal', -8.35, 0, Z0 + .12, -8.23, CE, 18.15, { f: { e: 0, bottom: 0 } });
    k.box('trav', 8.23, 0, 18.6, 8.35, CE, 23.4, { f: { w: 0, bottom: 0 } });
    k.box('trav', -9.25, -.3, 8.2, -3.3, 2.45, 8.4, { f: { bottom: 0 } }); for (const x of [-8.2, -6.3, -4.4]) k.lamp(x, .5, 8.7, 1.8, { dir: [0, .9, -.35], cone: 65 }); // backdrop to the reflecting pool, so the bed never faces the car
  });
  k.in('liv', 'house', () => {
    k.box('plaster', -4.05, FL, 13.12, -.5, CE, 13.3, { f: { n: 0 } }); k.box('trav', 2.1, FL, 13.12, 8.23, CE, 13.3, { f: { n: 0 } }); k.box('plaster', 8.1, FL, 13.3, 8.23, CE, 14.9, { f: { e: 0 } });
    // plinth + sunken lounge; the suite's timber floor is let into the stone
    k.slab('floor', -8.35, -.3, 13, 8.35, FL, 25.2, [[2.8, 18.2, 7.6, 23.4], [-8.1, 13.3, -4.05, 18.05], [-4.05, 16.45, -2.0, 18.05]], { f: { bottom: 0, side: 'trav' } }); k.box('floor', 2.8, -.3, 18.2, 7.6, 0, 23.4, { f: { bottom: 0, side: 0 } });
    k.box('floor', 2.8, 0, 20.1, 3.1, .3, 21.5); k.box('floor', 3.1, 0, 20.1, 3.4, .15, 21.5);
    // entrance: 3 m pivot door between glass slots
    k.glaze('x', -.5, .3, 13.15, FL, CE, 1); k.glaze('x', 1.75, 2.1, 13.15, FL, CE, 1); k.b('bronze', .3, 3.5, 13.05, 1.75, CE, 13.25);
    k.at(.62, 0, 13.15, -.95, () => { k.b('walnut', -.30, FL + .02, -.04, 1.13, 3.49, .04, { rot: 1 }); k.b('brass', .98, 1.0, -.09, 1.01, 2.6, -.06); k.b('brass', .98, 1.0, .06, 1.01, 2.6, .09); k.b('bronze', -.31, FL + .01, -.045, -.30, 3.49, .045); });
    // guest WC, and the small lobby in front of the water suite
    wall(k, 'x', -4.05, -1.9, 14.95, 15.1, CE, 'plaster', [[-3.6, -2.8, 2.75]]); k.box('plaster', -2.0, FL, 13.3, -1.9, CE, 14.95); leaf(k, -3.6, 15.0, 1.15, .8, 2.74);
    k.box('slat', -4.05, FL, 16.3, -1.9, CE, 16.45, { rot: 1 }); k.box('slat', -2.0, FL, 16.45, -1.9, CE, 20.75, { rot: 1 });
    // honey-onyx slab, book-matched and back-lit: the first thing you see
    k.box('onyx', -1.66, FL + .02, 16.62, .14, 3.12, 16.82, { uo: [1.66, .49], f: { n: 'onyx', s: 'onyx', e: 'brass', w: 'brass', top: 'brass' } }); k.lamp(-.76, 1.8, 16.3, 2.4, { c: [1, .66, .34], dir: [0, 0, -1], cone: 89 }); k.lamp(-.76, 1.8, 17.15, 2.4, { c: [1, .66, .34], dir: [0, 0, 1], cone: 89 });
    // kitchen: timber wall to the north hides the laundry; stone and shelves to the south; bamboo to the west
    wall(k, 'x', -8.1, -1.9, 20.6, 20.75, CE, 'slat', [[-2.85, -2.05, 2.85]], { rot: 1 }); leaf(k, -2.84, 20.73, 0, .78); wall(k, 'x', -8.2, -1.3, 25.0, 25.2, CE, 'plaster', [[-2.95, -1.6, 2.85]]);
    k.glaze('z', 18.15, 20.62, -8.18, FL, CE, 2); k.glaze('z', 20.73, 25.1, -8.18, FL, CE, 3);
    // east side: fireplace wall, glass slots to the green strip
    k.box('trav', 8.0, FL, 18.6, 8.23, CE, 23.4, { f: { e: 0 } }); k.glaze('z', 14.9, 18.6, 8.15, FL, CE, 3); k.glaze('z', 23.4, 25.1, 8.15, FL, CE, 1);
    k.box('stonedark', 7.62, .0, 18.9, 8.0, .62, 23.1); k.box('stonedark', 7.62, .62, 19.7, 8.0, 1.22, 19.9); k.box('stonedark', 7.62, .62, 22.1, 8.0, 1.22, 22.3); k.box('stonedark', 7.55, 1.22, 18.9, 8.0, 1.36, 23.1); k.box('black', 7.9, .62, 19.9, 8.0, 1.22, 22.1); k.box('walnut', 7.66, .66, 18.92, 7.98, 1.2, 19.68); k.box('walnut', 7.66, .66, 22.32, 7.98, 1.2, 23.08);
    k.lamp(7.7, .95, 21, 1.4, { c: [1, .45, .16], day: .25 });
    // south glass wall: the middle leaves slide away
    k.glaze('x', -1.3, 8.1, 25.1, FL, CE, 4, { open: [1, 2] }); for (const x of [-1.1, 5.95]) k.glaze('x', x, x + 2.2, 25.0, FL, CE - .02, 1);
    for (const [x, z] of [[-1.0, 28.1], [3.1, 28.1], [8.2, 28.1]]) { k.b('bronze', x - .09, FL, z - .012, x + .09, CE, z + .012, { zone: 'out' }); k.b('bronze', x - .012, FL, z - .09, x + .012, CE, z + .09, { zone: 'out' }); k.collide(x - .09, FL, z - .09, x + .09, CE, z + .09); }
    stairs(k);
    for (const x of [2.4, 4.4, 6.4]) for (const z of [17.2, 24.2]) k.down(x, CE, z, 2.2); for (const z of [14.2, 15.8]) for (const x of [-.8, 1.0]) k.down(x, CE, z, 2.0); for (const x of [-7.5, -5.1, -2.7]) k.down(x, CE, 21.2, 1.8); for (const x of [-7.3, -5.2, -3.4]) k.down(x, CE, 24.1, 1.6); k.down(-.9, CE, 18, 1.6); k.down(-.9, CE, 23.9, 1.6); k.down(-2.9, CE, 15.7, 1.6); k.down(-3, CE, 14.1, 1.6); k.down(-2.45, CE, 19.4, 1.4);
    k.strip('z', 18.9, 23.1, 0, CE - .05, 7.9, .8, { off: [-.12, -.05, 0] }); k.strip('x', -8.0, -3.0, 0, CE - .06, 20.8, .5, { off: [0, -.05, .12] });
  });
  k.in('liv', 'roof', () => { // floating roof: one thin plane from canopy to veranda
    const sky = [[-6.5, 21.9, -3.7, 23.5], [-5.5, 18.35, -4.5, 19.05]];
    k.slab('fascia', -8.6, CE, 11.4, 8.75, 4.05, 28.6, [[1.9, 13.3, 6.6, 14.7], ...sky], { f: { bottom: 'ceil', top: 'roofgravel' }, rot: 'b', col: 0 });
    k.collide(-8.6, CE, 11.4, 8.75, 4.05, 13.3); k.collide(-8.6, CE, 14.7, 8.75, 4.05, 28.6); k.collide(-8.6, CE, 13.3, 1.9, 4.05, 14.7); k.collide(6.6, CE, 13.3, 8.75, 4.05, 14.7);
    for (const [a, b, c, d] of sky) { const e = .1; k.box('ceilw', a - e, 4.05, b - e, c + e, 4.35, b, { col: 0 }); k.box('ceilw', a - e, 4.05, d, c + e, 4.35, d + e, { col: 0 }); k.box('ceilw', a - e, 4.05, b, a, 4.35, d, { col: 0 }); k.box('ceilw', c, 4.05, b, c + e, 4.35, d, { col: 0 }); k.plane('glass', (a + c) / 2, 4.36, (b + d) / 2, c - a + .2, d - b + .2, 'y'); }
    k.strip('x', -8.3, 8.4, 0, CE - .02, 11.7, .5, { step: 1.4, zone: 'out' }); k.strip('x', -8.3, 8.4, 0, CE - .02, 28.3, .6, { step: 1.3, zone: 'out' }); for (const x of [.6, 5.6]) k.down(x, CE, 26.6, 2.2); for (const x of [-.0, 2.0]) k.down(x, CE, 12.2, 2.2);
  });
}
function water(k) { // front corner: the bed looks through the screen onto the reflecting pool
  k.in('wat', 'house', () => {
    k.box('oakfloor', -8.1, -.3, 13.3, -4.05, FL, 18.05, { f: { bottom: 0, side: 0 }, rot: 't' }); k.box('oakfloor', -4.05, -.3, 16.45, -2.0, FL, 18.05, { f: { bottom: 0, side: 0 }, rot: 't' });
    k.box('plaster', -8.23, FL, 13.12, -7.9, CE, 13.3, { f: { n: 0 } }); k.box('plaster', -4.3, FL, 13.12, -4.05, CE, 13.3, { f: { n: 0 } }); k.glaze('x', -7.9, -4.3, 13.2, FL, CE, 2); k.box('plaster', -8.23, FL, 13.3, -8.1, CE, 18.15, { f: { w: 0 } });
    wall(k, 'z', 13.3, 18.05, -4.15, -4.05, CE, 'plaster', [[15.2, 16.12], [16.55, 17.95, CE]]); leaf(k, -4.19, 15.2, Math.PI / 2, .9); // sliding door from the lobby; the second opening is the dressing niche
    wall(k, 'x', -8.1, -2.0, 18.0, 18.15, CE, 'plaster', [[-3.95, -3.1]]); leaf(k, -3.12, 18.18, -Math.PI / 2, .82); k.box('plaster', -3.0, FL, 18.15, -2.9, CE, 20.6);
    k.in('wat', 'roof', () => k.slab('ceilw', -8.1, CE - .05, 18.15, -3.0, CE, 20.6, [[-5.5, 18.35, -4.5, 19.05]], { f: { top: 0 }, col: 0 }));
    for (const [x, z] of [[-7.4, 14.2], [-4.8, 14.2], [-7.4, 17.4], [-3.1, 17.1]]) k.down(x, CE, z, 1.5); for (const [x, z] of [[-7.4, 19.4], [-6, 20], [-3.6, 19.4]]) k.down(x, CE - .05, z, 1.4);
  });
}
function wing(k) { // library, spa, then the primary suite at the quiet end
  k.in('out', 'house', () => {
    k.box('fascia', -8.35, 0, 45.88, -1.3, .45, 46, { f: { top: 0, bottom: 0 } }); k.slatsZ('slat', 35.75, 40.75, -1.32, -1.26, FL, WC, .045, .1, { collide: 1 }); k.b('walnut', -1.42, FL, 24.95, -1.28, CE, 25.25, { rot: 1 });
    // spa: a shaded void cut through the wing, open to the deck
    k.box('terrace', -6.6, -.3, 31.35, -1.3, FL, 35.65, { f: { bottom: 0, side: 'fascia' } }); k.box('trav', -4.0, FL, 31.35, -1.3, WC, 31.5, { f: { n: 0 } }); k.box('trav', -6.6, FL, 35.65, -1.3, WC, 35.8, { f: { s: 0 } }); k.box('plaster', -6.6, FL, 34.25, -6.55, WC, 34.6, { f: { w: 0 } });
    k.lamp(-2.7, 3.2, 32.3, 2.4, { dir: [0, -1, 0], cone: 60 }); k.cyl('led', -2.3, WC - .015, WC, 33.2, .05, .05, { seg: 12 }); k.cyl('led', -4.6, WC - .015, WC, 34.9, .05, .05, { seg: 12 }); k.lamp(-2.3, 3.2, 33.2, 1.6, { dir: [0, -1, 0], cone: 55 }); k.lamp(-4.6, 3.2, 34.9, 1.8, { dir: [0, -1, 0], cone: 60 }); k.strip('x', -5.8, -3.2, 0, FL + .34, 35.55, .35, { off: [0, -.06, -.08] });
  });
  k.in('spa', 'house', () => { // cedar cabin, glass front to the shower court and the pool beyond
    const Z0 = 31.5, Z1 = 34.1, X0 = -6.55, X1 = -4.05; k.box('cedar', X0, FL, Z0 - .15, X1, WC, Z0, { f: { n: 0 } }); k.box('cedar', X0 - .05, FL, Z0, X0, WC, Z1, { f: { w: 0 } }); k.box('cedar', X0, FL, Z1, X1 + .05, WC, Z1 + .15); k.box('cedar', X0, 2.92, Z0, X1, WC, Z1, { f: { top: 0, side: 0 }, col: 0 }); k.box('cedar', X0, FL, Z0, X1, .5, Z1, { f: { side: 0 } });
    k.glaze('z', Z0, Z1, X1 + .02, FL, WC, 3, { fw: .04 }); k.b('walnut', X1 + .08, 1.2, 33.18, X1 + .12, 1.9, 33.22);
    for (const [y, x] of [[.95, -5.38], [1.4, -6.0]]) { for (let i = 0; i < 5; i++) k.b('cedar', x - .1 - i * .115, y - .04, Z0 + .02, x - i * .115, y, Z1 - .02); k.b('cedar', x - .05, y - .3, Z0 + .02, x - .02, y - .05, Z1 - .02); } k.collide(X0, FL, Z0, -5.38, .95, Z1); for (const y of [1.75, 2.05]) k.b('cedar', X0 + .02, y, Z0 + .02, X0 + .07, y + .1, Z1 - .02);
    k.strip('z', Z0 + .1, Z1 - .1, 0, .99, -5.93, .7, { off: [.1, -.1, 0] }); k.strip('z', Z0 + .1, Z1 - .1, 0, 1.3, X0 + .08, .7, { off: [.12, .1, 0] }); k.strip('z', Z0 + .1, Z1 - .1, 0, 2.85, X0 + .08, .9, { off: [.12, -.1, 0] });
  });
  k.in('lib', 'house', () => {
    k.box('oakfloor', -8.35, -.3, 25.2, -1.3, FL, 31.35, { f: { bottom: 0, side: 'fascia' } }); k.glaze('z', 25.15, 35.7, -8.18, FL, WC, 7); k.b('plaster', -8.23, WC, 25.2, -8.13, CE, 28.6);
    k.glaze('z', 25.25, 31.2, -1.4, FL, WC, 3, { open: [1] }); k.glaze('z', 29.1, 31.1, -1.48, FL, WC - .02, 1); wall(k, 'x', -8.2, -4.0, 31.2, 31.35, WC, 'plaster', [[-8.1, -6.75]]); k.box('plaster', -4.0, FL, 31.2, -1.3, WC, 31.35, { f: { s: 0 } });
    // short passage along the bamboo; a glass door leads into the spa
    k.box('floor', -8.35, -.3, 31.35, -6.6, FL, 35.8, { f: { bottom: 0, side: 'fascia' } }); wall(k, 'z', 31.35, 35.8, -6.75, -6.6, WC, 'plaster', [[34.6, 35.55]]); k.plane('glass', -6.3, 1.65, 34.62, .7, 2.38, 's'); wall(k, 'x', -8.2, -6.6, 35.65, 35.8, WC, 'plaster', [[-7.95, -7.0]]); leaf(k, -7.93, 35.82, -Math.PI / 2 + .12, .92);
    for (const [x, z] of [[-7.4, 26.5], [-5, 26.5], [-2.6, 26.5], [-7.4, 30.2], [-2.6, 30.2], [-7.4, 32.6], [-7.4, 34.8]]) k.down(x, WC, z, 1.5);
    k.in('lib', 'roof', () => k.box('ceilw', -8.13, WC - .04, 31.35, -6.75, WC, 35.65, { f: { top: 0, side: 0 }, col: 0 }));
  });
  k.in('prim', 'house', () => {
    // dressing along the bamboo, bath behind the slats, bedroom with glass on three sides
    k.box('oakfloor', -8.35, -.3, 35.8, -6.0, FL, 40.5, { f: { bottom: 0, side: 'fascia' }, rot: 't' }); k.box('floor', -6.0, -.3, 35.8, -1.3, FL, 40.5, { f: { bottom: 0, side: 'fascia' } }); k.box('oakfloor', -8.35, -.3, 40.5, -1.3, FL, 46, { f: { bottom: 0, side: 'fascia' }, rot: 't' });
    k.box('plaster', -6.6, FL, 35.78, -1.5, WC, 35.9, { f: { n: 0 } }); wall(k, 'z', 35.8, 40.4, -6.05, -5.95, WC, 'plaster', [[39.35, 40.2]]); leaf(k, -5.91, 39.37, Math.PI / 2, .84); wall(k, 'x', -6.75, -1.5, 40.4, 40.55, WC, 'plaster'); k.box('plaster', -6.75, FL, 40.35, -6.05, WC, 40.4);
    k.glaze('z', 35.7, 45.9, -8.18, FL, WC, 6); k.glaze('z', 36.6, 39.8, -1.45, FL, WC, 2); k.box('plaster', -1.5, FL, 35.8, -1.3, WC, 36.6); k.box('plaster', -1.5, FL, 39.8, -1.3, WC, 40.75);
    k.glaze('z', 40.75, 45.9, -1.4, FL, WC, 3, { open: [1] }); k.glaze('z', 44.1, 45.8, -1.48, FL, WC - .02, 1); k.glaze('x', -8.2, -1.4, 45.9, FL, WC, 4, { open: [2] }); k.glaze('x', -4.8, -3.1, 45.82, FL, WC - .02, 1);
    k.in('prim', 'roof', () => { k.box('ceilw', -8.13, WC - .05, 40.55, -1.5, WC, 45.86, { f: { top: 0, side: 0 }, col: 0 }); k.box('ceilw', -8.13, WC - .05, 35.8, -6.05, WC, 40.4, { f: { top: 0, side: 0 }, col: 0 }); k.slab('ceilw', -5.95, WC - .05, 35.9, -1.5, WC, 40.4, [[-5.7, 36.05, -4.4, 36.85]], { f: { top: 0 }, col: 0 }); });
    for (const [x, z] of [[-7.4, 37], [-7.4, 39.4], [-7.2, 42], [-7.2, 45], [-1.9, 45.2], [-4.6, 45.2], [-5.2, 38.2], [-3.9, 39.8], [-2.3, 38.1]]) k.down(x, WC - .05, z, 1.4);
  });
  k.in('prim', 'roof', () => {
    const h = [-5.7, 36.05, -4.4, 36.85]; k.slab('fascia', -8.6, WC, 25.2, -.25, 3.62, 47.3, [h], { f: { bottom: 'ceil', top: 'roofgravel' }, rot: 'b', col: 0 }); k.collide(-8.6, WC, 25.2, -.25, 3.62, 47.3);
    k.b('bronze', h[0] - .1, 3.62, h[1] - .1, h[2] + .1, 3.74, h[1]); k.b('bronze', h[0] - .1, 3.62, h[3], h[2] + .1, 3.74, h[3] + .1); k.plane('glass', (h[0] + h[2]) / 2, 3.72, (h[1] + h[3]) / 2, 1.5, .9, 'y');
    k.strip('z', 26, 47, 0, WC - .02, -.45, .5, { step: 1.5, zone: 'out' }); k.strip('x', -8.2, -.6, 0, WC - .02, 47.05, .5, { step: 1.5, zone: 'out' });
  });
}
function pool(k) {
  k.in('out', 'base', () => {
    const cop = { f: { bottom: 0, side: 'mosaic' } };
    k.box('terrace', -1.3, -.3, 25.2, 9.25, FL, 28.7, { f: { bottom: 0 } }); k.box('terrace', -1.3, -.3, 28.7, 7.5, FL, 29.2, { f: { bottom: 0, s: 0 } });
    k.box('terrace', 2.6, -1.3, 29.2, 7.5, FL, 29.6, cop); k.box('terrace', 2.6, -1.3, 29.6, 3.0, FL, 47.4, cop); k.box('terrace', 7.0, -1.3, 29.6, 7.5, FL, 47.4, cop);
    k.box('mosaic', 3.0, -1.3, 29.6, 7.0, -1.1, 44.6, { f: { side: 0, bottom: 0 } }); k.box('mosaic', 3.0, -1.1, 29.6, 7.0, .08, 31.5, { f: { bottom: 0, n: 0, e: 0, w: 0 } }); k.box('mosaic', 3.0, -1.1, 31.5, 7.0, -.3, 31.95, { f: { bottom: 0, n: 0, e: 0, w: 0 } }); k.box('mosaic', 3.0, -1.1, 31.95, 7.0, -.7, 32.4, { f: { bottom: 0, n: 0, e: 0, w: 0 } });
    k.water.push([3, 29.6, 7, 44.6]);
    for (const z of [33.5, 36.5, 39.5, 42.5]) for (const s of [0, 1]) { const x = s ? 6.99 : 3.01; k.at(x, -.35, z, s ? -Math.PI / 2 : Math.PI / 2, () => k.cylZ('ledpool', .09)); k.lamp(s ? 6.8 : 3.2, -.35, z, 2.2, { c: [.5, .92, 1], dir: [s ? -1 : 1, -.1, 0], cone: 88 }); }
    // jacuzzi: a raised stone cube that spills into the pool
    const J = { f: { bottom: 0 } }; const jw = [[3.0, 44.6, 5.8, 44.85, .855], [3.0, 47.1, 5.8, 47.4, .92], [3.0, 44.85, 3.28, 47.1, .92], [5.52, 44.85, 5.8, 47.1, .92]]; for (const [a, b, c, d, y] of jw) k.box('stonedark', a, -1.3, b, c, y, d, J);
    k.box('mosaic', 3.28, -1.3, 44.85, 5.52, .1, 47.1, { f: { bottom: 0, side: 0 } }); for (const [a, b, c, d] of [[3.28, 46.65, 5.52, 47.1], [3.28, 44.85, 3.72, 46.65], [5.08, 44.85, 5.52, 46.65]]) k.box('mosaic', a, .1, b, c, .5, d, { f: { bottom: 0 } });
    k.jac = [3.28, 44.6, 5.52, 47.1, .87]; k.lamp(4.4, .35, 45, 1.6, { c: [.5, .92, 1] }); k.lamp(4.4, .35, 46.6, 1.6, { c: [.5, .92, 1] });
    k.box('terrace', 5.8, -.3, 44.6, 7.0, FL, 47.4, { f: { bottom: 0, n: 'mosaic' } }); k.box('stonedark', 5.8, FL, 45.3, 6.25, .68, 46.7, { f: { bottom: 0 } });
    k.strip('x', 3.05, 5.75, 0, .84, 44.58, .3, { mat: 'ledpool', c: [.6, .92, 1], dir: [0, -.6, -1], cone: 85 });
    // sun deck, planter in front of the primary bath
    const P = [36.3, 40.1]; k.slab('deck', -1.3, -.3, 29.2, 2.6, FL, 47.6, [[-1.3, P[0], -.5, P[1]]], { f: { bottom: 0 } }); k.box('soil', -1.3, 0, P[0], -.5, .38, P[1], { f: { bottom: 0, side: 0 } }); k.b('bronze', -.52, .3, P[0], -.5, FL + .02, P[1]); for (const z of [37.2, 39.2]) k.lamp(-.8, .55, z, .7, { dir: [-.4, .9, 0], cone: 80 });
    k.box('terrace', -8.35, -.3, 46, -1.3, FL, 47.6, { f: { bottom: 0 } }); k.box('terrace', -8.35, -.3, 47.6, -.6, .3, 48.05, { f: { bottom: 0 } }); k.box('terrace', -8.35, -.3, 48.05, -.6, .15, 48.5, { f: { bottom: 0 } }); k.strip('x', -8.2, -.7, 0, .27, 47.62, .22, { step: 1.5, off: [0, .02, .06] });
    k.b('bronze', 7.5, .3, 28.7, 7.52, FL + .01, 47.4); for (let z = 29.6; z < 47; z += 2.2) k.lamp(8.1, .5, z, 1.7, { dir: [.55, .85, 0], cone: 75 });
  });
}
function groveHouse(k) { // the third suite: solid stone towards the pool, all glass towards the trees
  k.in('out', 'house', () => {
    k.box('terrace', 2.6, -.3, 47.4, 9.0, FL, 47.6, { f: { bottom: 0, s: 0 } }); k.slab('terrace', -.6, -.3, 47.6, 9.0, FL, 52.9, [[.6, 48.3, 8.6, 52.2]], { f: { bottom: 0 } });
    k.box('trav', .6, FL, 48.1, 8.7, WC, 48.3, { f: { s: 0 } }); k.box('charcoal', 8.55, FL, 48.3, 8.7, WC, 52.2, { f: { w: 0 } }); k.lamp(-.1, 3.2, 50.2, 1.4, { dir: [0, -1, 0], cone: 60 }); for (const x of [1.6, 4.6]) k.lamp(x, .6, 47.85, 1.3, { dir: [0, .95, .3], cone: 70 });
    k.in('out', 'roof', () => { k.box('fascia', -.75, WC, 46.95, 9.15, 3.57, 52.95, { f: { bottom: 'ceil', top: 'roofgravel' }, rot: 'b', col: 0 }); k.collide(-.75, WC, 46.95, 9.15, 3.57, 52.95); k.strip('x', -.5, 8.9, 0, WC - .02, 47.15, .5, { step: 1.4 }); k.strip('z', 47.4, 52.7, 0, WC - .02, -.55, .45, { step: 1.4 }); });
    k.b('bronze', -.5, FL, 52.55, -.42, WC, 52.63, { col: 1 });
  });
  k.in('grv', 'house', () => {
    k.box('oakfloor', .6, -.3, 48.3, 5.5, FL, 52.2, { f: { bottom: 0, side: 0 } }); k.box('stonefloor', 5.5, -.3, 48.3, 8.6, FL, 52.2, { f: { bottom: 0, side: 0 } });
    k.box('plaster', .6, FL, 48.3, 8.55, WC, 48.36, { f: { n: 0 }, col: 0 }); k.box('plaster', 8.45, FL, 48.36, 8.55, WC, 52.2, { f: { e: 0 } }); wall(k, 'z', 48.36, 52.2, 5.45, 5.57, WC, 'plaster', [[49.75, 50.6]]); leaf(k, 5.61, 49.77, Math.PI / 2, .84);
    k.glaze('z', 48.36, 52.15, .65, FL, WC, 3, { open: [1] }); k.glaze('z', 48.4, 49.62, .57, FL, WC - .02, 1); k.glaze('x', .65, 5.5, 52.15, FL, WC, 3, { open: [1] }); k.glaze('x', 3.85, 5.4, 52.07, FL, WC - .02, 1); k.glaze('x', 5.55, 8.5, 52.15, FL, WC, 2);
    k.in('grv', 'roof', () => k.box('ceilw', 5.57, WC - .05, 48.36, 8.45, WC, 52.1, { f: { top: 0, side: 0 }, col: 0 }));
    for (const [x, z] of [[1.4, 49], [1.4, 51.4], [4.7, 51.3]]) k.down(x, WC, z, 1.4); for (const [x, z] of [[6.4, 49.4], [7.9, 48.9], [7.1, 51.3]]) k.down(x, WC - .05, z, 1.4);
  });
}
function garden(k) {
  k.in('out', 'base', () => {
    // fire garden: gravel circle, curved travertine bench, open to the primary suite
    const [cx, cz, R] = FIRE; const ring = (m, r0, r1, a0, a1, y0, y1, n = 40) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r1, cz + Math.sin(a) * r1]); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r0, cz + Math.sin(a) * r0]); } k.extrude(m, p, y0, y1 - y0, { bevel: .012 }); };
    ring('gravel', .01, R, 0, Math.PI * 2, -.05, .035, 60); ring('bronze', R - .01, R + .03, 0, Math.PI * 2, -.05, .06, 60);
    const A0 = -.35, A1 = Math.PI + .35; ring('trav', 1.45, 2.02, A0, A1, .03, .42); ring('outdoor', 1.47, 1.98, A0 + .02, A1 - .02, .435, .53); ring('trav', 2.03, 2.16, A0, A1, .03, .82);
    for (let i = 0; i < 6; i++) { const a = A0 + .28 + (A1 - A0 - .56) * i / 5; k.at(cx + Math.cos(a) * 1.87, 0, cz + Math.sin(a) * 1.87, -a - Math.PI / 2, () => k.cushion(['rust', 'linen', 'sand', 'olivecl', 'linen', 'rust'][i], 0, .74, 0, .44, .38, .15, { rx: -.22 })); k.collide(cx + Math.cos(a) * 1.8 - .3, 0, cz + Math.sin(a) * 1.8 - .3, cx + Math.cos(a) * 1.8 + .3, .8, cz + Math.sin(a) * 1.8 + .3); }
    k.lathe('stonedark', cx, .03, cz, [[0, 0], [.38, 0], [.56, .34], [.58, .40], [.51, .40], [.45, .30], [0, .28]]); k.collide(cx - .5, 0, cz - .5, cx + .5, .6, cz + .5); k.fire = [[cx, .36, cz, .32, 'round'], [7.76, .66, 21, .95, 'line']]; k.lamp(cx, .75, cz, 3.2, { c: [1, .46, .16], day: .1 });
    for (let i = 0; i < 9; i++) { const a = i * .7, r = .12 + (i % 3) * .1; k.rod('coal', [cx + Math.cos(a) * r, .31, cz + Math.sin(a) * r], [cx - Math.cos(a + .6) * r * .9, .42, cz - Math.sin(a + .6) * r * .9], .032); }
    STONES.forEach(([x, z], i) => k.at(x, 0, z, [.1, -.05, .06, -.1, -.2, -.2, 0, .1, .3, .5, .7, .8][i], () => k.rb('terrace', -.52, -.08, -.31, .52, .045, .31, .03)));
    // one stone bench under the trees; everything else in the last ten metres is planting
    k.at(-3.5, 0, 59.2, .8, () => { k.rb('travdark', -.9, .3, -.24, .9, .42, .24, .02); for (const s of [-.6, .6]) k.rb('travdark', s - .1, 0, -.2, s + .1, .3, .2, .01); k.collide(-.9, 0, -.24, .9, .42, .24); });
    for (const [x, z] of [[4.8, 56], [-7, 55.4], [6.4, 60.4], [.6, 60.6], [-7.6, 61], [3, 58.6], [-4.6, 57.4]]) k.lamp(x, .25, z, 3.2, { dir: [0, 1, 0], cone: 60 });
    for (const [x, z] of [[-2.2, 49.6], [.4, 53.6], [-1.5, 55.6], [-2.4, 57.2], [-8.6, 49.2], [-.6, 1.6], [-.6, 4.2], [-.6, 6.8], [2.8, 3], [2.8, 5.6]]) { k.b('bronze', x - .035, 0, z - .035, x + .035, .5, z + .035); k.b('led', x - .036, .42, z - .036, x + .036, .46, z + .036); k.lamp(x, .44, z, .55); }
  });
}
