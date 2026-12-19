// puppets/monkey.js - Miko-type monkey: chestnut fur, dark cap, cream face mask, dark hands and feet.
// Built on src/primate.js (CharPrimate): body numbers, a palette and a drawn head.
//   puppet Miko = monkey at 300
//   0.5 Miko: walk(to=600)   +0 Miko: sit()   +1 Miko: scratch()   +0 Miko: pickup()   +0 Miko: stand()
// States: rest walk run sit stand scratch pickup hoot leap swing (and turn). docs/ANIMALS-MORE.md
(function (g) {
  'use strict';
  const P = g.CharPrimate;
  if (!P) return;   // needs src/primate.js loaded first
  const C = { fur: '#7b5234', furDark: '#5d3c25', cap: '#3d2b20', face: '#ecc9a2', faceDark: '#cfa77d', skin: '#5b4537', skinDark: '#45342a',
    eye: '#1d1410', mouth: '#4a221d', fruit: '#e0a32e', fruitDark: '#b97f1c', leaf: '#5f8f3a', vine: '#6b5a2e' };
  // head space: origin at the top of the neck, muzzle +x, y down
  function head(p, B, C, k) {
    const s = B.head, r = k.r1, X = q => [q[0] * s, q[1] * s];
    let o = '';
    o += k.blob([[-0.1, -0.2], [0.05, -0.62], [0.45, -0.8], [0.8, -0.6], [0.9, -0.3], [0.8, 0.05], [0.4, 0.15], [0.05, 0.1]].map(X), C.fur);   // skull with cheek fur
    o += k.blob([[0.1, -0.6], [0.45, -0.82], [0.78, -0.62], [0.62, -0.55], [0.3, -0.52]].map(X), C.cap);                                   // dark cap
    o += k.ell(X([0.3, -0.36]), 0.13 * s, 0.15 * s, 0, C.faceDark);                                                                        // ear
    o += k.blob([[0.5, -0.55], [0.82, -0.52], [0.95, -0.3], [1.0, -0.1], [0.85, 0.08], [0.6, 0.05], [0.5, -0.2]].map(X), C.face);         // face mask
    const pr = p.purse || 0, jaw = p.jaw || 0;
    // muzzle: pushes forward into an O when hooting
    o += k.blob([[0.78, -0.2], [1.02 + 0.12 * pr, -0.18], [1.1 + 0.14 * pr, -0.04], [1.0 + 0.1 * pr, 0.1 + 0.08 * jaw], [0.8, 0.1 + 0.06 * jaw]].map(X), C.face);
    if (pr > 0.1) o += k.ell(X([1.1 + 0.15 * pr, -0.02 + 0.03 * jaw]), (0.03 + 0.04 * pr) * s, (0.04 + 0.05 * pr + 0.04 * jaw) * s, 0, C.mouth);
    else o += `<path d="M${r(0.82 * s)} ${r(0.04 * s)}Q${r(0.95 * s)} ${r(0.08 * s)} ${r(1.03 * s)} ${r(0.03 * s)}" stroke="${C.mouth}" stroke-width="${r(0.035 * s)}" fill="none" stroke-linecap="round"/>`;
    o += k.ell(X([1.02 + 0.12 * pr, -0.15]), 0.025 * s, 0.018 * s, 0, C.faceDark);                                                         // nostril
    // eye under a heavy brow
    const ex = 0.76 * s, ey = -0.34 * s, shut = Math.max(p.blink || 0, p.squint || 0);
    o += `<path d="M${r(0.6 * s)} ${r(-0.46 * s)}Q${r(0.76 * s)} ${r(-0.52 * s)} ${r(0.92 * s)} ${r(-0.42 * s)}" stroke="${C.faceDark}" stroke-width="${r(0.06 * s)}" fill="none" stroke-linecap="round"/>`;
    o += shut > 0.5 ? `<path d="M${r(ex - 0.06 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.04 * s)} ${r(ex + 0.06 * s)} ${r(ey)}" stroke="${C.eye}" stroke-width="${r(0.03 * s)}" fill="none"/>`
      : `<circle cx="${r(ex)}" cy="${r(ey)}" r="${r(0.07 * s)}" fill="${C.eye}"/><circle cx="${r(ex + 0.02 * s)}" cy="${r(ey - 0.025 * s)}" r="${r(0.022 * s)}" fill="#fff"/>`;
    return o;
  }
  const monkey = P.make({ name: 'monkey', seed: 9, palette: C, head,
    body: { torso: 54, chest: 30, arm: [31, 31, 13], leg: [24, 24, 17], head: 30, neck: 6, tail: 115 } });
  (g.CharPuppets = g.CharPuppets || {}).monkey = monkey;
})(typeof globalThis !== 'undefined' ? globalThis : this);
