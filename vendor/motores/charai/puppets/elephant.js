// puppets/elephant.js - Tembo-type savanna elephant: warm grey hide, big rose-lined ears, ivory tusks.
// Built on src/trunk.js (CharTrunk, which calls src/quad.js): body numbers, a palette and face marks.
//   puppet Tembo = elephant at 300
//   1.0 Tembo: walk(to=800)   +0 Tembo: flap(times=2)   +0 Tembo: trumpet()   Tembo: reach(at=400)
// States: stand walk charge look reach curl lift trumpet flap swing threat (and turn). docs/ANIMALS-MORE.md
(function (g) {
  'use strict';
  const T = g.CharTrunk;
  if (!T || !g.CharQuad) return;   // needs src/quad.js and src/trunk.js loaded first
  const C = { coat: '#948f97', coatDark: '#75707b', inner: '#c99ba1', innerDark: '#a97e85', tusk: '#f0e6cd', tuskDark: '#cfc2a2',
    nail: '#ddd5c6', eye: '#261c1b', mouth: '#a0565f', tuft: '#3b3436' };
  // a darker brow ridge and two cheek creases
  function face(p, B, C, k) {
    const s = k.s;
    return k.line([k.hp([0.2 * s, -0.3 * s]), k.hp([0.42 * s, -0.4 * s]), k.hp([0.66 * s, -0.3 * s])], 0.025 * s, C.coatDark) +
      k.line([k.hp([0.3 * s, 0.22 * s]), k.hp([0.42 * s, 0.3 * s])], 0.02 * s, C.coatDark);
  }
  const elephant = T.make({
    name: 'elephant', seed: 5, palette: C, face,
    body: { length: 190, chest: 125, leg: 135, head: 118, neck: 20, tail: 80, trunk: 1.6, tusk: 0.55, ear: 1.15, walk: 105, charge: 240 },
  });
  (g.CharPuppets = g.CharPuppets || {}).elephant = elephant;
})(typeof globalThis !== 'undefined' ? globalThis : this);
