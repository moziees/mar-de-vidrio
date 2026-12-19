// puppets/zebra.js - a plains zebra: cream coat, black stripes, upright striped mane, black muzzle, tufted tail.
// Built on src/quad.js (CharQuad): body numbers + a drawn head + stripes drawn as paths on the trunk.
//   puppet Zed = zebra at 300
//   1.0 Zed: walk(to=500)     +0 Zed: trot(to=900)     +0 Zed: stand()     Zed: look(at=down)
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/quad.js loaded first
  const C = { coat: '#f1ece0', coatDark: '#c9c2b2', stripe: '#26262c', stripeDark: '#18181c', muzzle: '#3a3236', nose: '#1c1618',
    eye: '#1a1414', inner: '#d9b8b0', mouth: '#6a3a3a', tongue: '#d9707a', paw: '#26262c', pawDark: '#18181c', hoof: '#26262c', hoofDark: '#18181c', mane: '#26262c', maneDark: '#18181c', tailTip: '#26262c' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    let o = '';
    // far ear behind
    o += k.ear('prick', [0.0, -0.22 * s], 0.34 * s, -30 - p.earFar * 0.8, C.stripeDark);
    const ja = 26 * p.jaw, hinge = [0.4 * s, 0.1 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.4 * s)} ${r(0.0)}L${r(1.0 * s)} ${r(0.0)}L${r(0.96 * s)} ${r(0.14 * s)}L${r(0.44 * s)} ${r(0.16 * s)}Z" fill="${C.mouth}"/>` : '') +
      `<path d="M${r(0.36 * s)} ${r(0.0)}C${r(0.6 * s)} ${r(0.05 * s)} ${r(0.86 * s)} ${r(0.04 * s)} ${r(1.04 * s)} ${r(0.04 * s)}C${r(1.06 * s)} ${r(0.14 * s)} ${r(0.7 * s)} ${r(0.2 * s)} ${r(0.42 * s)} ${r(0.17 * s)}Z" fill="${C.muzzle}"/></g>`;
    // long skull, deepening at the cheek, narrow at the nose
    o += k.blob([[-0.14 * s, -0.04 * s], [0.0, -0.22 * s], [0.3 * s, -0.24 * s], [0.7 * s, -0.17 * s], [1.0 * s, -0.12 * s],
      [1.08 * s, 0.0], [1.02 * s, 0.1 * s], [0.5 * s, 0.1 * s], [0.3 * s, 0.22 * s], [0.04 * s, 0.2 * s]], C.coat);
    // black muzzle
    o += k.blob([[0.76 * s, -0.16 * s], [1.0 * s, -0.12 * s], [1.09 * s, 0.0], [1.03 * s, 0.1 * s], [0.74 * s, 0.1 * s]], C.muzzle);
    o += k.ell([1.0 * s, -0.04 * s], 0.035 * s, 0.025 * s, -20, C.nose);
    // face stripes: slanted bars across the skull
    o += `<path d="M${r(0.12 * s)} ${r(-0.22 * s)}L${r(0.2 * s)} ${r(0.18 * s)}M${r(0.34 * s)} ${r(-0.23 * s)}L${r(0.4 * s)} ${r(0.1 * s)}M${r(0.56 * s)} ${r(-0.2 * s)}L${r(0.6 * s)} ${r(0.09 * s)}" stroke="${C.stripe}" stroke-width="${r(0.07 * s)}" stroke-linecap="round" fill="none"/>`;
    // eye
    const ex = 0.46 * s, ey = -0.1 * s, shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.5) o += `<path d="M${r(ex - 0.05 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.04 * s)} ${r(ex + 0.05 * s)} ${r(ey)}" stroke="#fff" stroke-width="${r(0.025 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += `<circle cx="${r(ex)}" cy="${r(ey)}" r="${r(0.045 * s)}" fill="#f6f1e6"/><circle cx="${r(ex + 0.005 * s)}" cy="${r(ey + (p.eye || 0) * -0.02 * s)}" r="${r(0.032 * s)}" fill="${C.eye}"/>`;
    // near ear: long, striped feel, cream with black rim
    o += k.ear('prick', [0.1 * s, -0.22 * s], 0.36 * s, -12 - p.ear * 0.8, C.coat, C.stripe);
    return o;
  }
  const zebra = Q.make({
    name: 'zebra', seed: 19, voice: 'bark',
    body: { length: 136, chest: 68, leg: 76, head: 62, neck: 58, tail: 56, ear: 'none', tuck: 0.15, thick: 1.15, paw: 1, foot: 'hoof', mass: 330,
      tailWidth: [0.1, 0.16], tailCarry: 12, neckAngle: 46, headAngle: -30, neckThick: 1.45, gallop: 'transverse', canterAt: 6.5, trotAt: 3.6, gallopAt: 10,
      mane: { style: 'crest', size: 1 }, pattern: { type: 'stripes', n: 15, width: 0.075, neckN: 7, neckWidth: 0.11, full: true, legs: true, neck: true, tail: true } },
    palette: C, head,
  });
  (g.CharPuppets = g.CharPuppets || {}).zebra = zebra;
})(typeof globalThis !== 'undefined' ? globalThis : this);
