// Material factory: standard PBR + baked lightmap / probe-volume indirect light (cross-faded between two lighting states).
import * as THREE from 'three';
import { MATS } from './materials.js'; import { VMATS } from './species.js'; import { STATES } from './states.js'; import { WL } from './levels.js'; import { BOX } from './plan.js';
const black = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255]), 1, 1); black.needsUpdate = true; const black3 = new THREE.Data3DTexture(new Uint8Array([96, 96, 96, 255]), 1, 1, 1); black3.needsUpdate = true;
export const U = { uLmA: { value: black }, uLmB: { value: black }, uPrA: { value: black3 }, uPrB: { value: black3 }, uMix: { value: 0 }, uR: { value: new THREE.Vector4(6, 6, 6, 6) }, uPrMin: { value: new THREE.Vector3() }, uPrSize: { value: new THREE.Vector3(1, 1, 1) }, uPrN: { value: new THREE.Vector3(1, 1, 1) }, uTime: { value: 0 }, uSky: { value: .5 }, uWind: { value: 1 }, uSunC: { value: new THREE.Color() }, uFar: { value: new THREE.Color() }, uIn: { value: 0 } };
const base = import.meta.env.BASE_URL; const tl = new THREE.TextureLoader(); const texs = new Map(); let maxAniso = 8; export const setAniso = a => maxAniso = a;
export function tex(name, srgb, rep, mgr) { const k = name + srgb + rep; if (texs.has(k)) return texs.get(k); const t = (mgr ? new THREE.TextureLoader(mgr) : tl).load(`${base}assets/tex/${name}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = maxAniso; if (rep) t.repeat.set(1 / rep[0], 1 / rep[1]); texs.set(k, t); return t; }
const PARS = /* glsl */`
uniform sampler2D uLmA, uLmB; uniform highp sampler3D uPrA, uPrB; uniform float uMix, uTime, uSky; uniform vec3 uFar; uniform float uIn; uniform vec4 uR; uniform vec3 uPrMin, uPrSize, uPrN; varying vec3 vWp; varying vec2 vLm;
vec3 prS( highp sampler3D t, vec3 c, float s ) { vec3 v = texture( t, vec3( c.xy, ( s + c.z ) / 6. ) ).rgb; return v * v; }
vec3 prI( highp sampler3D t, vec3 c, vec3 n ) { vec3 n2 = n * n; return n2.x * prS( t, c, n.x > 0. ? 0. : 1. ) + n2.y * prS( t, c, n.y > 0. ? 2. : 3. ) + n2.z * prS( t, c, n.z > 0. ? 4. : 5. ); }
vec3 villaE( vec3 n ) {
  #ifdef V_FAR
    return uFar * ( .65 + .35 * n.y );
  #endif
  #ifdef V_LM
    vec3 a = texture2D( uLmA, vLm ).rgb; a = a * a * uR.x; if ( uMix > 0. ) { vec3 b = texture2D( uLmB, vLm ).rgb; a = mix( a, b * b * uR.y, uMix ); } return a;
  #else
    vec3 c = ( vWp + n * .22 - uPrMin ) / uPrSize; c = clamp( c, .5 / uPrN, 1. - .5 / uPrN ); vec3 a = prI( uPrA, c, n ) * uR.z; if ( uMix > 0. ) a = mix( a, prI( uPrB, c, n ) * uR.w, uMix ); return a;
  #endif
}
float caus( vec2 p ) { float t = uTime * .55; mat2 m = mat2( -.6, -.8, .8, -.6 ); float c = 1.; vec2 i = p; for ( int k = 0; k < 4; k ++ ) { float q = t * ( 1. - .28 * float( k ) ); i = p + vec2( cos( q - i.x ) + sin( q + i.y ), sin( q - i.y ) + cos( q + i.x ) ); c += 1. / length( vec2( p.x / ( sin( i.x + q ) / .022 ), p.y / ( cos( i.y + q ) / .022 ) ) ); } c = 1.17 - pow( c / 5., 1.4 ); return pow( abs( c ), 8. ); }
`;
export function patch(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); if (o.lm) s.defines = { ...(s.defines || {}) };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; varying vec2 vLm; ${o.lm ? 'attribute vec2 aLm;' : ''} ${o.sway ? 'uniform float uTime, uWind;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.sway ? `{ vec3 ip = vec3( 0. ); \n#ifdef USE_INSTANCING\n ip = instanceMatrix[3].xyz;\n#endif\n float ph = uTime * 1.3 + ip.x * .7 + ip.z * .9; float h = max( 0., position.y ); float am = ${o.sway.toFixed(4)} * uWind * min( h * h, 9. ); transformed.x += ( sin( ph + position.y ) + .5 * sin( ph * 2.7 + position.x * 3. ) ) * am; transformed.z += ( cos( ph * .8 + position.y ) + .5 * sin( ph * 2.3 + position.z * 3. ) ) * am; }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n{ vec4 wq = vec4( transformed, 1. );\n#ifdef USE_INSTANCING\n wq = instanceMatrix * wq;\n#endif\n vWp = ( modelMatrix * wq ).xyz; ${o.lm ? 'vLm = aLm;' : 'vLm = vec2( 0. );'} }`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\n${o.lm ? '#define V_LM' : o.far ? '#define V_FAR' : ''}\n${PARS}`);
    f = f.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', 'vec3 vE = villaE( normalize( ( vec4( geometryNormal, 0. ) * viewMatrix ).xyz ) ); irradiance += vE;').replace('radiance += iblRadiance;', o.occ ? 'iblRadiance *= clamp( dot( vE, vec3( .333 ) ) / uSky, .04, 1. ); radiance += iblRadiance;' : 'radiance += iblRadiance;'));
    if (o.leaf) { f = f.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')).replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) * .62 + .30 );')); }
    if (o.leaf) f = f.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular = min( reflectedLight.directSpecular, vec3( .12 ) );');
    if (o.caustic) f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n if ( vWp.y < ${WL.toFixed(3)} ) { float dp = ${WL.toFixed(3)} - vWp.y; reflectedLight.directDiffuse *= .55 + 1.5 * caus( vWp.xz * 1.35 + vWp.y ); vec3 ab = exp( - vec3( 1.05, .20, .13 ) * dp * 1.5 ); reflectedLight.directDiffuse *= ab; reflectedLight.indirectDiffuse *= ab; }`);
    if (o.glass) f = f.replace('#include <opaque_fragment>', `float gF = .045 + .955 * pow( 1. - saturate( abs( dot( normalize( vViewPosition ), normal ) ) ), 5. ); vec3 gR = radiance * ( 1. - .72 * uIn ); gl_FragColor = vec4( gR * gF + reflectedLight.directSpecular, clamp( gF + .035, 0., 1. ) );`).replace('#include <premultiplied_alpha_fragment>', '');
    if (!o.glass) f = f.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n if ( ! ( gl_FragColor.r + gl_FragColor.g + gl_FragColor.b < 1e4 ) ) gl_FragColor.rgb = diffuseColor.rgb * .3; gl_FragColor.rgb = min( gl_FragColor.rgb, vec3( 24. ) );');
    if (o.box) { const [a, b, c, per] = BOX[o.box]; const v = x => `vec3( ${x.map(q => q.toFixed(3)).join(', ')} )`;
      f = f.replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );', `reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix ); { vec3 q = vWp; ${per ? `q.z = mod( q.z - ${a[2].toFixed(3)}, ${per.toFixed(3)} ) + ${a[2].toFixed(3)};` : ''} q = clamp( q, ${v(a)} + .01, ${v(b)} - .01 ); vec3 A = ( ${v(a)} - q ) / reflectVec, B = ( ${v(b)} - q ) / reflectVec, F = max( A, B ); reflectVec = normalize( q + reflectVec * min( min( F.x, F.y ), F.z ) - ${v(c)} ); }`)); }
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => JSON.stringify(o); return m;
}
// parallax-corrected reflections: room min, room max, capture point, repeat along z (the three suites share one capture)
export { BOX };
const cache = new Map(); export const emissive = [];
export function material(name, zone, lm, env, mgr) {
  const k = name + '|' + zone + '|' + lm; if (cache.has(k)) return cache.get(k); const d = MATS[name] || VMATS[name]; let m; const occ = zone === 'out';
  if (d.glass) { m = new THREE.MeshStandardMaterial({ roughness: .02, metalness: 0, transparent: true, side: THREE.DoubleSide, depthWrite: false }); m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.userData.env = 'court'; patch(m, { glass: 1, occ: 0 }); }
  else {
    const rep = d.m === 0 ? [1, 1] : d.m ? (Array.isArray(d.m) ? d.m : [d.m, d.m]) : null; const c = d.c || [1, 1, 1];
    m = new THREE.MeshStandardMaterial({ roughness: d.rough ?? 1, metalness: d.metal || 0 }); m.color.setRGB(...c, THREE.LinearSRGBColorSpace);
    if (d.t) { m.map = tex(d.only ? d.t : d.t + '_d', 1, rep, mgr); if (!d.noN) { m.normalMap = tex(d.t + '_n', 0, rep, mgr); m.normalScale.setScalar(d.n ?? 1); } if (!d.noR && !d.noN) m.roughnessMap = tex(d.t + '_r', 0, rep, mgr); }
    if (d.em) { m.emissive.setRGB(...d.em, THREE.LinearSRGBColorSpace); if (d.emTex) m.emissiveMap = m.map; m.userData.emK = d.emK; emissive.push(m); }
    if (d.alpha) { m.transparent = true; m.opacity = d.alpha; m.depthWrite = false; } if (d.side) m.side = THREE.DoubleSide;
    if (d.sprite) { m.map = tex(d.sprite, 1, null, mgr); m.map.wrapS = m.map.wrapT = THREE.ClampToEdgeWrapping; m.alphaTest = .42; m.side = THREE.DoubleSide; m.roughness = .85; } if (d.leaf) m.side = THREE.DoubleSide; const leaf = d.leaf || d.sprite;
    m.userData.env = zone; patch(m, { lm: lm ? 1 : 0, occ: occ ? 1 : 0, box: BOX[zone] ? zone : 0, leaf: leaf ? 1 : 0, caustic: d.caustic ? 1 : 0, sway: { v_cypress: .0012, v_bamboo: .0045, v_culm: .0045, v_lavender: .05, v_plume: .06, v_blade: .06, v_bougain: .01 }[name] || 0 });
  }
  m.name = name; m.envMap = env; cache.set(k, m); return m;
}
export const allMaterials = () => cache.values();
export function setEmissive(a, b, t) { for (const m of emissive) m.emissiveIntensity = m.userData.emK[a] * (1 - t) + m.userData.emK[b] * t; }
