// puppets/cat.js - a grey tabby with white socks and bib, green eyes and a long ringed tail.
// Built on src/quad.js (CharQuad): body numbers + a drawn head. Format and states: docs/ANIMALS.md.
//   puppet Mog = cat at 300
//   1.0 Mog: walk(to=700)     +0 Mog: stretch()     +0 Mog: sit()     Mog: meow(times=1)
// States: stand walk trot sit lie getup sniff look meow shake stretch (and turn). sit curls the tail round the paws.
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/quad.js loaded first
  const C = { coat: '#8d929c', coatDark: '#686d78', stripe: '#5d626d', white: '#f2eee6', whiteDark: '#cdc8bd',
    nose: '#d98a93', eye: '#a6c84f', pupil: '#1c1d1a', inner: '#d9a3a6', mouth: '#7a3036', whisker: '#f7f4ee',
    paw: '#f2eee6', pawDark: '#cdc8bd', tailTip: '#5d626d' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    let o = '';
    // far ear first (behind the skull), then the skull
    o += k.ear('prick', [0.08 * s, -0.36 * s], 0.5 * s, -14 - p.earFar * 0.8, C.coatDark);
    const ja = 26 * p.jaw, hinge = [0.32 * s, 0.14 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.36 * s)} ${r(0.1 * s)}L${r(0.82 * s)} ${r(0.1 * s)}L${r(0.74 * s)} ${r(0.2 * s)}L${r(0.4 * s)} ${r(0.22 * s)}Z" fill="${C.mouth}"/>` : '') +
      `<path d="M${r(0.3 * s)} ${r(0.12 * s)}C${r(0.5 * s)} ${r(0.18 * s)} ${r(0.66 * s)} ${r(0.16 * s)} ${r(0.76 * s)} ${r(0.16 * s)}C${r(0.72 * s)} ${r(0.26 * s)} ${r(0.5 * s)} ${r(0.3 * s)} ${r(0.34 * s)} ${r(0.26 * s)}Z" fill="${C.white}"/></g>`;
    o += k.blob([[-0.08 * s, 0.02 * s], [0.02 * s, -0.3 * s], [0.34 * s, -0.42 * s], [0.62 * s, -0.3 * s], [0.8 * s, -0.08 * s],
      [0.84 * s, 0.06 * s], [0.66 * s, 0.17 * s], [0.3 * s, 0.24 * s], [0.04 * s, 0.2 * s]], C.coat);
    // tabby stripes on the forehead, white muzzle and cheek
    o += `<path d="M${r(0.3 * s)} ${r(-0.4 * s)}L${r(0.34 * s)} ${r(-0.27 * s)}M${r(0.42 * s)} ${r(-0.39 * s)}L${r(0.44 * s)} ${r(-0.27 * s)}M${r(0.2 * s)} ${r(-0.36 * s)}L${r(0.25 * s)} ${r(-0.25 * s)}M${r(0.06 * s)} ${r(-0.05 * s)}L${r(0.2 * s)} ${r(-0.02 * s)}M${r(0.08 * s)} ${r(0.06 * s)}L${r(0.2 * s)} ${r(0.05 * s)}" stroke="${C.stripe}" stroke-width="${r(0.045 * s)}" stroke-linecap="round" fill="none"/>`;
    o += k.blob([[0.6 * s, -0.12 * s], [0.84 * s, -0.04 * s], [0.84 * s, 0.07 * s], [0.68 * s, 0.17 * s], [0.48 * s, 0.14 * s], [0.5 * s, 0.0]], C.white);
    o += `<path d="M${r(0.8 * s)} ${r(-0.07 * s)}L${r(0.87 * s)} ${r(-0.05 * s)}L${r(0.82 * s)} ${r(0.02 * s)}Z" fill="${C.nose}"/>`;
    // eye: almond, green, slit pupil; shut = a curve
    const ex = 0.55 * s, ey = -0.17 * s, shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.5) o += `<path d="M${r(ex - 0.08 * s)} ${r(ey)}Q${r(ex)} ${r(ey + 0.05 * s)} ${r(ex + 0.08 * s)} ${r(ey - 0.01 * s)}" stroke="${C.pupil}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += `<path d="M${r(ex - 0.09 * s)} ${r(ey)}Q${r(ex)} ${r(ey - 0.1 * s)} ${r(ex + 0.09 * s)} ${r(ey - 0.02 * s)}Q${r(ex)} ${r(ey + 0.08 * s)} ${r(ex - 0.09 * s)} ${r(ey)}Z" fill="${C.eye}"/>` +
      `<ellipse cx="${r(ex + 0.01 * s)}" cy="${r(ey - 0.01 * s + (p.eye || 0) * -0.02 * s)}" rx="${r(0.018 * s)}" ry="${r(0.05 * s)}" fill="${C.pupil}"/>`;
    // whiskers
    o += `<path d="M${r(0.72 * s)} ${r(0.06 * s)}L${r(1.12 * s)} ${r(-0.02 * s)}M${r(0.72 * s)} ${r(0.08 * s)}L${r(1.1 * s)} ${r(0.12 * s)}M${r(0.7 * s)} ${r(0.1 * s)}L${r(1.02 * s)} ${r(0.22 * s)}" stroke="${C.whisker}" stroke-width="${r(0.018 * s)}" stroke-linecap="round" opacity="0.9"/>`;
    // near ear
    o += k.ear('prick', [0.26 * s, -0.38 * s], 0.52 * s, -6 - p.ear * 0.8, C.coat, C.inner);
    return o;
  }
  function marks(p, B, C, k) {   // white bib and tabby stripes over the back
    let o = k.blob([k.at(1, 0.42, 0.05), k.at(1, 0.36, -0.3), k.at(1, 0.05, -0.48), k.at(0.88, 0, -0.42), k.at(0.94, 0.08, -0.05)], C.white);
    for (const s of [0.12, 0.3, 0.48, 0.66]) {
      const a = k.at(s, 0, 0.47), b = k.at(s - 0.04, 0, 0.12), m = k.at(s + 0.03, 0, 0.3);
      o += `<path d="M${k.P2(a)}Q${k.P2(m)} ${k.P2(b)}" stroke="${C.stripe}" stroke-width="${k.r1(0.1 * B.chest)}" stroke-linecap="round" fill="none"/>`;
    }
    return o;
  }

  const cat = Q.make({
    name: 'cat', seed: 7, voice: 'meow', curl: true, wag: false, tailRun: 4,
    body: { length: 72, chest: 31, leg: 33, head: 32, neck: 16, tail: 68, ear: 'prick', tuck: 0.35, thick: 1.15, paw: 1,
      tailWidth: [0.34, 0.24], tailCarry: 40, neckAngle: 38, headAngle: -6, gallop: false, trotAt: 5.2, ramp: 0.4, hunter: true },
    palette: C, head, marks,
  });
  (g.CharPuppets = g.CharPuppets || {}).cat = cat;
})(typeof globalThis !== 'undefined' ? globalThis : this);
