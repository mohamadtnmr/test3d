// PLANTING. Species are chosen per place: evergreen columns by the pool (no leaf litter), bamboo as privacy filter, one old olive at the door.
import { FL, BF } from '../levels.js';
const PI = Math.PI; let seed = 9; const R = () => (seed = (seed * 48271) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
export function plant(k) {
  k.veg = []; const v = (t, x, y, z, s = 1, o = {}) => k.veg.push({ t, x, y, z, s, ry: o.ry ?? R() * 6.28, sy: o.sy || 1, group: o.group || 'base', zone: 'out' });
  k.in('out', 'base', () => {
    const M = (f, n, x, y, z, s, ry = R() * 6.28, o = {}) => k.model(f, x, y, z, { n, s, ry, veg: 1, ...o });
    // entrance: one old olive in a drift of lavender
    M('island_tree_01', null, 6.0, .38, 10.45, 1.0, 2.2); for (let i = 0; i < 34; i++) { const x = rr(4.2, 7.8), z = rr(9.3, 11.6); if (Math.hypot(x - 6, z - 10.45) > .75) v('lavender', x, .4, z, rr(.75, 1.05)); }
    M('boulder_01', null, 8.45, -.02, 8.35, .62, 1.2); M('namaqualand_boulders_01', 'namaqualand_rocks_01_a', 7.7, 0, 8.2, 1.3, .4); for (const [x, z, s] of [[3.3, 8.6, 1], [3.2, 12.2, 1.1], [8.65, 12.2, 1.1], [8.7, 11.1, .9], [3.35, 10.4, .8]]) v('grass', x, 0, z, s); for (const [x, z, s] of [[8.7, 9.6, 1], [3.25, 11.3, .8], [7.0, 8.4, .8]]) v('agave', x, 0, z, s);
    // forecourt edges
    for (let i = 0; i < 9; i++) { v('lavender', -2.9 + rr(-.1, .1), 0, .8 + i * .86, rr(.8, 1)); v('grass', 4.2 + rr(-.1, .1), 0, 1.0 + i * .74, rr(.55, .8)); } for (const [x, z] of [[-2.0, 1.2], [-1.6, 3.4], [-2.1, 5.7], [-1.5, 7.6], [3.4, 1.6], [3.5, 4.4]]) v('agave', x, 0, z, rr(.8, 1.15));
    M('tree_small_lo', null, -1.75, 0, 2.3, .95, .3);
    // west light-well: bamboo filter in front of the glazed gallery
    for (let i = 0; i < 27; i++) v('bamboo', -8.86 + rr(-.08, .08), .28, 13.8 + i * 1.25, rr(.85, 1.05), { ry: rr(-.4, .4) + (R() < .5 ? PI : 0) }); for (let i = 0; i < 22; i++) M('fern_02', 'fern_02_' + 'abcd'[i % 4], -8.62 + rr(-.1, .1), .3, 14 + i * 1.5, rr(.7, 1));
    // east strip beside the living room
    for (let i = 0; i < 5; i++) M('searsia_lucida', 'searsia_lucida_' + 'abcd'[i % 4] + '_LOD0', 8.68, .28, 15 + i * 2.35, .72); for (let i = 0; i < 9; i++) M(i % 2 ? 'fern_02' : 'anthurium_botany_01', i % 2 ? 'fern_02_b' : 'anthurium_botany_01_a', 8.6, .3, 15 + i * 1.15, .9);
    // pool side: Italian cypress columns over agave, lavender and fountain grass
    for (let i = 0; i < 7; i++) v('cypress', 8.55, .3, 30 + i * 2.75, rr(.92, 1.06), { sy: rr(.92, 1.08) }); for (let i = 0; i < 6; i++) { const z = 31.4 + i * 2.75; v('agave', 8.15, .33, z, rr(1, 1.3)); v('grass', 8.8, .33, z + .55, rr(.8, 1)); v('grass', 8.75, .33, z - .5, rr(.8, 1)); v('lavender', 7.85, .33, z + .7, .85); v('lavender', 7.9, .33, z - .7, .9); v('lavender', 7.85, .33, z + 1.25, .8); }
    // planters screening the bathrooms
    for (const [a, b] of [[32.2, 34.5], [39.1, 41.4]]) for (let z = a; z < b; z += .34) v('grass', -.9 + rr(-.14, .14), .36, z, rr(.7, .95));
    // fire garden: bougainvillea over the west wall
    for (let i = 0; i < 6; i++) v('bougain', -9.22, 2.72, 48.6 + i * 1.02, rr(.95, 1.15), { ry: 0 }); for (let i = 0; i < 3; i++) v('bougain', -9.22, 2.72, 1.2 + i * 1.1, .9, { ry: 0 });
    for (let i = 0; i < 8; i++) { M('leipoldtia_schultzei', 'leipoldtia_schultzei_' + (i % 2 ? 'Large' : 'Medium') + '_LOD0', -8.6 + rr(-.1, .2) - (i % 2 ? 0 : .7), 0, 49 + i * .62, 1); v('grass', -8.8, 0, 48.9 + i * .66, rr(.6, .85)); }
    // the grove: 10 m of mixed canopy
    M('jacaranda_lo', null, 5.9, -.03, 57.6, .37, 1.1); M('jacaranda_lo', null, -7.0, -.03, 56.6, .30, 3.6);
    for (const [x, z, s, r] of [[2.4, 60.9, 1.45, 0], [-1.2, 61.3, 1.3, 2], [-5.9, 61.4, 1.5, 4], [7.7, 61.6, 1.35, 5], [-.6, 54.6, 1.15, 1.2]]) M('tree_small_lo', null, x, 0, z, s, r); for (const [x, z, s, r] of [[3.4, 55.4, 1.05, .6], [8.1, 54.4, 1.0, 2.7]]) M('island_tree_lo', null, x, -.03, z, s, r);
    for (let i = 0; i < 13; i++) M(i % 3 ? 'othonna_cerarioides' : 'searsia_lucida', i % 3 ? 'othonna_cerarioides_' + 'abc'[i % 3] : 'searsia_lucida_c_LOD0', -8.9 + i * 1.49, 0, 62.5 + rr(-.15, .15), rr(1, 1.25)); for (let i = 0; i < 6; i++) M('othonna_cerarioides', 'othonna_cerarioides_' + 'abc'[i % 3], 8.8, 0, 53.8 + i * 1.4, 1); for (let i = 0; i < 5; i++) M('didelta_spinosa', 'didelta_spinosa_medium_LOD0', -8.75, .05, 54.2 + i * 1.5, .85);
    const fl = [['flower_gazania', 'flower_gazania_h_LOD0', .30], ['flower_gazania', 'flower_gazania_f_LOD0', .28], ['flower_heliophila', 'flower_heliophila_medium', 1.1], ['periwinkle_plant', 'periwinkle_plant_02_LOD0', 1], ['periwinkle_plant', 'periwinkle_plant_01_LOD0', 1.1]]; for (let i = 0; i < 90; i++) { const x = rr(-8.6, 8.8), z = rr(53.4, 62); if ((x > -5.9 && x < -2.3 && z > 56.9 && z < 60.2) || (Math.abs(x - 1.1) < .8 && z < 57.5)) continue; const f = fl[i % 5]; M(f[0], f[1], x, 0, z, f[2] * rr(.9, 1.4)); }
    M('boulder_01', null, 2.6, -.05, 56.7, .55, 2); M('rock_moss_set_01', 'rock_moss_set_01_rock03', -2.0, .08, 60.9, .42, 1); M('rock_moss_set_01', 'rock_moss_set_01_rock05', 6.9, .06, 59.6, .4, 3);
    for (let x = -9.1; x < 9.1; x += .148) for (let z = 48.6; z < 62.9; z += .148) { const X = x + rr(-.07, .07), Z = z + rr(-.07, .07); if (Z < 52.35 && X > 1.75) continue; if (Math.hypot(X + 4.6, Z - 51.1) < 2.85) continue; if (X > -5.7 && X < -2.5 && Z > 57.1 && Z < 60.1) continue; if (SS.some(s => Math.abs(X - s[0]) < .62 && Math.abs(Z - s[1]) < .4)) continue; v('lawn', X, 0, Z, rr(.8, 1.3)); }
    // pots
    for (const [x, z, s] of [[-.1, 10.4, 1], [2.55, 10.4, 1]]) { k.at(x, FL, z, 0, () => k.lathe('concrete', 0, 0, 0, [[0, 0], [.2, 0], [.27, .5], [.25, .5], [.23, .44], [0, .44]])); M('othonna_cerarioides', 'othonna_cerarioides_d', x, FL + .42, z, 1.1); k.collide(x - .25, FL, z - .25, x + .25, 1.6, z + .25); }
    for (const [x, z] of [[2.25, 30.1], [6.55, 46.9]]) { k.at(x, FL, z, 0, () => k.lathe('travdark', 0, 0, 0, [[0, 0], [.22, 0], [.33, .28], [.30, .55], [.27, .55], [.27, .48], [0, .48]])); v('agave', x, FL + .47, z, 1.1); k.collide(x - .3, FL, z - .3, x + .3, 1.3, z + .3); }
  });
  k.in('out', 'roof', () => { for (const [x, z, n] of [[-1.5, 19.3, 'c'], [-1.5, 24.1, 'b'], [6.3, 24.1, 'c'], [6.3, 19.3, 'b']]) k.model('searsia_lucida', x, BF + .42, z, { n: `searsia_lucida_${n}_LOD0`, s: .8, ry: x + z, veg: 1 }); for (let i = 0; i < 80; i++) v('grass', rr(4.1, 9.3), 3.2, rr(-.1, 7.7), rr(.35, .6), { group: 'roof' }); });
}
const SS = [[1.0, 49.2], [.7, 50.1], [.55, 51], [.7, 51.9], [1.1, 52.8], [1.5, 53.7], [1.6, 54.6], [1.3, 55.5], [.7, 56.3], [-.1, 57], [-1, 57.5], [-1.9, 58]];
