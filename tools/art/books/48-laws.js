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
    // one side swept completely clear: a great disc overtaking the last fragments
    'law-15': ([, , m, a, s]) => { let o = '';
      o += circ(360, 780, 290, m);
      o += `<path d="M360 490 A290 290 0 0 1 360 1070 Q520 780 360 490Z" fill="#1d3033" opacity=".18"/>`;
      [[690, 620, 60], [755, 770, 44], [700, 910, 34], [805, 660, 22], [795, 890, 18], [840, 790, 12]].forEach(([x, y, r]) => o += `<polygon points="${x - r},${y} ${x},${y - r * .8} ${x + r},${y + r * .2} ${x - r * .1},${y + r}" fill="${a}"/>`);
      o += rect(100, 1210, 700, 24, s, 1, 12) + rect(100, 1210, 520, 24, a, 1, 12);
      return o; },
    // a row of dim posts with one empty, glowing place
    'law-16': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 7; i++) if (i !== 3) o += circ(108 + i * 114, 800, 42, s) + rect(66 + i * 114, 860, 84, 260, s, 1, 40);
      o += circ(450, 800, 230, m, .08) + circ(450, 800, 150, m, .1);
      o += `<circle cx="450" cy="800" r="46" fill="none" stroke="${m}" stroke-width="9" stroke-dasharray="14 14"/><rect x="404" y="860" width="92" height="260" rx="44" fill="none" stroke="${m}" stroke-width="9" stroke-dasharray="18 16"/>`;
      o += circ(450, 420, 70, a) + rect(100, 1140, 700, 22, m, .8, 11);
      return o; },
    // a skewed checkerboard with one piece breaking the pattern on a zigzag
    'law-17': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) o += rect(120 + c * 110, 780 + r * 110, 110, 110, (r + c) % 2 ? s : '#e9e0c4', (r + c) % 2 ? 1 : .85);
      o += `<polyline points="175,1385 395,1165 285,945 615,835 505,520 700,340" fill="none" stroke="${a}" stroke-width="18" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="30 28"/>`;
      o += circ(700, 340, 62, a) + rect(660, 392, 80, 130, a, 1, 30) + circ(285, 1275, 40, m) + circ(615, 1055, 40, m);
      return o; },
    // a walled square with a lone dot inside and a lively crowd outside
    'law-18': ([, , m, a, s]) => { let o = '';
      o += `<rect x="260" y="610" width="380" height="380" rx="12" fill="#060b0c" stroke="${s}" stroke-width="56"/>`;
      for (let i = 0; i < 5; i++) o += rect(232 + i * 95, 540, 56, 50, s);
      o += circ(450, 800, 42, m);
      const pts = [[120, 360], [270, 300], [450, 380], [640, 290], [780, 390], [130, 640], [780, 650], [100, 920], [800, 940], [160, 1180], [330, 1260], [510, 1170], [690, 1270], [790, 1140]];
      pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; if (i < 4 || (i >= 9 && i < 13)) o += `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${m}" stroke-width="4" opacity=".4"/>`; });
      pts.forEach(([x, y], i) => o += circ(x, y, 30, i % 3 ? m : a));
      return o; },
    // many alike round pieces and one that hides sharp points
    'law-19': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) if (!(r === 3 && c === 2)) o += circ(170 + c * 140, 420 + r * 165, 48, s);
      let p = ''; for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2, r = i % 2 ? 78 : 170; p += `${450 + Math.cos(t) * r},${915 + Math.sin(t) * r} `; }
      o += `<polygon points="${p}" fill="${a}"/>` + circ(450, 915, 62, m) + circ(450, 915, 24, '#060b0c');
      o += rect(250, 1390, 400, 14, m, .7, 7);
      return o; },
    // one free centre with several threads reaching toward it, none joined
    'law-20': ([, , m, a, s]) => { let o = '';
      o += circ(450, 800, 210, m, .08) + circ(450, 800, 100, m);
      o += `<polygon points="385,665 385,570 418,615 450,545 482,615 515,570 515,665" fill="${m}"/>`;
      for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2, x = 450 + Math.cos(t) * 340, y = 800 + Math.sin(t) * 430, ex = 450 + Math.cos(t) * 170, ey = 800 + Math.sin(t) * 210;
        o += `<path d="M${x} ${y} Q${(x + ex) / 2 + 60 * Math.sin(t)} ${(y + ey) / 2 - 60 * Math.cos(t)} ${ex} ${ey}" stroke="${i % 2 ? a : s}" stroke-width="12" fill="none" stroke-linecap="round"/>` + circ(x, y, 54, i % 2 ? a : s) + circ(ex, ey, 17, m); }
      return o; },
    // a small plain dot below a large, puffed-up outline that looks the other way
    'law-21': ([, , m, a, s]) => { let o = '';
      o += `<circle cx="380" cy="600" r="250" fill="none" stroke="${s}" stroke-width="34"/>` + circ(300, 540, 62, m) + circ(280, 520, 20, '#060b0c');
      o += circ(620, 1130, 74, a) + circ(645, 1105, 18, m);
      [[560, 930, 26], [505, 850, 18], [465, 790, 12]].forEach(([x, y, r]) => o += `<polygon points="${x},${y - r * 1.4} ${x + r},${y} ${x},${y + r * 1.4} ${x - r},${y}" fill="${m}"/>`);
      o += rect(120, 1240, 660, 22, s, 1, 11);
      return o; },
    // a tall bending reed beside a broken rigid post, under a heavy block
    'law-22': ([, , m, a, s]) => { let o = '';
      o += `<g transform="rotate(8 450 420)">${rect(120, 300, 660, 190, s, 1, 24)}</g>`;
      o += `<path d="M300 1280 C300 940 330 700 640 640" stroke="${m}" stroke-width="42" fill="none" stroke-linecap="round"/>` + circ(660, 637, 46, m);
      o += rect(580, 1030, 70, 250, a) + `<polygon points="580,1030 605,985 625,1035 650,990 650,1030" fill="${a}"/><g transform="rotate(62 700 1210)">${rect(665, 1080, 70, 200, a)}</g>`;
      o += rect(100, 1280, 700, 24, s, 1, 12);
      return o; },
    // five threads gathered into one bright point
    'law-23': ([, , m, a, s]) => { let o = '';
      [110, 280, 450, 620, 790].forEach((x, i) => o += `<polygon points="${x - 34},300 ${x + 34},300 450,1030" fill="${i % 2 ? s : m}" opacity="${i % 2 ? 1 : .85}"/>` + circ(x, 300, 40, i % 2 ? s : m));
      o += circ(450, 1060, 190, a, .15) + circ(450, 1060, 105, a) + circ(450, 1060, 40, m);
      o += rect(250, 1340, 400, 16, m, .7, 8);
      return o; },
    // a domed building with one crooked column waiting to be noticed
    'law-24': ([, , m, a, s]) => { let o = '';
      o += `<path d="M230 650 A220 220 0 0 1 670 650Z" fill="${m}"/>` + rect(435, 350, 30, 90, m) + circ(450, 340, 30, m);
      o += rect(150, 650, 600, 60, s, 1, 8);
      for (let i = 0; i < 5; i++) o += i === 3 ? `<g transform="rotate(11 ${205 + i * 122} 920)">${rect(178 + i * 122, 720, 56, 390, a, 1, 12)}</g>` : rect(178 + i * 122, 710, 56, 420, s, 1, 12);
      o += rect(130, 1130, 640, 44, m, .9, 8) + rect(90, 1185, 720, 44, s, 1, 8);
      o += `<circle cx="571" cy="920" r="130" fill="none" stroke="${m}" stroke-width="6" stroke-dasharray="14 16"/>`;
      return o; },
    // a figure of simple shapes stepping out of its old outline
    'law-25': ([, , m, a, s]) => { let o = '';
      o += `<circle cx="300" cy="520" r="105" fill="none" stroke="${s}" stroke-width="14" stroke-dasharray="24 18"/><path d="M160 1190 Q160 660 300 660 Q440 660 440 1190Z" fill="none" stroke="${s}" stroke-width="14" stroke-dasharray="24 18"/>`;
      o += circ(580, 520, 105, m) + `<path d="M430 1190 Q450 660 580 660 Q730 660 760 1190Z" fill="${a}"/>`;
      o += `<polygon points="495,440 665,440 625,345 535,345" fill="${s}"/>` + rect(465, 432, 230, 24, s, 1, 12);
      o += `<polygon points="580,665 625,730 580,900 535,730" fill="${m}"/>`;
      o += rect(100, 1190, 700, 24, m, .8, 12);
      return o; },
    // a clean bright disc held up while a lower shape catches the dark drops
    'law-26': ([, , m, a, s]) => { let o = '';
      o += circ(450, 470, 200, m, .12) + circ(450, 470, 130, m);
      o += `<line x1="180" y1="760" x2="720" y2="760" stroke="${s}" stroke-width="30" stroke-linecap="round"/>`;
      [[230, 830], [300, 910], [380, 860], [540, 880], [620, 830], [670, 920], [450, 950]].forEach(([x, y], i) => o += `<path d="M${x} ${y - 36} Q${x + 24} ${y + 2} ${x} ${y + 14} Q${x - 24} ${y + 2} ${x} ${y - 36}Z" fill="${a}" opacity="${1 - i % 3 * .15}"/>`);
      o += `<path d="M230 1030 L670 1030 L600 1290 L300 1290Z" fill="${a}"/>` + rect(200, 1005, 500, 36, s, 1, 18);
      return o; },
  },
};
