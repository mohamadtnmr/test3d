// ARCHITECTURE. Plot 19 x 63 m: x -9.5..9.5 (west..east), z 0 (street, north) .. 63 (grove, south).
import { FL, CE, WC, BF } from '../levels.js'; import { street, stairs, belvedere, lodge } from '../common.js';
export const ROOMS = [ // name, x0,z0,x1,z1 (for labels and area schedule)
  ['Carport', -9.25, .5, -3.4, 7.6], ["Caretaker's lodge", 4.6, .3, 9.25, 7.3], ['Olive court', 2.9, 7.6, 9.25, 13], ['Foyer', -1.9, 13.3, 2.2, 16.6], ['Guest WC', -4, 13.3, -2, 14.95], ['Laundry', -8.1, 13.3, -4.1, 14.95],
  ['Kitchen', -6.6, 16.45, -1.3, 25], ['Living', 2.2, 14.9, 8.1, 25], ['Dining', -1.3, 18.5, 1.6, 25], ['Master suite 3', -6.6, 25.2, -1.5, 31.9], ['Master suite 2', -6.6, 32.1, -1.5, 38.8], ['Primary suite', -6.6, 39, -1.5, 45.8], ['Pool', 3, 29.6, 7, 44.6], ['Jacuzzi', 3, 44.6, 5.8, 47.4], ['Sauna & spa', 2.2, 48.2, 8.5, 51.4], ['Fire garden', -8, 48.6, 1, 53], ['Grove (10 m)', -9.25, 53, 9.25, 63],
];
export const BEDS = [[27.65, 31.9, 25.2, 27.5], [34.55, 38.8, 32.1, 34.4], [41.45, 45.8, 39.0, 41.3]]; // bedroom z0,z1, bath z0,z1

export function buildVilla(k) {
  site(k); street(k); entry(k); living(k); wing(k); belvedere(k); pool(k); spa(k); garden(k); lodge(k);
}

function site(k) {
  k.in('out', 'base', () => {
    const G = (m, x0, z0, x1, z1, y = 0, o = {}) => k.box(m, x0, y - .3, z0, x1, y, z1, { f: { bottom: 0 }, d: .7, ...o });
    G('asphalt', -40, -9, 40, -2, -.08, { d: .12 }); G('paver', -40, -2, 40, 0, 0, { d: .2 });
    G('paver', -9.25, .3, -3.2, 8.4); G('gravel', -3.2, .3, 4.6, 8.4); G('gravel', -.5, 8.4, 2.9, 13); G('gravel', 2.9, 7.3, 9.25, 13);
    G('soil', -9.25, 13, -8.35, 47.7, .3); G('soil', 8.35, 13, 9.25, 25.1, .3); G('soil', 7.5, 28.7, 9.25, 47.4, .33);
    G('grass', -9.25, 48.5, 1.8, 53.2); G('grass', 1.8, 52.3, 9.25, 53.2); G('grass', -9.25, 53.2, 9.25, 63);
    G('gravel', 8.9, 47.4, 9.25, 52.3, .1); G('gravel', 1.8, 48.5, 2.0, 52.3);
    // boundary walls: warm plaster, travertine where they face the pool
    const cap = { f: { top: 'bronze', bottom: 0 } };
    k.box('plaster', -9.5, -.3, 0, -9.25, 2.75, 63.25, { ...cap, d: .8 });
    k.box('plaster', 9.25, -.3, 0, 9.5, 2.75, 27.6, { ...cap, d: .8 }); k.box('trav', 9.2, -.3, 27.6, 9.5, 3.05, 47.4, { f: { top: 'trav', bottom: 0 } }); k.box('plaster', 9.25, -.3, 47.4, 9.5, 2.75, 63.25, { ...cap, d: .8 });
    k.box('plaster', -9.25, -.3, 63, 9.25, 2.75, 63.25, { ...cap, d: .8 });
  });
}
function entry(k) {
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
function living(k) {
  const Z0 = 13, Z1 = 25.1;
  k.in('out', 'house', () => { // north elevation: water + smoked slats | door | travertine
    k.box('charcoal', -8.35, 0, Z0, -.5, CE, Z0 + .12, { f: { s: 0, bottom: 0 } }); k.slatsX('slat', -8.35, -.55, 12.88, 12.96, .46, CE, .055, .12);
    k.box('trav', 2.1, 0, Z0, 8.35, CE, Z0 + .12, { f: { s: 0, bottom: 0 } }); k.box('trav', 8.23, 0, Z0, 8.35, CE, 14.9, { f: { w: 0, n: 0, bottom: 0 } }); k.box('charcoal', -8.35, 0, Z0 + .12, -8.23, CE, 17, { f: { e: 0, bottom: 0 } });
    k.box('trav', 8.23, 0, 18.6, 8.35, CE, 23.4, { f: { w: 0, bottom: 0 } });
  });
  k.in('liv', 'house', () => {
    k.box('plaster', -8.23, FL, 13.12, -.5, CE, 13.3, { f: { n: 0 } }); k.box('trav', 2.1, FL, 13.12, 8.23, CE, 13.3, { f: { n: 0 } }); k.box('plaster', 8.1, FL, 13.3, 8.23, CE, 14.9, { f: { e: 0 } }); k.box('plaster', -8.23, FL, 13.3, -8.1, CE, 17, { f: { w: 0 } });
    // plinth + sunken lounge
    k.slab('floor', -8.35, -.3, 13, 8.35, FL, 25.2, [[2.8, 18.2, 7.6, 23.4]], { f: { bottom: 0, side: 'trav' } }); k.box('floor', 2.8, -.3, 18.2, 7.6, 0, 23.4, { f: { bottom: 0, side: 0 } });
    k.box('floor', 2.8, 0, 20.1, 3.1, .3, 21.5); k.box('floor', 3.1, 0, 20.1, 3.4, .15, 21.5);
    // entrance: 3 m pivot door between glass slots
    k.glaze('x', -.5, .3, 13.15, FL, CE, 1); k.glaze('x', 1.75, 2.1, 13.15, FL, CE, 1); k.b('bronze', .3, 3.5, 13.05, 1.75, CE, 13.25);
    k.at(.62, 0, 13.15, -.95, () => { k.b('walnut', -.30, FL + .02, -.04, 1.13, 3.49, .04, { rot: 1 }); k.b('brass', .98, 1.0, -.09, 1.01, 2.6, -.06); k.b('brass', .98, 1.0, .06, 1.01, 2.6, .09); k.b('bronze', -.31, FL + .01, -.045, -.30, 3.49, .045); });
    // service band
    k.box('plaster', -8.1, FL, 14.95, -6.0, CE, 15.1); k.box('plaster', -5.2, FL, 14.95, -3.6, CE, 15.1); k.box('plaster', -2.8, FL, 14.95, -1.9, CE, 15.1); k.box('plaster', -6, 2.75, 14.95, -5.2, CE, 15.1); k.box('plaster', -3.6, 2.75, 14.95, -2.8, CE, 15.1);
    k.box('plaster', -4.1, FL, 13.3, -4.0, CE, 14.95); k.box('plaster', -2.0, FL, 13.3, -1.9, CE, 14.95);
    k.at(-6, 0, 15.02, 1.2, () => { k.b('walnut', 0, FL, -.02, .8, 2.74, .02, { rot: 1 }); k.b('brass', .68, 1.42, -.05, .71, 1.6, .05); }); k.at(-3.6, 0, 15.0, 1.15, () => k.b('walnut', 0, FL, -.02, .8, 2.74, .02, { rot: 1 })); 
    k.box('slat', -6.75, FL, 16.3, -1.9, CE, 16.45, { rot: 1 }); k.box('slat', -1.95, FL, 16.45, -1.9, CE, 17.05, { rot: 1 }); k.box('plaster', -6.75, FL, 16.45, -6.6, CE, 25.2);
    // honey-onyx slab, book-matched and back-lit: the first thing you see
    k.box('onyx', -1.66, FL + .02, 16.62, .14, 3.12, 16.82, { uo: [1.66, .49], f: { n: 'onyx', s: 'onyx', e: 'brass', w: 'brass', top: 'brass' } }); k.lamp(-.76, 1.8, 16.3, 2.4, { c: [1, .66, .34], dir: [0, 0, -1], cone: 89 }); k.lamp(-.76, 1.8, 17.15, 2.4, { c: [1, .66, .34], dir: [0, 0, 1], cone: 89 });
    // east side: fireplace wall, glass slots to the green strip
    k.box('trav', 8.0, FL, 18.6, 8.23, CE, 23.4, { f: { e: 0 } }); k.glaze('z', 14.9, 18.6, 8.15, FL, CE, 3); k.glaze('z', 23.4, 25.1, 8.15, FL, CE, 1);
    k.box('stonedark', 7.62, .0, 18.9, 8.0, .62, 23.1); k.box('stonedark', 7.62, .62, 19.7, 8.0, 1.22, 19.9); k.box('stonedark', 7.62, .62, 22.1, 8.0, 1.22, 22.3); k.box('stonedark', 7.55, 1.22, 18.9, 8.0, 1.36, 23.1); k.box('black', 7.9, .62, 19.9, 8.0, 1.22, 22.1); k.box('walnut', 7.66, .66, 18.92, 7.98, 1.2, 19.68); k.box('walnut', 7.66, .66, 22.32, 7.98, 1.2, 23.08);
    k.lamp(7.7, .95, 21, 1.4, { c: [1, .45, .16], day: .25 });
    // south glass wall: the middle leaves slide away
    k.glaze('x', -1.3, 8.1, 25.1, FL, CE, 4, { open: [1, 2] }); for (const x of [-1.1, 5.95]) k.glaze('x', x, x + 2.2, 25.0, FL, CE - .02, 1);
    k.box('plaster', -6.6, FL, 25.0, -1.3, CE, 25.2); // kitchen end wall
    k.glaze('z', 17, 25.1, -8.18, FL, CE, 5);
    for (const [x, z] of [[-1.0, 28.1], [3.1, 28.1], [8.2, 28.1]]) { k.b('bronze', x - .09, FL, z - .012, x + .09, CE, z + .012, { zone: 'out' }); k.b('bronze', x - .012, FL, z - .09, x + .012, CE, z + .09, { zone: 'out' }); k.collide(x - .09, FL, z - .09, x + .09, CE, z + .09); }
    stairs(k);
    // ceiling light
    for (const x of [2.4, 4.4, 6.4]) for (const z of [17.2, 24.2]) k.down(x, CE, z, 2.2); for (const z of [14.2, 15.8]) for (const x of [-.8, 1.0]) k.down(x, CE, z, 2.0); for (const z of [17.6, 20.5, 23.6]) k.down(-6, CE, z, 1.8); k.down(-1.7, CE, 18, 1.6); k.down(-1.7, CE, 23.6, 1.6); for (const x of [-7.4, -4.8, -2.6]) k.down(x, CE, 15.7, 1.4); k.down(-3, CE, 14.1, 1.6); k.down(-6.4, CE, 14.1, 1.8);
    k.strip('z', 18.9, 23.1, 0, CE - .05, 7.9, .8, { off: [-.12, -.05, 0] });
  });
  k.in('liv', 'roof', () => { // floating roof: one thin plane from canopy to veranda
    k.slab('fascia', -8.6, CE, 11.4, 8.75, 4.05, 28.6, [[1.9, 13.3, 6.6, 14.7], [-5.1, 19, -2.9, 22]], { f: { bottom: 'ceil', top: 'roofgravel' }, rot: 'b', col: 0 });
    k.collide(-8.6, CE, 11.4, 8.75, 4.05, 13.3); k.collide(-8.6, CE, 14.7, 8.75, 4.05, 28.6); k.collide(-8.6, CE, 13.3, 1.9, 4.05, 14.7); k.collide(6.6, CE, 13.3, 8.75, 4.05, 14.7);
    k.box('ceilw', -5.2, 4.05, 18.9, -2.8, 4.35, 19, { col: 0 }); k.box('ceilw', -5.2, 4.05, 22, -2.8, 4.35, 22.1, { col: 0 }); k.box('ceilw', -5.2, 4.05, 19, -5.1, 4.35, 22, { col: 0 }); k.box('ceilw', -2.9, 4.05, 19, -2.8, 4.35, 22, { col: 0 }); k.plane('glass', -4, 4.36, 20.5, 2.4, 3.2, 'y');
    k.strip('x', -8.3, 8.4, 0, CE - .02, 11.7, .5, { step: 1.4, zone: 'out' }); k.strip('x', -8.3, 8.4, 0, CE - .02, 28.3, .6, { step: 1.3, zone: 'out' }); for (const x of [.6, 5.6]) k.down(x, CE, 26.6, 2.2); for (const x of [-.0, 2.0]) k.down(x, CE, 12.2, 2.2);
  });
}
function wing(k) {
  k.in('out', 'house', () => { // skins
    k.box('fascia', -8.35, 0, 45.88, -1.3, .45, 46, { f: { top: 0, bottom: 0 } }); k.box('trav', -6.6, FL, 45.9, -4.0, WC, 46, { f: { n: 0 } });
    for (const [, , b0, b1] of BEDS) { k.slatsZ('slat', b0 - .1, b1 + .25, -1.32, -1.26, FL, WC, .045, .1, { collide: 1 }); }
    k.b('walnut', -1.42, FL, 24.95, -1.28, CE, 25.2, { rot: 1 });
  });
  k.in('wing', 'house', () => {
    k.box('floor', -8.35, -.3, 25.2, -6.68, FL, 46, { f: { bottom: 0, side: 'fascia' } });
    k.glaze('z', 25.1, 45.9, -8.18, FL, WC, 13); k.glaze('x', -8.2, -6.6, 45.9, FL, WC, 1); k.b('plaster', -8.23, WC, 25.2, -8.13, CE, 28.6);
    BEDS.forEach(([a, b, b0, b1], i) => {
      k.box('oakfloor', -6.68, -.3, a - .07, -1.3, FL, b + .1, { f: { bottom: 0, side: 'fascia' }, rot: 't' }); k.box('oakfloor', -6.68, -.3, b0 - .1, -5.05, FL, a - .07, { f: { bottom: 0, side: 0 }, rot: 't' }); k.box(i === 1 ? 'stonefloor' : 'floor', -5.05, -.3, b0 - .1, -1.3, FL, a - .07, { f: { bottom: 0, side: 'fascia' } });
      const wall = ['plaster', 'plaster', 'plaster'][i], d0 = a + .1, d1 = a + 1.05; // gallery wall with door
      k.box(wall, -6.75, FL, b0 - .2, -6.6, WC, d0); k.box(wall, -6.75, FL, d1, -6.6, WC, b + .2); k.box(wall, -6.75, 2.85, d0, -6.6, WC, d1);
      k.at(-6.66, 0, d0, .22 + i * .1, () => { k.b('walnut', 0, FL + .01, -.02, .94, 2.84, .025, { rot: 1 }); k.b('brass', .84, 1.42, -.05, .87, 1.6, .055); });
      k.box(wall, -5.1, FL, b1, -1.5, WC, a); // bed / bath wall
      if (i < 2) k.box(wall, -6.6, FL, b, -1.5, WC, b + .2);
      k.box(wall, -5.1, FL, b0, -5.0, WC, b1 - .85); k.box(wall, -5.1, 2.85, b1 - .85, -5.0, WC, b1); k.at(-5.05, 0, b1 - .84, -.75, () => k.b('walnut', 0, FL + .01, -.02, .8, 2.84, .02, { rot: 1 }));
      if (i === 2) { k.box(wall, -6.6, FL, b, -4.0, WC, b + .1, { f: { s: 0 } }); k.glaze('x', -4.0, -1.4, b + .06, FL, WC, 2, { mat: 'bronze' }); }
      k.glaze('z', a - .1, b + (i === 2 ? .1 : 0), -1.4, FL, WC, 3, { open: [1] }); k.glaze('z', b0, b1, -1.45, FL, WC, 1); k.box(wall, -1.5, FL, b1, -1.3, WC, a - .08); if (i < 2) k.box(wall, -1.5, FL, b, -1.3, WC, b + .2);
      k.glaze('z', a + 2.7, b + (i === 2 ? .08 : 0), -1.48, FL, WC - .02, 1);
      // ceilings & light
      k.in('wing', 'roof', () => { k.box('ceilw', -6.6, WC - .06, a, -1.5, WC, b, { f: { top: 0, side: 0 }, col: 0 }); k.box('ceilw', -6.6, WC - .06, b0, -5.1, WC, b1, { f: { top: 0, side: 0 }, col: 0 }); const h0 = b0 + .25, h1 = b0 + .95; k.slab('ceilw', -5.0, WC - .06, b0, -1.5, WC, b1, [[-4.85, h0, -3.1, h1]], { f: { top: 0 }, col: 0 }); });
      for (const x of [-5.6, -2.4]) for (const z of [a + .45, b - .45]) k.down(x, WC - .06, z, 1.3); k.down(-5.8, WC - .06, (b0 + b1) / 2, 1.3); k.down(-3.4, WC - .06, b1 - .5, 1.4); k.down(-2.2, WC - .06, (b0 + b1) / 2, 1.2);
      k.down(-7.4, WC, a + 2.2, 1.3); k.down(-7.4, WC, b0 + .6, 1.3);
    });
    k.strip('z', 25.3, 45.7, 0, FL + .06, -6.74, .16, { off: [-.1, .05, 0], step: 1.4 });
    k.in('wing', 'roof', () => {
      k.slab('fascia', -8.6, WC, 25.2, -.25, 3.62, 47.3, BEDS.map(([, , b0]) => [-4.85, b0 + .25, -3.1, b0 + .95]), { f: { bottom: 'ceil', top: 'roofgravel' }, rot: 'b', col: 0 }); k.collide(-8.6, WC, 25.2, -.25, 3.62, 47.3);
      for (const [, , b0] of BEDS) { k.b('bronze', -4.95, 3.62, b0 + .15, -3.0, 3.74, b0 + .25); k.b('bronze', -4.95, 3.62, b0 + .95, -3.0, 3.74, b0 + 1.05); k.plane('glass', -3.97, 3.72, b0 + .6, 1.8, .74, 'y'); }
      k.strip('z', 26, 47, 0, WC - .02, -.45, .5, { step: 1.5, zone: 'out' }); k.strip('x', -8.2, -.6, 0, WC - .02, 47.05, .5, { step: 1.5, zone: 'out' });
    });
  });
}
function pool(k) {
  k.in('out', 'base', () => {
    const cop = { f: { bottom: 0, side: 'mosaic' } };
    // veranda + copings
    k.box('terrace', -1.3, -.3, 25.2, 9.25, FL, 28.7, { f: { bottom: 0 } }); k.box('terrace', -1.3, -.3, 28.7, 7.5, FL, 29.2, { f: { bottom: 0, s: 0 } });
    k.box('terrace', 2.6, -1.3, 29.2, 7.5, FL, 29.6, cop); k.box('terrace', 2.6, -1.3, 29.6, 3.0, FL, 47.4, cop); k.box('terrace', 7.0, -1.3, 29.6, 7.5, FL, 47.4, cop);
    // basin
    k.box('mosaic', 3.0, -1.3, 29.6, 7.0, -1.1, 44.6, { f: { side: 0, bottom: 0 } }); k.box('mosaic', 3.0, -1.1, 29.6, 7.0, .08, 31.5, { f: { bottom: 0, n: 0, e: 0, w: 0 } }); k.box('mosaic', 3.0, -1.1, 31.5, 7.0, -.3, 31.95, { f: { bottom: 0, n: 0, e: 0, w: 0 } }); k.box('mosaic', 3.0, -1.1, 31.95, 7.0, -.7, 32.4, { f: { bottom: 0, n: 0, e: 0, w: 0 } });
    k.water.push([3, 29.6, 7, 44.6]);
    for (const z of [33.5, 36.5, 39.5, 42.5]) for (const s of [0, 1]) { const x = s ? 6.99 : 3.01; k.at(x, -.35, z, s ? -Math.PI / 2 : Math.PI / 2, () => k.cylZ('ledpool', .09)); k.lamp(s ? 6.8 : 3.2, -.35, z, 2.2, { c: [.5, .92, 1], dir: [s ? -1 : 1, -.1, 0], cone: 88 }); }
    // jacuzzi: a raised stone cube that spills into the pool
    const J = { f: { bottom: 0 } }; const jw = [[3.0, 44.6, 5.8, 44.85, .855], [3.0, 47.1, 5.8, 47.4, .92], [3.0, 44.85, 3.28, 47.1, .92], [5.52, 44.85, 5.8, 47.1, .92]]; for (const [a, b, c, d, y] of jw) k.box('stonedark', a, -1.3, b, c, y, d, J);
    k.box('mosaic', 3.28, -1.3, 44.85, 5.52, .1, 47.1, { f: { bottom: 0, side: 0 } }); for (const [a, b, c, d] of [[3.28, 46.65, 5.52, 47.1], [3.28, 44.85, 3.72, 46.65], [5.08, 44.85, 5.52, 46.65]]) k.box('mosaic', a, .1, b, c, .5, d, { f: { bottom: 0 } });
    k.jac = [3.28, 44.6, 5.52, 47.1, .87]; k.lamp(4.4, .35, 45, 1.6, { c: [.5, .92, 1] }); k.lamp(4.4, .35, 46.6, 1.6, { c: [.5, .92, 1] });
    k.box('terrace', 5.8, -.3, 44.6, 7.0, FL, 47.4, { f: { bottom: 0, n: 'mosaic' } }); k.box('stonedark', 5.8, FL, 45.3, 6.25, .68, 46.7, { f: { bottom: 0 } });
    k.strip('x', 3.05, 5.75, 0, .84, 44.58, .3, { mat: 'ledpool', c: [.6, .92, 1], dir: [0, -.6, -1], cone: 85 });
    // sun deck, planters in front of the bathrooms
    k.slab('deck', -1.3, -.3, 29.2, 2.6, FL, 47.6, [[-1.3, 32.0, -.5, 34.6], [-1.3, 38.9, -.5, 41.5]], { f: { bottom: 0 } }); for (const [a, b] of [[32, 34.6], [38.9, 41.5]]) { k.box('soil', -1.3, 0, a, -.5, .38, b, { f: { bottom: 0, side: 0 } }); k.b('bronze', -.52, .3, a, -.5, FL + .02, b); k.lamp(-.8, .55, (a + b) / 2, .7, { dir: [-.4, .9, 0], cone: 80 }); }
    k.box('terrace', -8.35, -.3, 46, -1.3, FL, 47.6, { f: { bottom: 0 } }); k.box('terrace', -8.35, -.3, 47.6, 2.0, .3, 48.05, { f: { bottom: 0 } }); k.box('terrace', -8.35, -.3, 48.05, 2.0, .15, 48.5, { f: { bottom: 0 } }); k.strip('x', -8.2, 1.9, 0, .27, 47.62, .22, { step: 1.5, off: [0, .02, .06] });
    k.b('bronze', 7.5, .3, 28.7, 7.52, FL + .01, 47.4); for (let z = 29.6; z < 47; z += 2.2) k.lamp(8.1, .5, z, 1.7, { dir: [.55, .85, 0], cone: 75 });
  });
}
function spa(k) {
  k.in('out', 'house', () => {
    k.box('terrace', 2.0, -.3, 47.4, 8.9, FL, 52.3, { f: { bottom: 0 } });
    k.box('trav', 2.05, FL, 48.2, 2.25, 3.1, 51.6); k.box('trav', 2.25, FL, 51.4, 5.2, 3.1, 51.6); // shower court
    k.box('charcoal', 5.2, FL, 51.35, 8.65, 3.1, 51.5, { f: { n: 0 } }); k.box('charcoal', 8.5, FL, 48.25, 8.65, 3.1, 51.35, { f: { w: 0 } }); k.box('slat', 5.1, FL, 48.25, 5.2, 3.1, 51.6, { rot: 1 });
    k.in('out', 'roof', () => { k.box('fascia', 1.4, 3.1, 46.9, 9.15, 3.32, 52.6, { f: { bottom: 'ceil', top: 'roofgravel' }, rot: 'b', col: 0 }); k.strip('x', 1.7, 8.9, 0, 3.08, 47.15, .5, { step: 1.4 }); });
  });
  k.in('spa', 'house', () => {
    k.box('cedar', 5.2, FL, 51.2, 8.5, 3.1, 51.35, { f: { s: 0 } }); k.box('cedar', 8.4, FL, 48.3, 8.5, 3.1, 51.2, { f: { e: 0 } }); k.box('cedar', 5.2, FL, 48.3, 5.28, 3.1, 51.2, { f: { w: 0 } }); k.box('cedar', 5.28, 2.92, 48.3, 8.4, 3.1, 51.2, { f: { top: 0, side: 0 }, col: 0 }); k.box('cedar', 5.28, FL, 48.3, 8.4, .5, 51.2, { f: { side: 0 } });
    k.glaze('x', 5.2, 8.5, 48.28, FL, 3.1, 4, { fw: .04 }); k.b('walnut', 6.95, 1.2, 48.18, 6.99, 1.9, 48.22);
    for (const [y, z] of [[.95, 50.0], [1.4, 50.62]]) { for (let i = 0; i < 5; i++) k.b('cedar', 5.3, y - .04, z + i * .115, 8.38, y, z + .1 + i * .115, { zone: 'spa' }); k.b('cedar', 5.3, y - .3, z + .02, 8.38, y - .05, z + .05); } k.collide(5.3, FL, 50, 8.38, .95, 51.2); k.b('cedar', 5.3, 1.75, 51.14, 8.38, 1.85, 51.19); k.b('cedar', 5.3, 2.05, 51.14, 8.38, 2.15, 51.19);
    k.strip('x', 5.4, 8.3, 0, .99, 50.55, .7, { off: [0, -.1, -.1] }); k.strip('x', 5.4, 8.3, 0, 1.3, 51.12, .7, { off: [0, .1, -.12] }); k.strip('x', 5.4, 8.3, 0, 2.85, 51.12, .9, { off: [0, -.1, -.12] });
  });
  k.in('out', 'house', () => { k.lamp(3.6, 3.0, 50, 2.6, { dir: [0, -1, 0], cone: 60 }); k.cyl('led', 3.6, 3.085, 3.1, 50, .05, .05, { seg: 12 }); k.lamp(3.6, .6, 51.1, 1, { dir: [0, .9, .4], cone: 80 }); });
}
function garden(k) {
  k.in('out', 'base', () => {
    // fire garden: gravel circle, curved travertine bench
    const cx = -4.6, cz = 51.1; const ring = (m, r0, r1, a0, a1, y0, y1, n = 40) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r1, cz + Math.sin(a) * r1]); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r0, cz + Math.sin(a) * r0]); } k.extrude(m, p, y0, y1 - y0, { bevel: .012 }); };
    ring('gravel', .01, 2.75, 0, Math.PI * 2, -.05, .035, 60); ring('bronze', 2.74, 2.78, 0, Math.PI * 2, -.05, .06, 60);
    const A0 = -.35, A1 = Math.PI + .35; ring('trav', 1.75, 2.35, A0, A1, .03, .42); ring('outdoor', 1.77, 2.31, A0 + .02, A1 - .02, .435, .53); ring('trav', 2.36, 2.5, A0, A1, .03, .82);
    for (let i = 0; i < 7; i++) { const a = A0 + .25 + (A1 - A0 - .5) * i / 6; k.at(cx + Math.cos(a) * 2.2, 0, cz + Math.sin(a) * 2.2, -a - Math.PI / 2, () => k.cushion(['rust', 'linen', 'sand', 'olivecl', 'linen', 'rust', 'sand'][i], 0, .74, 0, .46, .40, .15, { rx: -.22 })); k.collide(cx + Math.cos(a) * 2.1 - .3, 0, cz + Math.sin(a) * 2.1 - .3, cx + Math.cos(a) * 2.1 + .3, .8, cz + Math.sin(a) * 2.1 + .3); }
    k.lathe('stonedark', cx, .03, cz, [[0, 0], [.42, 0], [.62, .34], [.64, .40], [.56, .40], [.50, .30], [0, .28]]); k.fire = [[cx, .36, cz, .34, 'round'], [7.76, .66, 21, .95, 'line']]; k.lamp(cx, .75, cz, 3.2, { c: [1, .46, .16], day: .1 });
    for (let i = 0; i < 9; i++) { const a = i * .7, r = .12 + (i % 3) * .11; k.rod('coal', [cx + Math.cos(a) * r, .31, cz + Math.sin(a) * r], [cx - Math.cos(a + .6) * r * .9, .42, cz - Math.sin(a + .6) * r * .9], .032); }
    // stepping stones into the grove
    const st = [[1.0, 49.2], [.7, 50.1], [.55, 51], [.7, 51.9], [1.1, 52.8], [1.5, 53.7], [1.6, 54.6], [1.3, 55.5], [.7, 56.3], [-.1, 57], [-1, 57.5], [-1.9, 58]]; st.forEach(([x, z], i) => k.at(x, 0, z, [.1, -.05, .06, -.1, -.3, -.2, 0, .3, .5, .8, 1.0, 1.1][i], () => k.rb('terrace', -.52, -.08, -.31, .52, .045, .31, .03)));
    // grove seat: a square timber platform under the trees
    k.box('deck', -5.6, -.1, 57.2, -2.6, .3, 60.0, { f: { bottom: 0 } }); k.strip('x', -5.5, -2.7, 0, .05, 57.17, .3, { off: [0, 0, -.05] });
    for (const [x, z] of [[4.8, 56], [-7, 55.4], [6.4, 60.4], [.6, 60.6], [-7.6, 61], [3, 58.6]]) k.lamp(x, .25, z, 3.2, { dir: [0, 1, 0], cone: 60 });
    for (const [x, z] of [[2.4, 53.9], [.0, 56.0], [-1.6, 56.6], [2.2, 50.6], [-8.4, 49.4], [-.6, 1.6], [-.6, 4.2], [-.6, 6.8], [2.8, 3], [2.8, 5.6]]) { k.b('bronze', x - .035, 0, z - .035, x + .035, .5, z + .035); k.b('led', x - .036, .42, z - .036, x + .036, .46, z + .036); k.lamp(x, .44, z, .55); }
  });
}
