// Surface library. `m` = metres covered by one texture repeat; `alb` lets the baker know mean albedo when there is no texture.
// pass = share of baked light that passes through (glass, leaves, sheer curtains).
export const MATS = {
  // stone
  trav: { t: 'trav', m: 2.4, rough: 1.0, n: .5 }, travdark: { t: 'trav', m: 2.4, c: [.82, .78, .72], rough: 1, n: .5 },
  floor: { t: 'travfloor', m: 2.4, rough: .62, n: .18 }, terrace: { t: 'travfloor', m: 2.4, rough: 1.25, n: .5, c: [.97, .95, .92] },
  stonedark: { t: 'stonedark', m: 2.4, rough: .85, n: .4 }, stonefloor: { t: 'stonedark', m: 2.4, rough: .7, n: .3, c: [1.5, 1.46, 1.4] },
  marble: { t: 'calacatta', m: 3.2, noN: 1, rough: .16 }, onyx: { t: 'onyx', m: [1.9, 2.7], noN: 1, rough: .12, em: [1, .82, .58], emTex: 1, emK: [0, .55, 1.0] },
  paver: { t: 'paver', m: 2.0, n: .7, rough: 1 }, asphalt: { t: 'asphalt', m: 3, n: 1 }, concrete: { t: 'concrete', m: 3.2, n: .5, c: [1.2, 1.18, 1.14] },
  gravel: { t: 'gravel', m: 1.3, n: 1 }, river: { t: 'river', m: 1.6, n: 1.2 }, soil: { t: 'soil', m: 2, n: 1 }, grass: { t: 'grass', m: 2.4, n: 1 }, roofgravel: { t: 'gravel', m: 1.5, n: 1, c: [.82, .8, .78] },
  // walls
  plaster: { t: 'plaster', m: 3, n: .35, c: [1.02, 1, .97] }, ceilw: { t: 'plaster', m: 3, n: .15, c: [1.06, 1.05, 1.03] }, clay: { t: 'plaster', m: 3, n: .5, c: [.86, .72, .58] }, sage: { t: 'plaster', m: 3, n: .5, c: [.62, .64, .53] }, fascia: { c: [.80, .775, .73], rough: .6 },
  charcoal: { t: 'charcoal', m: 1.6, n: .8 }, kitkat: { t: 'kitkat', m: 1.1, n: .7, rough: .55 }, mosaic: { t: 'mosaic', m: 1.28, noR: 1, rough: .3, n: .4, caustic: 1, c: [.95, 1.04, 1.06] },
  // timber
  ceil: { t: 'ceil', m: 1.25, rough: .9, n: .7, c: [1.0, 1.04, 1.02] }, oakfloor: { t: 'oakfloor', m: [2.4, 1.2], rough: .8, n: .35 }, deck: { t: 'deck', m: 1.12, rough: 1.1, n: .9, c: [1.12, 1.08, 1.04] },
  slat: { t: 'slatwood', m: 1.6, rough: 1, n: .3, c: [.80, .86, .84] }, walnut: { t: 'smoked', m: 1.6, rough: .85, n: .25 }, blackoak: { t: 'blackoak', m: 1.6, rough: .8, n: .25 }, oak: { t: 'oakfloor', m: [2.4, 1.2], rough: .9, n: .1, c: [1.02, .98, .92] }, cedar: { t: 'ceil', m: 1.1, rough: 1, n: .7, c: [1.45, 1.3, 1.1] },
  // metal, glass, solid
  bronze: { c: [.10, .085, .07], metal: .7, rough: .42 }, brass: { c: [.72, .52, .26], metal: 1, rough: .28 }, steel: { c: [.62, .62, .62], metal: 1, rough: .25 }, black: { c: [.022, .022, .024], rough: .35 }, piano: { c: [.012, .012, .013], rough: .06 }, mirror: { c: [.86, .87, .88], metal: 1, rough: .2 },
  glass: { glass: 1, pass: 1, c: [.9, .95, .93] }, white: { c: [.86, .85, .83], rough: .35 }, ceramic: { c: [.88, .87, .85], rough: .14 }, screen: { c: [.012, .013, .016], rough: .12 }, sheer: { c: [.93, .91, .87], rough: 1, alpha: .62, pass: .6, side: 2 }, water: { c: [.2, .5, .5], pass: 1 },
  // cloth
  boucle: { t: 'boucle', m: .55, n: 1, c: [.86, .84, .82] }, linen: { t: 'linen', m: .5, n: .6, c: [.86, .83, .78] }, sand: { t: 'linen', m: .5, n: .6, c: [.62, .54, .44] }, olivecl: { t: 'linen', m: .5, n: .6, c: [.30, .32, .22] }, rust: { t: 'linen', m: .5, n: .6, c: [.52, .22, .11] }, greycl: { t: 'herring', m: .5, n: .6, c: [.72, .70, .67] }, charcl: { t: 'linen', m: .5, n: .6, c: [.10, .10, .10] }, outdoor: { t: 'linen', m: .4, n: .7, c: [.76, .73, .67] }, white_cl: { t: 'linen', m: .5, n: .35, c: [.92, .91, .89] },
  cognac: { t: 'cognac', m: .9, n: .6, rough: .8 }, velvet: { t: 'velvet', m: .5, n: .5, c: [.24, .30, .26] }, terry: { t: 'terry', m: .3, n: 1, c: [1.1, 1.08, 1.03] }, knit: { t: 'knit', m: .4, n: 1, c: [1.15, 1.05, .92] },
  rug0: { t: 'rug0', m: 0, n: .8, noR: 1 }, rug1: { t: 'rug1', m: 0, n: .8, noR: 1 }, rug2: { t: 'rug2', m: 0, n: .8, noR: 1 }, books: { t: 'books', m: [1.6, .3], only: 1, noN: 1, rough: .7 },
  art0: { t: 'art0', m: 0, only: 1, noN: 1, rough: .8 }, art1: { t: 'art1', m: 0, only: 1, noN: 1, rough: .8 }, art2: { t: 'art2', m: 0, only: 1, noN: 1, rough: .8 }, art3: { t: 'art3', m: 0, only: 1, noN: 1, rough: .8 }, art4: { t: 'art4', m: 0, only: 1, noN: 1, rough: .8 }, art5: { t: 'art5', m: 0, only: 1, noN: 1, rough: .8 },
  // light emitters: emK = strength in day / golden / dusk
  led: { c: [.9, .85, .78], em: [1, .78, .52], emK: [.5, 3.2, 5] }, ledpool: { c: [.8, .9, .9], em: [.55, .95, 1], emK: [0, 1.6, 5] }, bulb: { c: [.92, .88, .8], em: [1, .78, .5], emK: [.6, 2.4, 3.6] }, shade: { c: [.86, .80, .70], em: [1, .74, .46], emK: [.12, .9, 1.5], rough: 1 }, fire: { c: [0, 0, 0], em: [1, .42, .10], emK: [3, 6, 8] }, coal: { c: [.03, .025, .02], em: [1, .25, .04], emK: [.15, .35, .5], rough: 1 },
  leaf: { c: [.23, .30, .12], pass: .45 }, bark: { c: [.25, .20, .15] }, modelgen: { c: [.45, .4, .34] },
};
