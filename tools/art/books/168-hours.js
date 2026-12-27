// 168 Hours (Laura Vanderkam, 2010): original flat geometric art, no text.
// Palette: deep teal-black, warm white, lemon, coral.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
// 7 columns (days) x 24 rows (hours) = 168 cells
const grid = (fill) => { let o = ''; for (let d = 0; d < 7; d++) for (let h = 0; h < 24; h++) { const [f, op] = fill(d, h); o += rect(128 + d * 94, 250 + h * 43, 80, 33, f, op, 7); } return o; };
module.exports = {
  palette: ['#063a44', '#010f13', '#f7f1df', '#ffd23f', '#ff6f59'],
  art: {
    // a week of hours, logged cell by cell down to a cursor
    'log': ([, , m, a, s]) => grid((d, h) => {
      const done = d < 3 || (d === 3 && h < 13);
      if (d === 3 && h === 13) return [m, 1];
      if (!done) return [m, .09];
      return h < 7 || h > 22 ? [m, .28] : (h < 16 && d < 5 ? [a, .9] : [s, .9]); }),
    // three large stones held, many small ones pushed aside
    'core': ([, , m, a, s]) => { let o = circ(450, 660, 330, m, .06);
      o += circ(450, 500, 165, a) + circ(300, 800, 140, s) + circ(610, 800, 140, m);
      for (let i = 0; i < 24; i++) { const x = 100 + (i % 8) * 100, y = 1160 + Math.floor(i / 8) * 80; o += circ(x, y, 18 - Math.floor(i / 8) * 4, m, .45 - Math.floor(i / 8) * .1); }
      o += rect(110, 1050, 680, 14, m, .5, 7);
      return o; },
    // one tall heavy block of chores shrinking, the freed space filled with a bright disc
    'rest': ([, , m, a, s]) => { let o = '';
      [[560, 0], [420, 1], [280, 2], [140, 3]].forEach(([h, i]) => o += rect(110 + i * 180, 1220 - h, 140, h, s, 1 - i * .16, 20));
      o += circ(600, 500, 150, a) + circ(600, 500, 230, a, .14) + circ(600, 500, 310, a, .07);
      o += rect(90, 1250, 720, 18, m, .8, 9);
      return o; },
    // the week seen whole: the same grid with a few planned blocks moved around
    'week': ([, , m, a, s]) => { const on = { '0-3': a, '1-3': a, '3-3': a, '4-13': s, '2-17': s, '5-9': m, '6-9': m, '5-10': m, '6-10': m };
      const set = {}; [[0, 6, 2, a], [2, 6, 2, a], [4, 6, 2, a], [1, 11, 5, s], [3, 13, 5, s], [5, 9, 6, m], [6, 14, 4, a], [0, 17, 3, s]].forEach(([d, h, n, f]) => { for (let k = 0; k < n; k++) set[`${d}-${h + k}`] = f; });
      return grid((d, h) => set[`${d}-${h}`] ? [set[`${d}-${h}`], 1] : [m, .1]); },
  },
};
