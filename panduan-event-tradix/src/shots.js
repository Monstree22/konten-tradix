// The one take: [t, target (Vector3 | subject), dist, az, el, fov, offset?, {ease}?] and impact shakes [t, amp, decay].
// az 0 = camera on the +z side looking toward −z (cards read upright). Vertical frame, fov 50.
const R = { ease: 1 }, F = 50;
export const KEYS = [
  // fall onto the desk, land on beat; macro orbit round the first phone and the title tent
  [0.0, 'profTent', 1.9, .3, 1.2, F],
  [1.0, 'profTent', 1.0, .12, .8, F],
  [4.0, 'profTent', .95, .0, .78, F],
  [6.6, 'prof', .74, -.08, .86, F, null, R],
  // the stomp on the link, then whip after the hop to the sign-up phone, rise to read
  [8.5, 'prof', .72, -.1, .9, F, null, R],
  [9.0, 'daftar', .74, .05, 1.0, F],
  [10.95, 'daftar', .72, .08, 1.02, F, null, R],
  // verification
  [11.75, 'verif', .84, -.05, .88, F],
  [14.25, 'verif', .82, -.1, .92, F, null, R],
  // DM admin: rise to read the four accounts
  [15.0, 'admin', .78, .05, 1.08, F],
  [19.5, 'admin', .74, .08, 1.12, F, null, R],
  // breath: crane up over the route
  [20.4, 'vol', 1.5, .1, 1.1, F],
  // ride along the big hop, settle on the volume card
  [21.5, 'vol', .86, .05, .95, F],
  [26.5, 'vol', .84, .0, 1.0, F, null, R],
  // the prizes: slow half orbit
  [27.4, 'prize', 1.2, .3, .8, F],
  [31.5, 'prize', 1.18, .05, .86, F],
  [36.0, 'prize', 1.16, -.15, .9, F, null, R],
  // back to the volume card for $500,000
  [36.9, 'vol', .86, -.05, .98, F],
  [40.7, 'vol', .84, .0, 1.02, F, null, R],
  // breath: crane up to the three rules
  [42.6, 'rules', 2.0, .04, 1.1, F],
  [43.9, 'rules', 1.95, .03, 1.12, F, null, R],
  [44.4, 'r1', .62, .12, .78, F],
  [46.8, 'r1', .6, .1, .8, F, null, R],
  [47.3, 'r2', .6, .0, .86, F],
  [48.9, 'r2', .58, .0, .88, F, null, R],
  [49.4, 'r3', .6, -.1, .86, F],
  [54.4, 'r3', .58, -.12, .88, F, null, R],
  // pull back over the whole desk (curtain call), then settle on the title card
  [56.3, 'wide', 5.0, .04, 1.25, F],
  [57.9, 'wide', 5.05, .03, 1.26, F, null, R],
  [58.8, 'big', 1.9, .0, 1.2, F],
  [62.5, 'big', 1.85, .0, 1.22, F],
];
export const SHAKES = [[7.5, .002, 10], [32.0, .004, 9], [40.0, .004, 9], [46.0, .006, 8], [57.75, .003, 9]];
