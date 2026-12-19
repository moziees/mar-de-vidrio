// puppets/tiger.js - a heavy striped big cat: burnt-orange coat, white cheek ruff and belly, amber eyes,
// round dark-backed ears, a long ringed tail with a black tip.
// Built on src/quad.js (CharQuad): body numbers + a drawn head. Format and states: docs/ANIMALS.md.
//   puppet Tig = tiger at 300
//   1.0 Tig: stalk(to=700)   +0 Tig: crouch(for=1.5)   +0 Tig: pounce(to=900)   Tig: chase(Doe)   Tig: roar()
// States: stand walk trot gallop stalk crouch pounce chase flee startle sit lie getup sniff look roar shake stretch (and turn).
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/quad.js loaded first
  const C = { coat: '#e07b2c', coatDark: '#b05a1c', white: '#f5ede0', whiteDark: '#d2c5b0', stripe: '#2b1d17', stripeDark: '#1d130f',
    nose: '#c86f6a', eye: '#f2b632', pupil: '#1b1412', mouth: '#6e2226', teeth: '#fbf6ec', earBack: '#2b1d17', inner: '#f5ede0',
    belly: '#f5ede0', paw: '#e07b2c', pawDark: '#b05a1c', tailTip: '#2b1d17' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    let o = '';
    // lower jaw, hinged below the eye; opens wide for a roar, showing the fangs
    const ja = 46 * p.jaw, hinge = [0.36 * s, 0.12 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.36 * s)} ${r(0.06 * s)}L${r(0.9 * s)} ${r(0.06 * s)}L${r(0.86 * s)} ${r(0.18 * s)}L${r(0.4 * s)} ${r(0.22 * s)}Z" fill="${C.mouth}"/>` +
        `<path d="M${r(0.8 * s)} ${r(0.08 * s)}L${r(0.84 * s)} ${r(-0.04 * s)}L${r(0.87 * s)} ${r(0.08 * s)}Z" fill="${C.teeth}"/>` : '') +
      `<path d="M${r(0.32 * s)} ${r(0.1 * s)}C${r(0.55 * s)} ${r(0.15 * s)} ${r(0.78 * s)} ${r(0.13 * s)} ${r(0.88 * s)} ${r(0.12 * s)}C${r(0.86 * s)} ${r(0.22 * s)} ${r(0.62 * s)} ${r(0.3 * s)} ${r(0.38 * s)} ${r(0.27 * s)}Z" fill="${C.white}"/></g>`;
    // far ear peeks over the skull
    o += k.ear('round', [0.12 * s, -0.36 * s], 0.34 * s, -24 - p.earFar * 0.7, C.stripeDark);
    // skull: broad, flat-topped, a short deep muzzle
    o += k.blob([[-0.14 * s, 0.04 * s], [-0.06 * s, -0.32 * s], [0.26 * s, -0.48 * s], [0.6 * s, -0.4 * s], [0.84 * s, -0.22 * s],
      [0.97 * s, -0.08 * s], [0.95 * s, 0.06 * s], [0.7 * s, 0.14 * s], [0.34 * s, 0.22 * s], [0.0, 0.26 * s]], C.coat);
    // forehead and cheek stripes
    const st = (pts, w) => `<path d="${pts}" stroke="${C.stripe}" stroke-width="${r(w * s)}" stroke-linecap="round" fill="none"/>`;
    o += st(`M${r(0.34 * s)} ${r(-0.42 * s)}Q${r(0.4 * s)} ${r(-0.34 * s)} ${r(0.36 * s)} ${r(-0.27 * s)}M${r(0.48 * s)} ${r(-0.39 * s)}L${r(0.5 * s)} ${r(-0.31 * s)}M${r(0.2 * s)} ${r(-0.4 * s)}Q${r(0.25 * s)} ${r(-0.3 * s)} ${r(0.2 * s)} ${r(-0.22 * s)}`, 0.045);
    // white cheek ruff with a jagged back edge, white muzzle pad and brow spot
    o += k.blob([[0.62 * s, -0.08 * s], [0.9 * s, -0.04 * s], [0.95 * s, 0.06 * s], [0.7 * s, 0.13 * s], [0.4 * s, 0.17 * s], [0.18 * s, 0.24 * s],
      [0.05 * s, 0.14 * s], [0.12 * s, 0.08 * s], [0.02 * s, 0.0], [0.18 * s, -0.02 * s], [0.3 * s, -0.08 * s], [0.48 * s, -0.04 * s]], C.white);
    o += st(`M${r(0.06 * s)} ${r(0.1 * s)}L${r(0.24 * s)} ${r(0.06 * s)}M${r(0.1 * s)} ${r(0.18 * s)}L${r(0.28 * s)} ${r(0.13 * s)}`, 0.035);
    o += k.ell([0.62 * s, -0.27 * s], 0.06 * s, 0.035 * s, -10, C.white);
    // nose
    o += `<path d="M${r(0.88 * s)} ${r(-0.12 * s)}L${r(0.99 * s)} ${r(-0.1 * s)}L${r(0.97 * s)} ${r(-0.02 * s)}Z" fill="${C.nose}"/>`;
    // eye: amber, round pupil, a dark rim line; shut = a curve
    const ex = 0.56 * s, ey = -0.2 * s, shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.5) o += st(`M${r(ex - 0.08 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.05 * s)} ${r(ex + 0.08 * s)} ${r(ey - 0.01 * s)}`, 0.03);
    else o += `<path d="M${r(ex - 0.08 * s)} ${r(ey + 0.01 * s)}Q${r(ex)} ${r(ey - 0.08 * s)} ${r(ex + 0.09 * s)} ${r(ey - 0.01 * s)}Q${r(ex)} ${r(ey + 0.07 * s)} ${r(ex - 0.08 * s)} ${r(ey + 0.01 * s)}Z" fill="${C.eye}"/>` +
      `<circle cx="${r(ex + 0.015 * s + (p.eye || 0) * 0.01 * s)}" cy="${r(ey - (p.eye || 0) * 0.015 * s)}" r="${r(0.028 * s)}" fill="${C.pupil}"/>` +
      st(`M${r(ex - 0.1 * s)} ${r(ey + 0.01 * s)}L${r(ex - 0.18 * s)} ${r(ey + 0.05 * s)}`, 0.025);
    // whiskers
    o += `<path d="M${r(0.8 * s)} ${r(0.04 * s)}L${r(1.18 * s)} ${r(-0.02 * s)}M${r(0.8 * s)} ${r(0.06 * s)}L${r(1.16 * s)} ${r(0.1 * s)}" stroke="${C.white}" stroke-width="${r(0.014 * s)}" opacity="0.85"/>`;
    // near ear: round, dark back with the white spot
    o += k.ear('round', [0.26 * s, -0.38 * s], 0.36 * s, -12 - p.ear * 0.7, C.earBack, C.inner);
    return o;
  }

  const tiger = Q.make({
    name: 'tiger', seed: 11, voice: 'roar', curl: false, wag: false, tailRun: 8,
    body: { length: 150, chest: 62, leg: 66, head: 64, neck: 30, tail: 100, ear: 'round', tuck: 0.25, thick: 1.45, paw: 1.2,
      tailWidth: [0.2, 0.15], tailCarry: -52, tailCurve: 9, neckAngle: 24, headAngle: -8, neckThick: 1.3,
      mass: 200, gallop: 'rotary', trotAt: 3.6, gallopAt: 7, hunter: true,
      pattern: { type: 'stripes', n: 12, width: 0.1, legs: true, neck: true, tail: true } },
    palette: C, head,
  });
  (g.CharPuppets = g.CharPuppets || {}).tiger = tiger;
})(typeof globalThis !== 'undefined' ? globalThis : this);
