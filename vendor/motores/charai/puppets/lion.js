// puppets/lion.js - a male lion: tawny coat, big dark-brown mane, pale muzzle, dark tail tuft.
// Built on src/quad.js (CharQuad): body numbers + a drawn head. Format and states: docs/ANIMALS.md.
//   puppet Leo = lion at 300
//   1.0 Leo: walk(to=700)     +0 Leo: stand()     Leo: look(at=front)
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/quad.js loaded first
  const C = { coat: '#d9a455', coatDark: '#b27d3a', pale: '#ecd2a0', paleDark: '#c9a874', mane: '#7a4a24', maneDark: '#5a3318',
    nose: '#6b3a3a', eye: '#2a1a0e', iris: '#d8a020', mouth: '#7a2b2b', tongue: '#d9707a', inner: '#8a5a38',
    paw: '#d9a455', pawDark: '#b27d3a', tailTip: '#5a3318' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    let o = '';
    // lower jaw
    const ja = 34 * p.jaw, hinge = [0.42 * s, 0.14 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.4 * s)} ${r(0.06 * s)}L${r(0.94 * s)} ${r(0.06 * s)}L${r(0.9 * s)} ${r(0.2 * s)}L${r(0.44 * s)} ${r(0.24 * s)}Z" fill="${C.mouth}"/>` +
        `<path d="M${r(0.78 * s)} ${r(0.08 * s)}L${r(0.82 * s)} ${r(0.17 * s)}L${r(0.86 * s)} ${r(0.08 * s)}Z" fill="#f6f0e0"/>` : '') +
      (p.tongue > 0.05 ? `<path d="M${r(0.55 * s)} ${r(0.16 * s)}L${r(0.85 * s)} ${r(0.16 * s)}Q${r(0.8 * s)} ${r(0.3 * s)} ${r(0.62 * s)} ${r(0.26 * s)}Z" fill="${C.tongue}"/>` : '') +
      `<path d="M${r(0.36 * s)} ${r(0.1 * s)}C${r(0.6 * s)} ${r(0.15 * s)} ${r(0.8 * s)} ${r(0.13 * s)} ${r(0.92 * s)} ${r(0.13 * s)}C${r(0.9 * s)} ${r(0.24 * s)} ${r(0.7 * s)} ${r(0.3 * s)} ${r(0.42 * s)} ${r(0.28 * s)}Z" fill="${C.pale}"/></g>`;
    // skull: broad, flat-faced
    o += k.blob([[-0.1 * s, -0.12 * s], [0.06 * s, -0.4 * s], [0.4 * s, -0.44 * s], [0.62 * s, -0.3 * s], [0.9 * s, -0.22 * s],
      [1.0 * s, -0.08 * s], [0.96 * s, 0.08 * s], [0.45 * s, 0.14 * s], [0.08 * s, 0.26 * s], [-0.12 * s, 0.12 * s]], C.coat);
    // pale muzzle
    o += k.blob([[0.62 * s, -0.12 * s], [0.9 * s, -0.2 * s], [1.0 * s, -0.08 * s], [0.96 * s, 0.1 * s], [0.5 * s, 0.14 * s], [0.52 * s, -0.02 * s]], C.pale);
    // nose
    o += k.blob([[0.88 * s, -0.22 * s], [1.01 * s, -0.17 * s], [1.01 * s, -0.08 * s], [0.9 * s, -0.1 * s]], C.nose);
    // whisker dots
    o += `<circle cx="${r(0.8 * s)}" cy="${r(-0.03 * s)}" r="${r(0.012 * s)}" fill="${C.coatDark}"/><circle cx="${r(0.72 * s)}" cy="${r(0.0)}" r="${r(0.012 * s)}" fill="${C.coatDark}"/>`;
    // eye
    const ex = 0.52 * s, ey = -0.2 * s, shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.5) o += `<path d="M${r(ex - 0.07 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.05 * s)} ${r(ex + 0.07 * s)} ${r(ey)}" stroke="${C.eye}" stroke-width="${r(0.035 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += `<path d="M${r(ex - 0.08 * s)} ${r(ey + 0.01 * s)}Q${r(ex)} ${r(ey - 0.08 * s)} ${r(ex + 0.08 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.06 * s)} ${r(ex - 0.08 * s)} ${r(ey + 0.01 * s)}Z" fill="${C.iris}"/>` +
      `<circle cx="${r(ex + 0.01 * s)}" cy="${r(ey + (p.eye || 0) * -0.02 * s)}" r="${r(0.03 * s)}" fill="${C.eye}"/>` +
      `<path d="M${r(ex - 0.1 * s)} ${r(ey - 0.06 * s)}L${r(ex + 0.1 * s)} ${r(ey - 0.04 * s)}" stroke="${C.coatDark}" stroke-width="${r(0.035 * s)}" stroke-linecap="round"/>`;
    // near ear: small and round, sits in the mane
    o += k.ear('fold', [0.12 * s, -0.4 * s], 0.28 * s, -10 - p.ear * 0.8, C.coat, C.inner);
    return o;
  }
  const headFar = (p, B, C, k) => k.ear('fold', [0.16 * B.head, -0.42 * B.head], 0.26 * B.head, -30 - p.earFar * 0.8, C.coatDark);
  function marks(p, B, C, k) {   // pale belly and chest tuft
    return k.blob([k.at(0.12, 0.3, -0.52), k.at(0.9, 0.3, -0.52), k.at(0.95, 0.1, -0.2), k.at(0.5, 0, -0.22), k.at(0.15, 0.1, -0.24)], C.pale);
  }

  const lion = Q.make({
    name: 'lion', seed: 11, voice: 'roar',
    body: { length: 140, chest: 62, leg: 62, head: 50, neck: 30, tail: 92, ear: 'none', tuck: 0.3, thick: 1.2, paw: 1.25, mass: 190,
      tailWidth: [0.18, 0.12], tailCarry: -10, neckAngle: 24, headAngle: -8, gallop: 'rotary', trotAt: 4.2, gallopAt: 9.5, hunter: true,
      mane: { style: 'ruff', size: 1.15 } },
    palette: C, head, headFar, marks,
  });
  (g.CharPuppets = g.CharPuppets || {}).lion = lion;
})(typeof globalThis !== 'undefined' ? globalThis : this);
