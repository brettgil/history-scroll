(() => {
'use strict';
const $ = s => document.querySelector(s);
const feed = $('#feed'), cats = $('#cats'), q = $('#q');
const READ_KEY = 'lore.read.v1';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let read = new Set(store.get(READ_KEY, []));
let all = [], order = [], view = [];
let state = { cat: 'All', q: '', hideRead: store.get('lore.hideRead', false) };
let started = false, active = null, muted = false;

// one shared <video>: after the first tap iOS lets this element play with sound
const video = document.createElement('video');
video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', '');
video.preload = 'auto'; video.loop = true;

const icons = {
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/></svg>'
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1600);
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function markRead(id) {
  if (read.has(id)) return;
  read.add(id); store.set(READ_KEY, [...read]);
  document.querySelectorAll(`.card[data-id="${id}"] .kicker`).forEach(k => {
    if (!k.querySelector('.read')) k.insertAdjacentHTML('beforeend', '<span class="read">✓ Read</span>');
  });
  toast('Marked as read');
}

function matches(s) {
  if (state.cat !== 'All' && s.category !== state.cat) return false;
  if (state.hideRead && read.has(s.id)) return false;
  if (!state.q) return true;
  const hay = [s.title, s.hook, s.category, s.year, ...(s.tags || []), s.transcript || '', ...(s.body || [])].join(' ').toLowerCase();
  return state.q.toLowerCase().split(/\s+/).every(w => hay.includes(w));
}

function renderCats() {
  const names = ['All', ...[...new Set(all.map(s => s.category))].sort()];
  cats.innerHTML = names.map(n => {
    const label = n === 'All' ? 'Random' : n;
    return `<button class="pill${state.cat === n ? ' on' : ''}" data-cat="${esc(n)}">${esc(label)}</button>`;
  }).join('');
}

function cardHTML(s) {
  const isRead = read.has(s.id);
  const kicker = `<div class="kicker" style="--c:var(--cat-${esc(s.category)})">${esc(s.category)} · ${esc(s.year)}${isRead ? '<span class="read">✓ Read</span>' : ''}</div>`;
  if (s.type === 'video') {
    return `<article class="card" data-id="${esc(s.id)}" data-type="video">
      <img class="bg" src="${esc(s.video.poster)}" alt="" loading="lazy" decoding="async">
      <div class="shade"></div>
      <span class="ai">AI illustration</span>
      <div class="playstate"><span>${icons.play}</span></div>
      <div class="meta">${kicker}<h2 class="title">${esc(s.title)}</h2><p class="hook">${esc(s.hook)}</p></div>
      <div class="rail">
        <button data-act="mute" aria-label="Sound">${muted ? icons.mute : icons.sound}</button>
        <button data-act="info" aria-label="Transcript and sources">${icons.info}</button>
      </div>
      <div class="progress"><i></i></div>
    </article>`;
  }
  return `<article class="card" data-id="${esc(s.id)}" data-type="text">
    <img class="bg" src="${esc(s.gallery[0].src)}" alt="" loading="lazy" decoding="async">
    <div class="shade"></div>
    <span class="ai">AI illustration</span>
    <div class="meta">${kicker}<h2 class="title">${esc(s.title)}</h2><p class="hook">${esc(s.hook)}</p>
      <button class="pill readbtn" data-act="read">${icons.book.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:6px"')}Read the story · ${s.minutes} min</button>
    </div>
  </article>`;
}

function render() {
  detachVideo();
  view = order.filter(matches);
  if (!view.length) {
    feed.innerHTML = `<div class="empty"><div><p style="font-size:20px;color:var(--ink)">Nothing here yet.</p>
      <p>${state.hideRead ? 'You have read everything that matches. Turn off “Hide read” to see them again.' : 'Try another search or category.'}</p></div></div>`;
  } else {
    feed.innerHTML = view.map(cardHTML).join('');
  }
  feed.scrollTop = 0;
  observe();
}

// ---- active card tracking
let io;
function observe() {
  io && io.disconnect();
  io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting && e.intersectionRatio >= 0.6) activate(e.target); });
  }, { root: feed, threshold: [0.6] });
  feed.querySelectorAll('.card').forEach(c => io.observe(c));
}

function detachVideo() {
  video.pause();
  if (video.parentNode) video.parentNode.removeChild(video);
  active = null;
}

function activate(card) {
  if (active === card) return;
  detachVideo();
  active = card;
  const s = all.find(x => x.id === card.dataset.id);
  if (s.type !== 'video') return;
  if (video.getAttribute('src') !== s.video.src) { video.src = s.video.src; }
  video.poster = s.video.poster;
  video.muted = muted;
  card.insertBefore(video, card.querySelector('.shade'));
  try { video.currentTime = 0; } catch {}
  if (started) video.play().catch(() => showState(card, true));
}

function showState(card, paused) {
  const ps = card.querySelector('.playstate');
  if (!ps) return;
  ps.querySelector('span').innerHTML = paused ? icons.play : icons.pause;
  ps.classList.add('show');
  clearTimeout(ps._t);
  if (!paused) ps._t = setTimeout(() => ps.classList.remove('show'), 500);
}

video.addEventListener('timeupdate', () => {
  if (!active || !video.duration) return;
  const p = video.currentTime / video.duration;
  const bar = active.querySelector('.progress i'); if (bar) bar.style.width = (p * 100) + '%';
  if (p >= 0.5) markRead(active.dataset.id);
});
video.addEventListener('play', () => active && active.querySelector('.playstate')?.classList.remove('show'));

// ---- interactions
feed.addEventListener('click', e => {
  const card = e.target.closest('.card'); if (!card) return;
  const s = all.find(x => x.id === card.dataset.id);
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'mute') {
    muted = !muted; video.muted = muted;
    feed.querySelectorAll('[data-act=mute]').forEach(b => b.innerHTML = muted ? icons.mute : icons.sound);
    return;
  }
  if (act === 'info') return openInfo(s);
  if (act === 'read' || (s.type === 'text' && !e.target.closest('.rail'))) return openReader(s);
  if (s.type === 'video' && active === card) {
    if (video.paused) { video.play(); showState(card, false); } else { video.pause(); showState(card, true); }
  }
});

cats.addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  const c = b.dataset.cat;
  if (c === 'All' && state.cat === 'All') reshuffle();
  state.cat = c; renderCats(); render();
});

$('#readToggle').addEventListener('click', e => {
  state.hideRead = !state.hideRead; store.set('lore.hideRead', state.hideRead);
  e.currentTarget.setAttribute('aria-pressed', state.hideRead); render();
});
$('#searchBtn').addEventListener('click', () => {
  const row = $('#searchRow'); row.hidden = !row.hidden;
  if (!row.hidden) q.focus(); else if (state.q) { q.value = ''; state.q = ''; render(); }
});
let qt; q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { state.q = q.value.trim(); render(); }, 200); });

$('#startBtn').addEventListener('click', () => {
  started = true;
  $('#start').classList.add('hide');
  // unlock audio on the shared element inside this tap
  if (active && active.dataset.type === 'video') { video.muted = muted; video.play().catch(() => {}); }
  else { video.muted = true; video.play().then(() => { video.pause(); video.muted = muted; }).catch(() => {}); }
});

// ---- sheets
let resumeAfter = false;
function openSheet(id) {
  resumeAfter = !video.paused; video.pause();
  $(id).hidden = false;
}
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => {
  const sh = b.closest('.sheet'); sh.hidden = true;
  if (resumeAfter && active) video.play().catch(() => {});
}));

function sourcesHTML(s, ai) {
  return `<div class="sources"><h3>Sources</h3>${s.sources.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join('')}
    <p class="note">${ai} Facts are from the sources above and were checked by a separate review.</p></div>`;
}

function openReader(s) {
  const sc = $('#readerScroll');
  sc.innerHTML = `<div class="gallery">${s.gallery.map(g => `<figure><img src="${esc(g.src)}" alt="" loading="lazy"><span class="ai">AI illustration</span><figcaption>${esc(g.caption)}</figcaption></figure>`).join('')}</div>
    <div class="dots">${s.gallery.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    <div class="article"><div class="kicker" style="--c:var(--cat-${esc(s.category)})">${esc(s.category)} · ${esc(s.year)}</div>
    <h1>${esc(s.title)}</h1>${s.body.map(p => `<p>${esc(p)}</p>`).join('')}
    <div class="endmark" id="endmark">— End —</div>
    ${sourcesHTML(s, 'Pictures are AI illustrations, not historical photographs.')}</div>`;
  sc.scrollTop = 0;
  openSheet('#reader');
  const gal = sc.querySelector('.gallery'), dots = sc.querySelectorAll('.dots i');
  gal.addEventListener('scroll', () => {
    const i = Math.round(gal.scrollLeft / gal.clientWidth);
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
  }, { passive: true });
  const end = new IntersectionObserver(es => {
    if (es.some(x => x.isIntersecting)) { markRead(s.id); end.disconnect(); }
  }, { root: sc, threshold: 0.5 });
  end.observe(sc.querySelector('#endmark'));
}

function openInfo(s) {
  $('#infoScroll').innerHTML = `<div class="article info-pad"><div class="kicker" style="--c:var(--cat-${esc(s.category)})">${esc(s.category)} · ${esc(s.year)}</div>
    <h1>${esc(s.title)}</h1><p style="color:var(--dim);font-size:13px;letter-spacing:.1em;text-transform:uppercase">Transcript</p>
    ${s.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}
    ${sourcesHTML(s, 'Video pictures are AI illustrations, not historical footage.')}</div>`;
  openSheet('#info');
}

function reshuffle() {
  const unread = shuffle(all.filter(s => !read.has(s.id)));
  const done = shuffle(all.filter(s => read.has(s.id)));
  order = [...unread, ...done];
}

fetch('data/stories.json').then(r => r.json()).then(d => {
  all = d.stories;
  reshuffle();
  $('#readToggle').setAttribute('aria-pressed', state.hideRead);
  renderCats(); render();
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
