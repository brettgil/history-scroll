// Blink (Malcolm Gladwell, 2005): original flat geometric art, no text.
// Palette: graphite, near black, electric lemon, cool cyan, slate.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#2a2d34', '#08090b', '#f2e14c', '#4cc9e8', '#59606e'],
  art: {
    // a marble block cut into thin slices, one slice lit
    kouros: ([, , m, a, s]) => { let o = circ(450, 760, 420, a, .06);
      o += circ(450, 420, 95, '#d9d6cc') + `<path d="M330 560 Q450 520 570 560 L540 880 L520 1230 L465 1230 L450 930 L435 1230 L380 1230 L360 880Z" fill="#d9d6cc"/>`;
      for (let y = 340; y < 1230; y += 74) o += rect(150, y, 600, 16, '#1b1d22');
      o += rect(130, 700, 640, 58, m, .85, 6) + rect(250, 1245, 400, 60, s, 1, 8);
      return o; },
    // a small bright mind above the waterline, a large network below
    priming: ([, , m, a, s]) => { let o = '';
      o += circ(450, 440, 110, m) + circ(450, 440, 190, m, .12);
      o += `<line x1="60" y1="640" x2="840" y2="640" stroke="${a}" stroke-width="10"/>`;
      const p = [[450, 640], [250, 800], [650, 790], [140, 1000], [370, 960], [560, 990], [770, 970], [240, 1180], [460, 1150], [680, 1190], [360, 1350], [580, 1340]];
      [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [4, 7], [4, 8], [5, 8], [5, 9], [6, 9], [7, 10], [8, 10], [8, 11], [9, 11], [4, 5]].forEach(([i, j]) => o += `<line x1="${p[i][0]}" y1="${p[i][1]}" x2="${p[j][0]}" y2="${p[j][1]}" stroke="${s}" stroke-width="8"/>`);
      p.slice(1).forEach(([x, y], i) => o += circ(x, y, 28 + (i % 3) * 9, i % 4 === 1 ? a : s));
      return o; },
    // a tall imposing outline casting a shape much smaller than it looks
    harding: ([, , m, a, s]) => { let o = '';
      o += `<polygon points="250,0 650,0 790,1220 110,1220" fill="${m}" opacity=".1"/>`;
      o += `<circle cx="450" cy="420" r="130" fill="none" stroke="${m}" stroke-width="18"/><path d="M210 1220 Q230 590 450 590 Q670 590 690 1220" fill="none" stroke="${m}" stroke-width="18"/>`;
      o += circ(450, 920, 60, a) + `<path d="M350 1220 Q360 1000 450 1000 Q540 1000 550 1220Z" fill="${a}"/>`;
      o += rect(70, 1220, 760, 28, s, 1, 14);
      for (let i = 0; i < 6; i++) o += rect(150 + i * 110, 1300, 50, 50 + (i * 47) % 90, s, .8, 8);
      return o; },
    // a cloud of clutter funneling down to three clear signals
    triage: ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 90; i++) o += circ(110 + (i * 211) % 690, 250 + (i * 137) % 420, 8 + (i % 4) * 4, i % 9 ? s : a, .9);
      o += `<polygon points="100,720 800,720 540,1030 360,1030" fill="${s}" opacity=".55"/>`;
      [270, 450, 630].forEach(x => o += circ(x, 1190, 75, m) + circ(x, 1190, 108, m, .14));
      o += `<polyline points="90,1390 320,1390 370,1330 430,1450 490,1350 530,1390 810,1390" fill="none" stroke="${a}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>`;
      return o; },
  },
};
