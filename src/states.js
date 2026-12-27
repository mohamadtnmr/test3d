// Three lighting moods. az: compass degrees (0 = north = street), el: elevation. North is -z, east is +x.
const D = Math.PI / 180;
export const STATES = [
  { id: 'day', name: 'Midday', sky: 'day', hdr: 'kloofendal_48d_partly_cloudy_puresky', az: 150, el: 50, sun: [1, .93, .82], sunI: 4.6, skyI: 1.0, skyT: [1, 1, 1], skyZ: [1, 1, 1], lamp: 0.12, exposure: .82, haze: [.44, .54, .70] },
  { id: 'gold', name: 'Golden hour', sky: 'gold', hdr: 'qwantani_sunset_puresky', az: 222, el: 17, sun: [1, .60, .30], sunI: 5.2, skyI: .62, skyT: [1.75, .98, .50], skyZ: [.92, .92, 1.02], lamp: .50, exposure: 1.0, haze: [.95, .70, .52] },
  { id: 'dusk', name: 'Blue hour', sky: 'dusk', hdr: 'qwantani_dusk_2_puresky', az: 262, el: 12, sun: [.75, .62, .85], sunI: .03, skyI: .15, skyT: [1.0, .84, 1.12], skyZ: [.55, .78, 1.3], lamp: .72, exposure: 1.3, haze: [.80, .84, 1.30] },
];
for (const s of STATES) s.dir = [Math.sin(s.az * D) * Math.cos(s.el * D), Math.sin(s.el * D), -Math.cos(s.az * D) * Math.cos(s.el * D)];
