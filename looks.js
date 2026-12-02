// How each cookie is drawn, free of DOM access. Like cookies.js, this is a plain
// script so that it works from file:// pages and can be imported by the tests.
//
// A look has SVG shapes as [tag, class, attributes], painted in order on a
// 60 x 80 canvas, and slots: the [x, y] centres of up to three toppings.
// Colours come from the classes in style.css.
globalThis.CookieLooks = (() => {
  const CENTRE = [30, 40];
  const LOW_ARC = [[30, 57], [16, 52], [44, 52]];

  const circle = (className, cx, cy, r) => ['circle', className, { cx, cy, r }];
  const path = (className, d) => ['path', className, { d }];
  const dots = (className, r, points) => points.map(([x, y]) => circle(className, x, y, r));

  function polar(radius, degrees) {
    const angle = degrees * Math.PI / 180;
    return [
      (CENTRE[0] + radius * Math.sin(angle)).toFixed(1),
      (CENTRE[1] - radius * Math.cos(angle)).toFixed(1),
    ].join(' ');
  }

  // One curved stripe of a peppermint pinwheel, 30 degrees wide at the rim.
  function swirl(start, radius) {
    const end = start + 30;
    return `M${CENTRE.join(' ')} Q${polar(radius * .6, start - 40)} ${polar(radius, start)} `
      + `A${radius} ${radius} 0 0 1 ${polar(radius, end)} Q${polar(radius * .6, end - 40)} ${CENTRE.join(' ')}Z`;
  }

  function star(outer, inner) {
    return `M${Array.from({ length: 10 }, (_, i) => polar(i % 2 ? inner : outer, i * 36)).join(' L')}Z`;
  }

  const LIMBS = 'M11 35 H49 M30 46 L19 69 M30 46 L41 69';
  const person = (name, head, torso) => [
    path(`${name}-limbs`, LIMBS),
    ['ellipse', name, { cx: 30, cy: 43, rx: torso, ry: torso + 1.5 }],
    circle(name, 30, 15, head),
  ];

  const LOOKS = {
    gingerbread: {
      shapes: [
        ...person('ginger-edge', 13, 13.5),
        ...person('ginger', 11, 11.5),
        ...dots('icing', 1.6, [[26, 13], [34, 13]]),
        path('icing-line', 'M25 18 Q30 23 35 18'),
        path('icing-line', 'M12 30 q-3 2.5 0 5 t0 5 M48 30 q3 2.5 0 5 t0 5'),
        path('icing-line', 'M15.6 64.7 Q19 64 20 67 T24.4 69.3 M44.4 64.7 Q41 64 40 67 T35.6 69.3'),
      ],
      slots: [[30, 44], [30, 33], [30, 55]],
    },
    'candy-cane': {
      shapes: [
        circle('chocolate', 30, 40, 28),
        circle('icing', 30, 40, 25),
        ...[0, 60, 120, 180, 240, 300].map(start => path('peppermint', swirl(start, 25))),
      ],
      slots: LOW_ARC,
    },
    shortbread: {
      shapes: [
        ['rect', 'pale-dough', { x: 4, y: 14, width: 52, height: 52, rx: 4 }],
        path('sugar-dust', 'M9 20 Q30 13 51 20 Q55 34 46 40 Q32 33 22 42 Q7 42 9 20Z'),
        ...dots('icing', 1.3, [[12, 48], [20, 48], [29, 43], [38, 46], [48, 46], [11, 60], [49, 60],
          [23, 62], [37, 62], [52, 53], [16, 26], [27, 22], [39, 27], [46, 23]]),
        ...dots('icing', .8, [[9, 54], [25, 53], [35, 53], [43, 62], [17, 63], [51, 40], [33, 31], [22, 34]]),
      ],
      slots: [[30, 56], [17, 56], [43, 56]],
    },
    'linzer-star': {
      shapes: [path('dough', star(29, 17)), circle('jam', 30, 40, 10)],
      slots: [[30, 40], [30, 24], [44, 47]],
    },
    sprinkle: {
      shapes: [
        circle('dough', 30, 40, 28),
        circle('pink-icing', 30, 40, 23),
        path('sprinkle-red', 'M18 30 l4 3 M38 27 l4 -2 M27 45 l5 1'),
        path('sprinkle-green', 'M28 24 l2 4 M43 36 l-2 4 M16 40 l4 -2'),
      ],
      slots: LOW_ARC,
    },
    snickerdoodle: {
      shapes: [
        circle('dough', 30, 40, 28),
        path('cinnamon-crack', 'M9 33 l9 4 5 -7 9 4 6 -8 10 3 M18 37 l3 8 10 0 5 -6 12 3 M32 34 l4 5'),
      ],
      slots: LOW_ARC,
    },
    oat: {
      shapes: [
        path('oat', 'M30 12 Q39 9 44 17 Q55 19 54 30 Q61 39 54 48 Q55 60 44 62 Q38 71 29 67 Q18 70 14 61 Q4 58 6 47 Q-1 38 7 30 Q7 19 17 17 Q22 10 30 12Z'),
        ...dots('chocolate', 3, [[20, 28], [35, 23], [44, 36], [29, 39], [14, 42]]),
        path('oat-flake', 'M27 29 l4 -2 M38 43 l4 2 M17 35 l4 1 M41 27 l3 2 M22 46 l4 -1'),
      ],
      slots: LOW_ARC,
    },
    meringue: {
      shapes: [
        path('meringue', 'M31 8 Q33 19 42 26 Q50 31 45 39 Q56 44 52 53 Q58 69 44 70 H16 Q2 69 8 53 Q4 44 15 39 Q10 31 19 26 Q29 19 31 8Z'),
        path('peppermint-line', 'M18 35 Q29 42 45 33 M11 50 Q28 58 51 46'),
      ],
      slots: [[30, 62], [17, 61], [43, 61]],
    },
    'kitchen-sink': {
      shapes: [
        path('dough', 'M20 14 Q32 7 43 15 Q57 20 54 34 Q60 48 50 57 Q42 70 28 65 Q12 67 8 54 Q0 43 7 32 Q7 19 20 14Z'),
        ...dots('chocolate', 2.5, [[18, 26], [44, 28], [47, 48]]),
        ...dots('jam', 3, [[31, 20], [14, 44], [34, 34]]),
        path('oat-flake', 'M22 36 l5 -2 M38 22 l4 3 M26 48 l5 1'),
      ],
      slots: LOW_ARC,
    },
  };

  return LOOKS;
})();
