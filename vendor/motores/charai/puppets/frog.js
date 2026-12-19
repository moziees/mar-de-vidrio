// puppets/frog.js - Fern, a leaf-green pond frog with olive blotches, a dark eye mask, a cream throat and gold eyes.
// Built on src/hopper.js (CharHopper): body numbers + a palette + spots. See docs/ANIMALS-OTHER.md.
//   puppet Fern = frog at 400
//   0.2 Fern: croak(times=2)    +0 Fern: hop(to=500)    +0 Fern: leap(to=800)    Fern: tongue(at=Fly)
// States: sit hop leap crawl croak tongue look (and turn).
(function (g) {
  'use strict';
  const H = g.CharHopper;
  if (!H) return;   // needs src/hopper.js loaded first
  (g.CharPuppets = g.CharPuppets || {}).frog = H.make({
    name: 'frog',
    body: { length: 50, thigh: 0.52, shin: 0.5, foot: 0.64, arm: 0.2, fore: 0.21, hand: 0.13, eye: 0.1, sitPitch: 24 },
    palette: { skin: '#79b34a', skinDark: '#548a31', spot: '#3c6527', belly: '#f1ead0', bellyDark: '#d2c79f',
      eye: '#e8b53a', pupil: '#1a1613', mask: '#3f5a26', tongue: '#ea7482', mouth: '#7a2e36' },
    // blotches on the back: [x, y, r] in body lengths (hip joint at 0, snout near x 0.88, back near y 0.24)
    spots: [[0.06, 0.15, 0.05], [0.24, 0.19, 0.05], [0.16, 0.06, 0.035], [0.4, 0.17, 0.032], [-0.06, 0.06, 0.03]],
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
