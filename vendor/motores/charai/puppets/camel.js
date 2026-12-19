// puppets/camel.js - a one-humped dromedary: sand coat, tall hump, long arched neck, small head with a split lip, shaggy throat.
// Built on src/quad.js (CharQuad): body numbers + a drawn head; the hump is drawn as a path on the trunk.
//   puppet Cam = camel at 300
//   1.0 Cam: walk(to=800, speed=140)     +0 Cam: look(at=down)
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/quad.js loaded first
  const C = { coat: '#cfa469', coatDark: '#a67f45', pale: '#e6cb9a', hair: '#8a6232', hairDark: '#6c4a22',
    nose: '#5a3a2a', eye: '#2a1a10', inner: '#a8724a', mouth: '#7a3a3a', tongue: '#d9707a', paw: '#7a5630', pawDark: '#5c3f20', hoof: '#6a4a28', hoofDark: '#4e351a',
    tailTip: '#8a6232' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    let o = '';
    // shaggy throat hair under the jaw
    o += k.blob([[0.0, 0.06 * s], [0.3 * s, 0.3 * s], [0.18 * s, 0.5 * s], [-0.1 * s, 0.36 * s], [-0.3 * s, 0.3 * s], [-0.25 * s, 0.0]].map(q => q.length ? q : q), C.hair);
    // far ear
    o += k.ear('fold', [0.04 * s, -0.24 * s], 0.2 * s, -34 - p.earFar * 0.8, C.coatDark);
    const ja = 26 * p.jaw, hinge = [0.36 * s, 0.1 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.4 * s)} ${r(0.0)}L${r(0.94 * s)} ${r(0.0)}L${r(0.9 * s)} ${r(0.14 * s)}L${r(0.44 * s)} ${r(0.16 * s)}Z" fill="${C.mouth}"/>` : '') +
      `<path d="M${r(0.3 * s)} ${r(0.02 * s)}C${r(0.5 * s)} ${r(0.07 * s)} ${r(0.8 * s)} ${r(0.06 * s)} ${r(0.96 * s)} ${r(0.07 * s)}C${r(0.98 * s)} ${r(0.17 * s)} ${r(0.7 * s)} ${r(0.22 * s)} ${r(0.38 * s)} ${r(0.2 * s)}Z" fill="${C.pale}"/></g>`;
    // skull: long, narrow, humped forehead, blunt drooping muzzle
    o += k.blob([[-0.12 * s, 0.0], [0.0, -0.22 * s], [0.26 * s, -0.28 * s], [0.5 * s, -0.2 * s], [0.78 * s, -0.17 * s],
      [0.98 * s, -0.1 * s], [1.02 * s, 0.04 * s], [0.9 * s, 0.1 * s], [0.4 * s, 0.1 * s], [0.14 * s, 0.2 * s]], C.coat);
    // muzzle shade and split lip
    o += k.blob([[0.62 * s, -0.12 * s], [0.96 * s, -0.1 * s], [1.02 * s, 0.04 * s], [0.9 * s, 0.1 * s], [0.6 * s, 0.1 * s]], C.pale);
    o += `<path d="M${r(0.98 * s)} ${r(-0.02 * s)}L${r(0.92 * s)} ${r(0.1 * s)}" stroke="${C.nose}" stroke-width="${r(0.025 * s)}" stroke-linecap="round"/>`;
    o += k.ell([0.94 * s, -0.09 * s], 0.045 * s, 0.03 * s, -15, C.nose);
    // eye with heavy lashed lid
    const ex = 0.4 * s, ey = -0.12 * s, shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.4) o += `<path d="M${r(ex - 0.06 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.05 * s)} ${r(ex + 0.06 * s)} ${r(ey)}" stroke="${C.eye}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += `<circle cx="${r(ex)}" cy="${r(ey + (p.eye || 0) * -0.02 * s)}" r="${r(0.05 * s)}" fill="${C.eye}"/><circle cx="${r(ex + 0.015 * s)}" cy="${r(ey - 0.02 * s)}" r="${r(0.014 * s)}" fill="#fff"/>` +
      `<path d="M${r(ex - 0.08 * s)} ${r(ey - 0.04 * s)}Q${r(ex)} ${r(ey - 0.1 * s)} ${r(ex + 0.08 * s)} ${r(ey - 0.04 * s)}" stroke="${C.coatDark}" stroke-width="${r(0.035 * s)}" fill="none" stroke-linecap="round"/>`;
    // near ear: short and rounded
    o += k.ear('fold', [0.1 * s, -0.24 * s], 0.22 * s, -14 - p.ear * 0.8, C.coat, C.inner);
    return o;
  }
  const camel = Q.make({
    name: 'camel', seed: 23, voice: 'bark',
    body: { length: 160, chest: 76, leg: 136, head: 54, neck: 110, tail: 40, ear: 'none', tuck: 0.35, thick: 1.2, paw: 1, foot: 'hoof', mass: 500,
      tailWidth: [0.1, 0.14], tailCarry: 20, neckAngle: 22, neckBend: 25, headAngle: -35, trot: 'pace', trotAt: 3, gallopAt: 9,
      hump: { n: 1, size: 0.8, at: 0.5 } },
    palette: C, head,
  });
  (g.CharPuppets = g.CharPuppets || {}).camel = camel;
})(typeof globalThis !== 'undefined' ? globalThis : this);
