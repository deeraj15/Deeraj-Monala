// Axonometric illustrations. Coordinates are [east, south, elevation] in drawing units.
(() => {
  const ink = '#1a211d',
    paper = '#edebe2',
    stone = '#c8c9be',
    lime = '#c9f26d',
    copper = '#b36242';
  const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const point = ([x, y, z = 0]) =>
    [(330 + x - y).toFixed(1), (288 + 0.438 * (x + y) - z).toFixed(1)].join(',');
  const face = (points, color, stroke = ink, width = 0.85) =>
    '<polygon points="' +
    points.map(point).join(' ') +
    '" fill="' +
    color +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '"/>';
  const line = (a, b, color = ink, width = 0.65) =>
    '<path d="M' + point(a) + 'L' + point(b) + '" stroke="' + color + '" stroke-width="' + width + '"/>';
  function tile(x, y, z, w, d, color, stroke, width) {
    return face(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      color,
      stroke,
      width,
    );
  }
  function box(x, y, z, w, d, h, top = paper, left = stone, right = ink, pen = ink) {
    return (
      face(
        [
          [x, y + d, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ],
        left,
        pen,
      ) +
      face(
        [
          [x + w, y, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x + w, y, z + h],
        ],
        right,
        pen,
      ) +
      tile(x, y, z + h, w, d, top, pen)
    );
  }
  const group = (attr, contents) => '<g ' + attr + '>' + contents + '</g>';
  const shadow = (x, y, w, d) =>
    face(
      [
        [x + w, y],
        [x + w + 76, y + 23],
        [x + w + 76, y + d + 23],
        [x + w, y + d],
      ],
      '#2228202b',
      'none',
    );
  const plus = (x, y) => '<path d="M' + (x - 6) + ' ' + y + 'h12m-6 -6v12" stroke="' + ink + '"/>';
  function tower(x, y, z, w, d, floors, pitch, style) {
    const height = floors * pitch;
    const pale = style === 'light';
    let result = box(x, y, z, w, d, height, paper, pale ? '#a3a799' : '#383f38', '#1d241e');
    // Continuous mullions, floor edges and sun shades.
    for (let i = 2; i < w; i += 4)
      result += line(
        [x + i, y + d, z],
        [x + i, y + d, z + height],
        pale ? '#f1f1e8' : '#91978d',
        pale ? 1.8 : 1,
      );
    for (let i = 2; i < d; i += 4)
      result += line([x + w, y + i, z], [x + w, y + i, z + height], '#74796e', 0.92);
    for (let i = 0; i < floors; i++) {
      const k = z + i * pitch;
      if (style === 'slab' || i % 4 === 0) {
        result +=
          face(
            [
              [x - 3, y + d + 3, k],
              [x + w + 3, y + d + 3, k],
              [x + w + 3, y + d + 3, k + 3],
              [x - 3, y + d + 3, k + 3],
            ],
            paper,
          ) +
          face(
            [
              [x + w + 3, y - 3, k],
              [x + w + 3, y + d + 3, k],
              [x + w + 3, y + d + 3, k + 3],
              [x + w + 3, y - 3, k + 3],
            ],
            '#afb4aa',
          );
      } else {
        result +=
          line([x, y + d, k], [x + w, y + d, k], ink, 1.55) +
          line([x + w, y, k], [x + w, y + d, k], '#aaa99b', 0.9);
      }
    }
    result += box(x - 3, y - 3, z + height, w + 6, d + 6, 3, paper, paper, '#83877d');
    result += tile(x + 3, y + 3, z + height + 3, w - 6, d - 6, '#dadbd0');
    result += seq(8, (i) =>
      line(
        [x + 5, y + 5 + (i * (d - 10)) / 8, z + height + 3],
        [x + w - 5, y + 5 + (i * (d - 10)) / 8, z + height + 3],
        '#8e9488',
        0.48,
      ),
    );
    return result;
  }
  const hero = document.querySelector('#structure');
  const grid = seq(28, (i) => {
    const k = (i - 5) * 20;
    return line([-160, k], [570, k], '#585d53', 0.55) + line([k, -160], [k, 570], '#585d53', 0.55);
  });
  const guides =
    group(
      'opacity=".48" stroke-dasharray="3 5"',
      seq(8, (i) => line([15 + i * 43, 85, -118], [15 + i * 43, 85, 416], ink, 0.65)),
    ) +
    group(
      'class="diagonals" opacity=".65"',
      line([-90, 189, 175], [429, 189, 175]) +
        line([258, -44, 303], [258, 366, 303]) +
        line([258, 16, -8], [258, 16, 368]) +
        line([135, 143, -122], [135, 143, 390]) +
        line([29, 189, -45], [29, 189, 252]) +
        line([119, 189, -80], [119, 189, 238]) +
        line([308, 127, -74], [308, 127, 247]) +
        line([130, 265, -68], [130, 265, 182]),
    );
  const registration =
    plus(60, 105) +
    plus(608, 68) +
    plus(68, 470) +
    plus(610, 496) +
    '<path d="M59 114v344M610 105v380" stroke="#696e63" stroke-width=".6" stroke-dasharray="2 6"/>';
  const ground =
    tile(0, 0, 0, 306, 280, '#d5d6ca70', '#50584b') +
    tile(12, 10, 1, 267, 243, '#deded4a0') +
    shadow(15, 82, 97, 107) +
    shadow(146, 25, 112, 121) +
    box(25, 30, 0, 250, 198, 8) +
    box(9, 118, 0, 94, 100, 10) +
    box(94, 205, 0, 180, 60, 12) +
    box(282, 107, 0, 26, 119, 7) +
    seq(7, (i) => line([130, 272 + i * 2, 1], [246, 272 + i * 2, 1]));
  const skyline =
    tower(32, 46, 8, 66, 52, 8, 11, 'dark') +
    tower(146, 25, 8, 112, 121, 12, 11, 'light') +
    box(145, 24, 143, 114, 123, 17, lime, '#c1ed68', '#9bb858') +
    tower(160, 25, 160, 98, 104, 13, 10, 'dark') +
    box(172, 44, 293, 44, 51, 13) +
    box(174, 56, 306, 10, 15, 8) +
    line([180, 62, 314], [180, 62, 354], ink, 1.25) +
    line([191, 72, 306], [191, 72, 331], ink, 1) +
    tower(19, 96, 11, 100, 93, 12, 12, 'slab') +
    box(44, 113, 158, 37, 36, 12) +
    tower(262, 65, 8, 48, 62, 10, 9, 'dark') +
    tower(213, 152, 9, 72, 67, 7, 12, 'light') +
    tower(121, 185, 12, 74, 69, 5, 12, 'dark') +
    box(117, 181, 75, 82, 77, 5, lime, '#afd169', '#729047') +
    box(139, 196, 80, 21, 29, 9) +
    box(14, 213, 0, 33, 43, 14) +
    box(284, 222, 0, 30, 17, 21);
  const sheet =
    group(
      'fill="none" stroke-dasharray="4 4" opacity=".65"',
      tile(156, 21, 326, 106, 112, 'none') +
        line([156, 133, 293], [156, 133, 326]) +
        line([262, 21, 293], [262, 21, 326]) +
        line([262, 133, 293], [262, 133, 326]) +
        line([156, 21, 293], [156, 21, 326]),
    ) + tile(156, 21, 326, 106, 112, '#bfef6440', '#535e3e');
  const path =
    'M25 421 79 373 116 385 149 330 195 346 247 266 276 281 315 224 365 253 399 203 445 219 491 153 531 168 572 108 596 118 644 53';
  const trace =
    '<path d="' +
    path +
    '" fill="none" stroke="#faf0d9" stroke-width="5" opacity=".8"/><path class="trace" pathLength="1" d="' +
    path +
    '" fill="none" stroke="' +
    copper +
    '" stroke-width="3.4"/>' +
    [
      [25, 421],
      [149, 330],
      [247, 266],
      [365, 253],
      [491, 153],
      [644, 53],
    ]
      .map(
        ([x, y]) =>
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="4.8" stroke-width="2.5" stroke="' +
          copper +
          '" fill="' +
          paper +
          '"/>',
      )
      .join('') +
    '<circle cx="644" cy="53" r="10" fill="none" stroke="' +
    copper +
    '"/>';
  const signals = seq(41, (i) => {
    const x = 39 + i * 14.6,
      y = 432 - 8.45 * i + 28 * Math.sin(i * 0.68) + 12 * Math.sin(i * 2.2);
    const h = 12 + ((i * 37) % 53);
    return (
      '<path stroke="#353931" d="M' +
      x +
      ' ' +
      (y - 19) +
      'v' +
      (h + 40) +
      '"/><rect x="' +
      (x - 4) +
      '" y="' +
      y +
      '" width="8" height="' +
      h +
      '" fill="' +
      (i % 3 ? ink : paper) +
      '" stroke="' +
      ink +
      '"/>'
    );
  });
  hero.innerHTML =
    group('class="gridlines" opacity=".28"', grid) +
    guides +
    registration +
    group('class="bars"', signals) +
    group('class="buildings"', ground + skyline + sheet) +
    group('class="trend"', trace);

  // A concept drawing, independent of the client's original site plan.
  const map = document.querySelector('#district');
  function tree(x, y) {
    const [cx, cy] = point([x, y, 10]).split(',');
    return (
      '<g transform="translate(' +
      cx +
      ',' +
      cy +
      ')"><ellipse cy="10" cx="5" rx="10" ry="3.5" fill="#6f7f53" opacity=".4"/><path d="M0 1v10" stroke="#202a20" stroke-width="1.6"/><ellipse cy="-4" rx="5.8" ry="9.3" fill="#92a569" stroke="#33432f"/><path d="M0 4v-11" stroke="#384935"/></g>'
    );
  }
  function villa(x, y, high) {
    const h = high ? 24 : 13;
    return (
      box(x, y, 0, 34, 28, h, '#f6f0df', '#dbd7c9', '#555c54') +
      box(x - 2, y - 2, h, 38, 32, 2) +
      box(x + 4, y + 2, h + 2, 18, 13, 4) +
      seq(4, (i) => line([x + 5 + i * 7, y + 28, 2], [x + 5 + i * 7, y + 28, h - 3], ink, 3.9)) +
      tree(x - 7, y + 23)
    );
  }
  let plan = tile(-420, -420, -1, 1020, 1020, '#8a9375');
  for (let i = -4; i < 6; i++) {
    const k = i * 120;
    plan +=
      tile(-520, k - 17, 0, 1210, 20, '#595f55', 'none') +
      tile(k - 17, -520, 0, 20, 1210, '#595f55', 'none');
    plan += line([-520, k - 7], [695, k - 7], '#c0c0a2') + line([k - 7, -520], [k - 7, 695], '#c0c0a2');
  }
  for (let i = -3; i <= 4; i++)
    for (let j = -3; j <= 4; j++) {
      if (i + j < -3 || i + j > 4 || Math.abs(i - j) > 4) continue;
      const x = i * 120,
        y = j * 120;
      plan += tile(x + 6, y + 6, 0, 94, 94, '#bec498', '#536452');
      if (i === 1 && j === 0) {
        plan +=
          tile(x + 22, y + 15, 1, 47, 54, '#f6efdb') +
          tile(x + 26, y + 19, 1, 39, 46, '#7ca39b') +
          seq(6, (k) => tree(x + 14 + k * 15, y + 86)) +
          box(x + 72, y + 15, 1, 20, 60, 16);
      } else {
        plan +=
          villa(x + 16, y + 14, (i + j) % 2) +
          villa(x + 61, y + 14, i % 2) +
          villa(x + 16, y + 63, j % 2) +
          villa(x + 61, y + 63, (j + i) % 2) +
          tree(x + 44, y + 53);
      }
    }
  map.innerHTML =
    plan +
    '<path d="M-100 445 330 282 444 332 820 168" stroke="#caee72" stroke-width="3" fill="none" stroke-dasharray="8 4"/>';
})();
