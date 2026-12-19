// puppets/snake.js - Sable, a sand-coloured ground snake with chocolate saddles, a dark cap and a cream belly.
// Built on src/serpent.js (CharSerpent): body numbers + a palette + a band pattern. See docs/ANIMALS-OTHER.md.
//   puppet Sable = snake at 200
//   0.0 Sable: slither(to=700)    +0 Sable: coil()    +0 Sable: rear()    +0 Sable: flick()    Sable: strike(at=Frog)
// States: rest slither coil rear flick strike look.
(function (g) {
  'use strict';
  const S = g.CharSerpent;
  if (!S) return;   // needs src/serpent.js loaded first
  (g.CharPuppets = g.CharPuppets || {}).snake = S.make({
    name: 'snake',
    body: { length: 260, thick: 16, head: 23, headWidth: 13, neck: 0.6, taper: 0.42, wave: 0.42, sway: 0.055, rear: 0.42 },
    palette: { body: '#c7a565', bodyDark: '#93773f', band: '#5b3b25', belly: '#f1e4c0', bellyDark: '#cdb98d',
      eye: '#e0a92a', pupil: '#17110c', tongue: '#cf2f3d', mouth: '#ecaaa6', mouthDark: '#7a4a2c' },
    pattern: { every: 0.08, width: 0.45, from: 0.14, depth: 0.6, head: true },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
