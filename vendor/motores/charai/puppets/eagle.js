// puppets/eagle.js - Kestrel-brown sea eagle: dark brown body and wings, cream head, neck ruff and tail, yellow beak and feet.
// Built on src/wing.js (CharWing): body numbers, a palette and a drawn head.
//   puppet Aru = eagle at 200
//   0.5 Aru: takeoff()   +0 Aru: fly(to=700, height=200)   +0 Aru: glide(to=1000)   +0 Aru: land(to=1150)
// States: perch takeoff fly glide land flap (and turn). docs/ANIMALS-MORE.md
(function (g) {
  'use strict';
  const W = g.CharWing;
  if (!W) return;   // needs src/wing.js loaded first
  const C = { body: '#6b4a2f', bodyDark: '#4f3521', head: '#efe3c6', headDark: '#cdbd99', flight: '#3f2d21', flightDark: '#2b1f17',
    tail: '#efe3c6', tailDark: '#cdbd99', beak: '#f0b63a', beakDark: '#c58f22', eye: '#f3c94c', pupil: '#1a1310', claw: '#2a2320' };
  // head space: origin at the neck, beak +x, y down
  function head(p, B, C, k) {
    const s = B.head, r = k.r1, X = q => [q[0] * s, q[1] * s];
    let o = k.blob([[-0.2, 0.1], [-0.1, -0.35], [0.3, -0.5], [0.7, -0.35], [0.85, 0.0], [0.6, 0.25], [0.1, 0.3]].map(X), C.head);
    // hooked beak: cere and upper mandible, the lower opens with p.beak
    o += `<g transform="rotate(${r(14 * (p.beak || 0))} ${r(0.7 * s)} ${r(0.05 * s)})"><path d="M${r(0.66 * s)} ${r(0.06 * s)}L${r(1.05 * s)} ${r(0.08 * s)}L${r(0.7 * s)} ${r(0.18 * s)}Z" fill="${C.beakDark}"/></g>`;
    o += `<path d="M${r(0.62 * s)} ${r(-0.22 * s)}Q${r(1.0 * s)} ${r(-0.26 * s)} ${r(1.16 * s)} ${r(0.0)}Q${r(1.2 * s)} ${r(0.18 * s)} ${r(1.08 * s)} ${r(0.22 * s)}Q${r(1.08 * s)} ${r(0.08 * s)} ${r(0.92 * s)} ${r(0.06 * s)}L${r(0.64 * s)} ${r(0.08 * s)}Z" fill="${C.beak}"/>`;
    // eye under a flat brow: the fierce raptor look
    const ex = 0.5 * s, ey = -0.16 * s;
    o += (p.blink || 0) > 0.5 ? `<path d="M${r(ex - 0.08 * s)} ${r(ey)}L${r(ex + 0.08 * s)} ${r(ey)}" stroke="${C.pupil}" stroke-width="${r(0.04 * s)}"/>`
      : `<circle cx="${r(ex)}" cy="${r(ey)}" r="${r(0.09 * s)}" fill="${C.eye}"/><circle cx="${r(ex + 0.02 * s)}" cy="${r(ey)}" r="${r(0.05 * s)}" fill="${C.pupil}"/>`;
    o += `<path d="M${r(0.3 * s)} ${r(-0.3 * s)}L${r(0.68 * s)} ${r(-0.27 * s)}" stroke="${C.headDark}" stroke-width="${r(0.07 * s)}" stroke-linecap="round"/>`;
    return o;
  }
  const eagle = W.make({ name: 'eagle', seed: 2, palette: C, head,
    body: { body: 66, depth: 30, head: 24, tail: 42, leg: 34, wing: [26, 34, 26], primary: 54, secondary: 34, cruise: 170 } });
  (g.CharPuppets = g.CharPuppets || {}).eagle = eagle;
})(typeof globalThis !== 'undefined' ? globalThis : this);
