// Lean Out (Marissa Orr, 2019): original flat geometric art, no text.
// Palette: ink navy, pale sage, vermilion, muted teal.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#1f2740', '#080a14', '#dfe8d8', '#ff6a3d', '#4f8a7c'],
  art: {
    // equal requests, unequal doors: two identical dots, one door wide open, one barely ajar
    'ask': ([, , m, a, s]) => { let o = '';
      o += rect(120, 420, 280, 560, m, 1, 8) + rect(150, 450, 220, 530, '#ffd98a');
      o += rect(500, 420, 280, 560, m, 1, 8) + rect(530, 450, 220, 530, s) + rect(530, 450, 34, 530, '#ffd98a');
      o += `<polygon points="150,980 370,980 420,1180 100,1180" fill="#ffd98a" opacity=".7"/>`;
      o += circ(260, 1200, 70, a) + circ(640, 1200, 70, a);
      o += rect(60, 1290, 780, 18, m, 1, 9);
      return o; },
    // many different paths and peaks instead of one ladder
    'ladder': ([, , m, a, s]) => { let o = '';
      o += rect(150, 300, 22, 960, m) + rect(290, 300, 22, 960, m);
      for (let i = 0; i < 10; i++) o += rect(150, 340 + i * 94, 162, 18, m);
      o += circ(231, 280, 34, m, .45);
      [[560, 420, 90], [730, 640, 65], [510, 760, 70], [680, 960, 110], [520, 1120, 55]].forEach(([x, y, r], i) => {
        o += `<path d="M360 1270 Q${420 + i * 30} ${y + 160} ${x} ${y}" stroke="${s}" stroke-width="12" fill="none" stroke-linecap="round"/>` + circ(x, y, r, i % 2 ? s : a); });
      o += circ(360, 1270, 50, m);
      return o; },
    // a loud big shape in front, a solid smaller block of work hidden below the waterline
    'iceberg': ([, , m, a, s]) => { let o = '';
      o += rect(0, 760, 900, 840, s, .45);
      o += `<polygon points="450,520 540,760 360,760" fill="#ffd98a"/>`;
      o += `<polygon points="360,760 540,760 720,980 640,1270 450,1360 250,1240 180,960" fill="${m}"/>`;
      o += rect(0, 754, 900, 12, m, .8);
      o += circ(450, 420, 44, a);
      [90, 150, 210].forEach((r, i) => o += `<circle cx="450" cy="420" r="${r}" fill="none" stroke="${a}" stroke-width="10" opacity="${0.7 - i * 0.2}"/>`);
      return o; },
    // a folding screen with sound passing over it to a listening row
    'screen': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 5; i++) o += `<polygon points="${150 + i * 120},${i % 2 ? 640 : 600} ${270 + i * 120},${i % 2 ? 600 : 640} ${270 + i * 120},${i % 2 ? 1060 : 1100} ${150 + i * 120},${i % 2 ? 1100 : 1060}" fill="${i % 2 ? s : m}"/>`;
      o += circ(450, 330, 70, a);
      [130, 190, 250].forEach((r, i) => o += `<path d="M${450 - r} 330 A${r} ${r} 0 0 0 ${450 + r} 330" fill="none" stroke="${a}" stroke-width="12" stroke-linecap="round" opacity="${0.85 - i * 0.22}"/>`);
      for (let i = 0; i < 6; i++) o += circ(200 + i * 100, 1230, 38, m);
      return o; },
  },
};
