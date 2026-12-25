// The 48 Laws of Power (Robert Greene, 1998): original flat geometric art, no text.
// Palette: slate teal night, antique gold, vermilion, ivory.
const W = 900, H = 1600;
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#1d3033', '#060b0c', '#c9a227', '#e5533d', '#3f5f5c'],
  art: {
    // a great sun with a smaller disc held carefully below its rim
    'law-1': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; o += `<line x1="${450 + Math.cos(t) * 290}" y1="${560 + Math.sin(t) * 290}" x2="${450 + Math.cos(t) * (i % 2 ? 360 : 410)}" y2="${560 + Math.sin(t) * (i % 2 ? 360 : 410)}" stroke="${m}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`; }
      o += circ(450, 560, 250, m) + circ(450, 560, 190, 'none') + `<circle cx="450" cy="560" r="190" fill="none" stroke="#1d3033" stroke-width="6" opacity=".4"/>`;
      o += circ(450, 1130, 80, a);
      o += rect(270, 1215, 360, 28, m, .9, 6) + rect(210, 1265, 480, 28, s, 1, 6) + rect(150, 1315, 600, 285, s, .55);
      return o; },
    // two interlocking shapes, one turning from foe to partner
    'law-2': ([, , m, a, s]) => { let o = '';
      o += circ(330, 660, 220, m, .92) + circ(570, 660, 220, a, .85);
      o += `<path d="M450 475.5 A220 220 0 0 1 450 844.5 A220 220 0 0 1 450 475.5Z" fill="#1d3033" opacity=".75"/>`;
      o += circ(450, 660, 34, m);
      o += `<path d="M170 1110 Q450 1330 730 1110" stroke="${s}" stroke-width="30" fill="none" stroke-linecap="round"/>`;
      o += circ(170, 1110, 46, m) + circ(730, 1110, 46, a);
      return o; },
    // a veil of vertical bands hiding an arrow that points elsewhere
    'law-3': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="150,900 540,900 540,800 780,960 540,1120 540,1020 150,1020" fill="${a}"/>`;
      for (let i = 0; i < 7; i++) o += rect(90 + i * 82, 230 + (i % 2) * 70, 56, 850, i % 2 ? m : s, i % 2 ? .82 : .95, 28);
      o += circ(760, 280, 46, m, .35) + `<circle cx="760" cy="280" r="84" fill="none" stroke="${m}" stroke-width="5" stroke-dasharray="8 16" opacity=".7"/>`;
      return o; },
    // one small dot speaking once amid wide quiet rings
    'law-4': ([, , m, a, s]) => { let o = '';
      [120, 210, 300, 390].forEach((r, i) => o += `<circle cx="450" cy="700" r="${r}" fill="none" stroke="${s}" stroke-width="${14 - i * 3}" opacity="${1 - i * .15}"/>`);
      o += circ(450, 700, 52, m);
      o += rect(250, 1200, 400, 18, m, .8, 9) + circ(700, 1209, 16, a);
      return o; },
    // an open gate in a wall, a single calm figure above, ranks of dots halted below
    'law-5': ([, , m, a, s]) => { let o = '';
      o += rect(100, 520, 700, 460, s);
      for (let i = 0; i < 7; i++) o += rect(100 + i * 108, 470, 52, 55, s);
      o += `<path d="M350 980 L350 750 A100 100 0 0 1 550 750 L550 980Z" fill="${m}"/>`;
      o += circ(450, 395, 36, a) + rect(400, 438, 100, 82, m, .95, 14);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) o += circ(110 + c * 68 + (r % 2) * 20, 1140 + r * 75, 17, a, .85 - r * .15);
      return o; },
    // one blazing disc in a field of dim ones, with spotlight beams
    'law-6': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="80,0 250,0 560,830 340,830" fill="${m}" opacity=".13"/><polygon points="650,0 820,0 560,830 340,830" fill="${m}" opacity=".13"/>`;
      for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) { const x = 100 + c * 100 + (r % 2) * 40, y = 420 + r * 110; if (Math.hypot(x - 450, y - 830) > 190) o += circ(x, y, 28, s, .75); }
      for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; o += `<line x1="${450 + Math.cos(t) * 130}" y1="${830 + Math.sin(t) * 130}" x2="${450 + Math.cos(t) * 170}" y2="${830 + Math.sin(t) * 170}" stroke="${m}" stroke-width="10" stroke-linecap="round"/>`; }
      o += circ(450, 830, 105, a) + circ(450, 830, 40, m);
      return o; },
    // many small blocks holding up one crowned block
    'law-7': ([, , m, a, s]) => { let o = '';
      [6, 5, 4, 3, 2].forEach((n, r) => { for (let c = 0; c < n; c++) o += rect(450 - n * 60 + c * 120 + 6, 1240 - r * 120, 108, 108, s, 1 - r * .06, 10); });
      o += rect(390, 640, 120, 108, a, 1, 10);
      o += `<polygon points="370,570 370,450 415,505 450,420 485,505 530,450 530,570" fill="${m}"/>`;
      o += circ(450, 500, 190, m, .07);
      return o; },
    // paths spiralling inward to a still centre with bait
    'law-8': ([, , m, a, s]) => { let o = '';
      let d = 'M450 700'; for (let i = 1; i <= 300; i++) { const t = i / 300 * Math.PI * 6, r = 60 + i * 1.02; d += ` L${450 + Math.cos(t) * r} ${700 + Math.sin(t) * r}`; }
      o += `<path d="${d}" stroke="${s}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      o += `<polygon points="450,640 505,700 450,760 395,700" fill="${m}"/>` + circ(450, 700, 110, m, .12);
      const t = Math.PI * 6; o += circ(450 + Math.cos(t) * 366, 700 + Math.sin(t) * 366, 44, a);
      o += rect(250, 1240, 400, 16, m, .7, 8) + rect(330, 1285, 240, 16, m, .4, 8);
      return o; },
    // a chisel-struck block shedding dust, silent beside fading speech shapes
    'law-9': ([, , m, a, s]) => { let o = '';
      [[150, 300, 250], [500, 370, 220], [230, 470, 190]].forEach(([x, y, w], i) => o += rect(x, y, w, 66, s, .9 - i * .2, 33));
      o += `<polygon points="270,1280 270,820 370,690 560,690 630,820 630,1280" fill="${m}"/><polygon points="450,690 560,690 630,820 630,1280 450,1280" fill="#1d3033" opacity=".18"/>`;
      o += `<g transform="translate(655 800) rotate(35)"><rect x="0" y="-18" width="200" height="36" rx="8" fill="${a}"/><polygon points="0,-18 -45,0 0,18" fill="${a}"/></g>`;
      for (let i = 0; i < 22; i++) o += circ(640 + (i * 37) % 110, 870 + (i * 53) % 300, 5 + i % 4 * 2, m, .85);
      o += rect(190, 1280, 520, 34, s, 1, 6);
      return o; },
    // one dark core passing its colour outward to neighbouring dots
    'law-10': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 11; r++) for (let c = 0; c < 9; c++) { const x = 90 + c * 90 + (r % 2) * 40 - 20, y = 340 + r * 100, d = Math.hypot(x - 450, y - 840);
        if (d > 130) o += circ(x, y, 30, d < 230 ? a : d < 340 ? '#a9644c' : s, d < 340 ? .95 : .85); }
      o += circ(450, 840, 105, a) + circ(450, 840, 55, '#060b0c');
      o += `<circle cx="450" cy="840" r="420" fill="none" stroke="${m}" stroke-width="6" stroke-dasharray="10 22" opacity=".8"/>`;
      return o; },
    // a tall structure that rests on a single keystone
    'law-11': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 9; i++) { const t = Math.PI + (i + .5) / 9 * Math.PI, x = 450 + Math.cos(t) * 300, y = 920 + Math.sin(t) * 300;
        o += `<g transform="translate(${x} ${y}) rotate(${t * 180 / Math.PI + 90})"><rect x="-48" y="-55" width="96" height="110" rx="8" fill="${i === 4 ? a : s}"/></g>`; }
      o += rect(102, 940, 96, 340, s) + rect(702, 940, 96, 340, s);
      o += `<polygon points="360,520 360,400 405,455 450,375 495,455 540,400 540,520" fill="${m}"/>`;
      o += rect(70, 1290, 760, 30, m, .85, 8);
      return o; },
    // a gift box, lid ajar, with a hidden shape inside its shadow
    'law-12': ([, , m, a, s]) => { let o = '';
      o += circ(450, 800, 360, m, .07);
      o += rect(240, 760, 420, 430, m) + rect(415, 760, 70, 430, a);
      o += `<polygon points="260,755 640,755 600,690 300,690" fill="#060b0c"/>`;
      o += circ(370, 725, 16, a) + circ(440, 725, 16, a);
      o += `<g transform="rotate(-12 450 610)">${rect(215, 570, 470, 90, m, 1, 10)}${rect(415, 570, 70, 90, a)}<path d="M450 570 C330 420 270 560 450 570 C630 560 570 420 450 570Z" fill="${a}"/></g>`;
      o += rect(180, 1215, 540, 26, s, 1, 6);
      return o; },
    // a balance weighing a heavy present offer against a light old ribbon
    'law-13': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="450,560 510,1220 390,1220" fill="${s}"/>` + rect(290, 1220, 320, 34, s, 1, 8);
      o += `<line x1="170" y1="700" x2="730" y2="480" stroke="${m}" stroke-width="24" stroke-linecap="round"/>` + circ(450, 590, 34, a);
      [[170, 700], [730, 480]].forEach(([x, y]) => o += `<path d="M${x} ${y} L${x - 100} ${y + 250} M${x} ${y} L${x + 100} ${y + 250}" stroke="${m}" stroke-width="6" fill="none"/><path d="M${x - 130} ${y + 250} L${x + 130} ${y + 250} Q${x} ${y + 370} ${x - 130} ${y + 250}Z" fill="${m}"/>`);
      o += circ(170, 890, 55, a) + circ(110, 915, 34, a) + circ(232, 915, 34, a);
      o += `<circle cx="730" cy="700" r="28" fill="none" stroke="${s}" stroke-width="12"/>`;
      return o; },
    // a smiling-round mask held beside one watchful eye
    'law-14': ([, , m, a, s]) => { let o = '';
      o += `<path d="M90 800 Q450 420 810 800 Q450 1180 90 800Z" fill="${s}"/>` + circ(450, 800, 170, m) + circ(450, 800, 78, '#060b0c') + circ(485, 765, 24, m);
      o += `<g transform="rotate(-14 340 1100)"><path d="M160 990 Q340 930 520 990 Q510 1250 340 1300 Q170 1250 160 990Z" fill="${a}"/><path d="M220 1070 q40 -40 80 0 M380 1070 q40 -40 80 0 M260 1170 q80 70 160 0" stroke="#060b0c" stroke-width="18" fill="none" stroke-linecap="round"/></g>`;
      o += `<line x1="500" y1="1220" x2="690" y2="1420" stroke="${m}" stroke-width="20" stroke-linecap="round"/>`;
      return o; },
  },
};
