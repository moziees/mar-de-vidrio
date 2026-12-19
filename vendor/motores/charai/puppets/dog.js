// puppets/dog.js - Biscuit-type medium dog: tan coat, white blaze and socks, dark folded ears, teal collar.
// Built on src/quad.js (CharQuad): body numbers + a drawn head. Format and states: docs/ANIMALS.md.
//   puppet Rex = dog at 300
//   2.0 Rex: trot(to=900)     +0 Rex: sit(wag=1)     Rex: look(at=Kai)     Rex: bark(times=2)
// States: stand walk trot gallop sit lie getup sniff look bark shake wag stretch (and turn).
(function (g) {
  'use strict';
  const Q = g.CharQuad;
  if (!Q) return;   // needs src/quad.js loaded first
  const C = { coat: '#c8894a', coatDark: '#9c6532', white: '#f4ead9', whiteDark: '#d3c3aa', ear: '#6e4327', earDark: '#4e2d18',
    nose: '#2a1d17', eye: '#211712', mouth: '#7a2b2b', tongue: '#e37b84', collar: '#2f8a92', tag: '#e8b84a',
    paw: '#f4ead9', pawDark: '#d3c3aa', tailTip: '#f4ead9' };

  function head(p, B, C, k) {
    const s = B.head, r = k.r1;
    const ja = 30 * p.jaw;                        // lower jaw drop, degrees
    let o = '';
    // lower jaw hinged under the eye
    const hinge = [0.42 * s, 0.12 * s];
    o += `<g transform="rotate(${r(ja)} ${r(hinge[0])} ${r(hinge[1])})">` +
      (p.jaw > 0.05 ? `<path d="M${r(0.42 * s)} ${r(0.05 * s)}L${r(0.98 * s)} ${r(0.05 * s)}L${r(0.92 * s)} ${r(0.16 * s)}L${r(0.45 * s)} ${r(0.2 * s)}Z" fill="${C.mouth}"/>` : '') +
      (p.tongue > 0.05 ? `<path d="M${r(0.6 * s)} ${r(0.13 * s)}C${r(0.8 * s)} ${r(0.12 * s)} ${r(0.92 * s)} ${r((0.2 + 0.25 * p.tongue) * s)} ${r(0.82 * s)} ${r((0.26 + 0.25 * p.tongue) * s)}C${r(0.72 * s)} ${r((0.3 + 0.2 * p.tongue) * s)} ${r(0.62 * s)} ${r(0.22 * s)} ${r(0.6 * s)} ${r(0.13 * s)}Z" fill="${C.tongue}"/>` : '') +
      `<path d="M${r(0.36 * s)} ${r(0.08 * s)}C${r(0.6 * s)} ${r(0.14 * s)} ${r(0.82 * s)} ${r(0.12 * s)} ${r(0.92 * s)} ${r(0.12 * s)}C${r(0.92 * s)} ${r(0.2 * s)} ${r(0.7 * s)} ${r(0.26 * s)} ${r(0.42 * s)} ${r(0.24 * s)}Z" fill="${C.white}"/></g>`;
    // skull and muzzle
    o += k.blob([[-0.12 * s, -0.05 * s], [0.08 * s, -0.36 * s], [0.42 * s, -0.4 * s], [0.62 * s, -0.24 * s], [0.98 * s, -0.16 * s],
      [1.04 * s, 0.0], [0.9 * s, 0.1 * s], [0.45 * s, 0.14 * s], [0.08 * s, 0.22 * s]], C.coat);
    // white blaze down the face and the muzzle
    o += k.blob([[0.5 * s, -0.36 * s], [0.62 * s, -0.22 * s], [0.98 * s, -0.15 * s], [1.03 * s, 0.0], [0.9 * s, 0.1 * s], [0.6 * s, 0.1 * s], [0.52 * s, -0.12 * s]], C.white);
    // nose
    o += k.ell([0.99 * s, -0.1 * s], 0.085 * s, 0.07 * s, -10, C.nose);
    // eye: a soft dark eye with a light; closes as a line
    const ex = 0.46 * s, ey = -0.2 * s;
    const shut = Math.max(p.blink, p.squint || 0);
    if (shut > 0.5) o += `<path d="M${r(ex - 0.06 * s)} ${r(ey + 0.01 * s)}Q${r(ex)} ${r(ey + 0.05 * s)} ${r(ex + 0.06 * s)} ${r(ey + 0.01 * s)}" stroke="${C.eye}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    else o += `<circle cx="${r(ex)}" cy="${r(ey + (p.eye || 0) * -0.02 * s)}" r="${r(0.055 * s)}" fill="${C.eye}"/><circle cx="${r(ex + 0.02 * s)}" cy="${r(ey - 0.025 * s)}" r="${r(0.018 * s)}" fill="#fff"/>` +
      `<path d="M${r(ex - 0.08 * s)} ${r(ey - 0.09 * s)}Q${r(ex)} ${r(ey - 0.13 * s)} ${r(ex + 0.07 * s)} ${r(ey - 0.08 * s)}" stroke="${C.coatDark}" stroke-width="${r(0.03 * s)}" fill="none" stroke-linecap="round"/>`;
    // near ear: a folded flap that swings on its spring
    o += k.ear('drop', [0.1 * s, -0.3 * s], 0.5 * s, -18 - p.ear * 0.9, C.ear);
    return o;
  }
  // far ear, drawn behind the head in the darker tone
  const headFar = (p, B, C, k) => k.ear('drop', [0.16 * B.head, -0.34 * B.head], 0.46 * B.head, -40 - p.earFar * 0.9, C.earDark);
  function marks(p, B, C, k) {   // white chest blaze
    return k.blob([k.at(1, 0.4, 0.12), k.at(1, 0.36, -0.28), k.at(1, 0.05, -0.48), k.at(0.86, 0, -0.44), k.at(0.92, 0.05, -0.05)], C.white);
  }
  function collar(p, B, C, k, N0, N1) {
    const q = [k.lerp(N0[0], N1[0], 0.55), k.lerp(N0[1], N1[1], 0.55)], d = [N1[0] - N0[0], N1[1] - N0[1]], l = Math.hypot(d[0], d[1]) || 1;
    const nx = -d[1] / l, ny = d[0] / l, w = 0.3 * B.chest;
    const a = [q[0] + nx * w, q[1] + ny * w], b = [q[0] - nx * w, q[1] - ny * w];
    return k.limb(a, b, 0.11 * B.chest, 0.11 * B.chest, C.collar) + `<circle cx="${k.r1(a[0] + 2)}" cy="${k.r1(a[1] + 0.09 * B.chest)}" r="${k.r1(0.07 * B.chest)}" fill="${C.tag}"/>`;
  }

  const dog = Q.make({
    name: 'dog', seed: 3, voice: 'bark', pant: true,
    body: { length: 112, chest: 46, leg: 64, head: 42, neck: 44, tail: 56, ear: 'drop', tuck: 0.6, thick: 1, paw: 1,
      tailWidth: [0.26, 0.1], tailCarry: 18, neckAngle: 50, headAngle: -10, gallop: true, trotAt: 4.6, gallopAt: 11 },
    palette: C, head, headFar, marks, collar,
  });
  (g.CharPuppets = g.CharPuppets || {}).dog = dog;
})(typeof globalThis !== 'undefined' ? globalThis : this);
