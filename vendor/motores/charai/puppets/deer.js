// puppets/deer.js - a white-tailed buck: warm brown coat, white throat, belly and eye ring, big leaf ears,
// four-point antlers, a short tail that flags up white when it bolts.
// Built on src/quad.js (CharQuad) on hoofed legs. Format and states: docs/ANIMALS.md.
//   puppet Doe = deer at 300
//   0.0 Doe: graze()   2.0 Doe: startle()   +0 Doe: flee(from=Tig)   Doe: bound(to=900)   Doe: stot(to=500)
// States: stand walk trot gallop bound stot graze startle flee chase lie getup sniff look shake (and turn).
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/quad.js loaded first
  const C = { coat: '#a46c40', coatDark: '#7a4d2a', white: '#f5efe4', whiteDark: '#d6cbb8', nose: '#231a15', eye: '#1e1511',
    inner: '#e6c9b4', belly: '#f5efe4', hoof: '#2e2520', hoofDark: '#211a16', antler: '#ddd0b2', antlerDark: '#b3a383',
    tailTip: '#7a4d2a', flag: '#f8f5ee', mouth: '#5e2a26' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    let o = '';
    // lower jaw for chewing
    const ja = 14 * p.jaw;
    o += `<g transform="rotate(${r(ja)} ${r(0.4 * s)} ${r(0.1 * s)})"><path d="M${r(0.36 * s)} ${r(0.08 * s)}C${r(0.6 * s)} ${r(0.12 * s)} ${r(0.86 * s)} ${r(0.08 * s)} ${r(0.96 * s)} ${r(0.08 * s)}C${r(0.92 * s)} ${r(0.15 * s)} ${r(0.66 * s)} ${r(0.2 * s)} ${r(0.4 * s)} ${r(0.18 * s)}Z" fill="${C.white}"/></g>`;
    // long narrow head
    o += k.blob([[-0.08 * s, -0.04 * s], [0.08 * s, -0.28 * s], [0.38 * s, -0.31 * s], [0.66 * s, -0.2 * s], [0.92 * s, -0.1 * s],
      [1.03 * s, -0.02 * s], [1.0 * s, 0.07 * s], [0.78 * s, 0.1 * s], [0.4 * s, 0.13 * s], [0.06 * s, 0.17 * s]], C.coat);
    // white band behind the black nose, chin, eye ring
    o += k.blob([[0.8 * s, -0.12 * s], [0.9 * s, -0.11 * s], [0.92 * s, 0.08 * s], [0.8 * s, 0.1 * s], [0.76 * s, -0.01 * s]], C.white);
    o += k.blob([[0.9 * s, -0.11 * s], [1.03 * s, -0.04 * s], [1.02 * s, 0.06 * s], [0.92 * s, 0.07 * s]], C.nose);
    const ex = 0.4 * s, ey = -0.15 * s, shut = Math.max(p.blink, p.squint || 0);
    o += k.ell([ex, ey], 0.085 * s, 0.07 * s, -8, C.white);
    if (shut > 0.5) o += `<path d="M${r(ex - 0.06 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.04 * s)} ${r(ex + 0.06 * s)} ${r(ey)}" stroke="${C.eye}" stroke-width="${r(0.025 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += k.ell([ex + 0.005 * s, ey + (p.eye || 0) * -0.015 * s], 0.058 * s, 0.052 * s, 0, C.eye) + `<circle cx="${r(ex + 0.025 * s)}" cy="${r(ey - 0.02 * s)}" r="${r(0.016 * s)}" fill="#fff"/>`;
    // dark line down the nose bridge
    o += `<path d="M${r(0.5 * s)} ${r(-0.25 * s)}Q${r(0.7 * s)} ${r(-0.18 * s)} ${r(0.86 * s)} ${r(-0.12 * s)}" stroke="${C.coatDark}" stroke-width="${r(0.05 * s)}" fill="none" stroke-linecap="round"/>`;
    // near ear: big leaf, pale inside; swings back when it runs and up when alarmed
    o += k.ear('leaf', [0.1 * s, -0.27 * s], 0.58 * s, -38 - p.ear * 0.9, C.coat, C.inner);
    return o;
  }
  const headFar = (p, B, C, k) => k.ear('leaf', [0.04 * B.head, -0.27 * B.head], 0.55 * B.head, -55 - p.earFar * 0.9, C.coatDark);
  function marks(p, B, C, k) {   // white throat patch and the white rump under the tail
    return k.blob([k.at(1, 0.3, -0.05), k.at(1, 0.38, -0.25), k.at(1, 0.2, -0.38), k.at(0.95, 0.1, -0.2)], C.white) +
      k.blob([k.at(0, -0.38, 0.12), k.at(0, -0.3, 0.32), k.at(0.06, 0, 0.3), k.at(0.08, 0, -0.05), k.at(0, -0.1, -0.2)], p.flag > 0.5 ? C.white : C.coat);
  }

  const deer = Q.make({
    name: 'deer', seed: 5, voice: 'bark', wag: false, stretch: false, flag: true, tailRun: 10,
    body: { length: 112, chest: 50, leg: 88, head: 44, neck: 66, tail: 16, ear: 'leaf', tuck: 0.4, thick: 0.9, paw: 1,
      tailWidth: [0.34, 0.2], tailCarry: -40, neckAngle: 62, headAngle: -18, neckThick: 1.05,
      foot: 'hoof', mass: 70, trotAt: 4, canterAt: 8, gallopAt: 12, gallop: 'transverse', bound: true, flee: 'bound',
      antlers: { points: 4, size: 1.15 } },
    palette: C, head, headFar, marks,
  });
  (g.CharPuppets = g.CharPuppets || {}).deer = deer;
})(typeof globalThis !== 'undefined' ? globalThis : this);
