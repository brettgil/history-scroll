(() => {
'use strict';
const $ = s => document.querySelector(s);
const feed = $('#feed'), cats = $('#cats'), q = $('#q');
const READ_KEY = 'trueline.read.v1';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
// one-time migration from the app's old name: copy every old-prefix key to trueline.* so read history, saves and settings survive
try {
  for (const k of Object.keys(localStorage)) if (k.startsWith('lore.')) {
    const nk = 'trueline.' + k.slice(5);
    if (localStorage.getItem(nk) === null) localStorage.setItem(nk, localStorage.getItem(k));
    localStorage.removeItem(k);
  }
} catch {}
let read = new Set(store.get(READ_KEY, []));
let saved = store.get('trueline.saved', {});      // id -> time saved
let lessons = store.get('trueline.lessons', {});  // id -> time a story's lesson was saved
let all = [], order = [], view = [];
let state = { cat: 'All', q: '', hideRead: store.get('trueline.hideRead', false) };
let started = false, active = null, muted = store.get('trueline.muted', false), activeSince = 0;
const positions = {};   // where each reel was left, so it resumes there

// one shared <video>: after the first tap iOS lets this element play with sound
const video = document.createElement('video');
video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', '');
video.preload = 'auto'; video.loop = false;   // play once; tap to replay

const icons = {
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 108-8H8"/><path d="M11 1L8 4l3 3"/><text x="12" y="15.5" font-size="7" text-anchor="middle" fill="currentColor" stroke="none" font-weight="700">10</text></svg>',
  speak: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  mark: '<svg viewBox="0 0 24 24"><path d="M7 2.5h10a1 1 0 011 1v18l-6-4.6-6 4.6v-18a1 1 0 011-1z" stroke-linejoin="round"/></svg>',
  markOn: '<svg viewBox="0 0 24 24"><path d="M7 2.5h10a1 1 0 011 1v18l-6-4.6-6 4.6v-18a1 1 0 011-1z" fill="currentColor" stroke-linejoin="round"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/></svg>'
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function imgTag(img) {   // img: {credit:{label,url}} for real photos, {label} for hand-made art, otherwise AI illustration
  const c = img && img.credit;
  return c ? `<a class="ai src" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.label)} ↗</a>` : `<span class="ai">${esc((img && img.label) || 'AI illustration')}</span>`;
}
// Books: each lesson card carries book {id,title,author,n,of}; cards of one book read in order with "Next lesson".
function bookLine(s) {
  return s.book ? `<p class="bookline">${esc(s.book.title)} · ${esc(s.book.author)} · Lesson ${s.book.n} of ${s.book.of}</p>` : '';
}
function nextInBook(s) {
  return s.book && all.find(x => x.book && x.book.id === s.book.id && x.book.n === s.book.n + 1);
}
function picNote(s) {
  return s.book ? 'The picture is an original illustration. This card sums up one of the book’s ideas in our own words; read the book for the full argument.' : 'The picture is an AI illustration.';
}
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1600);
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const hold = new Set();   // ids the user just marked unread: don't auto-mark again until reopened
function paintRead(id) {
  const on = read.has(id);
  document.querySelectorAll(`.card[data-id="${id}"] .kicker`).forEach(k => {
    const b = k.querySelector('.read');
    if (on && !b) k.insertAdjacentHTML('beforeend', readBadge());
    if (!on && b) b.remove();
    const n = k.querySelector('.new'); if (on && n) n.remove();
  });
  document.querySelectorAll(`[data-toggle-read="${id}"]`).forEach(b => b.textContent = on ? 'Mark as unread' : 'Mark as read');
}
const NEW_DAYS = 7;              // unread stories added in the last week get a "New" tag
const NEW_SINCE = '2026-12-12';  // the original 60 (backfilled dates) never show it
function isNew(s) { return !!s.added && s.added >= NEW_SINCE && !read.has(s.id) && (Date.now() - Date.parse(s.added + 'T00:00:00')) < NEW_DAYS * 864e5; }
function readBadge() { return '<button class="read" data-act="unread" aria-label="Marked read. Tap to mark unread">✓ Read</button>'; }
function markRead(id) {
  if (read.has(id) || hold.has(id)) return;
  read.add(id); store.set(READ_KEY, [...read]); paintRead(id);   // silent: no toast mid-story
  report();
}
function setRead(id, on) {
  if (on) { hold.delete(id); read.add(id); } else { read.delete(id); hold.add(id); }
  store.set(READ_KEY, [...read]); paintRead(id);
  toast(on ? 'Marked as read' : 'Marked unread');
  report();
}

// ---- owner read report (one way, owner only): when the owner's private report link is set in Settings > Debug,
// send the whole read list to it so Duet can see what's left. Empty for everyone else, so nothing is sent.
// Never reads anything back; failures are silent and covered by the next send.
const REPORT_KEY = 'trueline.reportUrl';
function report(delay = 4000) {
  const url = store.get(REPORT_KEY, '');
  if (!/^https:\/\//.test(url)) return;
  clearTimeout(report._t);
  report._t = setTimeout(() => {
    const body = JSON.stringify({ read: [...read], at: new Date().toISOString(), total: all.length });
    fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body, keepalive: true }).catch(() => {});
  }, delay);
}

function matches(s) {
  if (state.cat === 'Saved') { if (!saved[s.id]) return false; }
  else if (state.cat !== 'All' && s.category !== state.cat) return false;
  if (state.hideRead && read.has(s.id)) return false;
  if (!state.q) return true;
  const hay = [s.title, s.hook, s.category, s.year, ...(s.tags || []), s.transcript || '', s.story || '', s.lesson || '', s.idea || '', s.book ? s.book.title + ' ' + s.book.author : '', ...(s.body || [])].join(' ').toLowerCase();
  return state.q.toLowerCase().split(/\s+/).every(w => hay.includes(w));
}

function renderCats() {
  const names = ['Saved', 'All', ...[...new Set(all.map(s => s.category))].sort()];
  cats.innerHTML = names.map(n => {
    const label = n === 'All' ? 'Random' : n === 'Saved' ? `${icons.markOn}Saved${Object.keys(saved).length ? ' ' + Object.keys(saved).length : ''}` : n;
    return `<button class="pill${state.cat === n ? ' on' : ''}" data-cat="${esc(n)}">${n === 'Saved' ? label : esc(label)}</button>`;
  }).join('');
}

function saveBtn(s, cls = '') {
  const on = !!saved[s.id];
  return `<button class="${cls}" data-save="${esc(s.id)}" aria-pressed="${on}" aria-label="${on ? 'Remove from saved' : 'Save'}">${on ? icons.markOn : icons.mark}${cls.includes('pill') ? (on ? ' Saved' : ' Save') : ''}</button>`;
}
function lessonBox(s) {
  const on = !!lessons[s.id];
  return `<div class="box"><b>The lesson</b>${esc(s.lesson)}<button class="keep" data-keep="${esc(s.id)}" aria-pressed="${on}">${on ? '✓ Lesson saved' : '＋ Save lesson'}</button></div>`;
}
function cardHTML(s) {
  const isRead = read.has(s.id);
  const tag = `<button class="tag" data-act="details" aria-label="Story details">ⓘ ${esc(s.meta.Version.split(' ')[0])}</button>`;
  const kicker = `<div class="kicker" style="--c:var(--cat-${esc(s.category)})">${esc(s.category)} · ${esc(s.year)}${tag}${isNew(s) ? '<span class="new">New</span>' : ''}${isRead ? readBadge() : ''}</div>`;
  if (s.type === 'video') {
    return `<article class="card" data-id="${esc(s.id)}" data-type="video">
      <img class="bg" src="${esc(s.video.poster)}" alt="" loading="lazy" decoding="async">
      <div class="shade"></div>
      <span class="ai">AI illustration</span>
      <div class="playstate"><span>${icons.play}</span><em>Tap to play</em></div>
      <div class="meta">${kicker}<h2 class="title">${esc(s.title)}</h2><p class="hook">${esc(s.hook)}</p></div>
      <div class="rail">
        <button data-act="back" aria-label="Back 10 seconds">${icons.back}</button>
        <button data-act="mute" aria-label="Sound">${muted ? icons.mute : icons.sound}</button>
        <button data-act="info" aria-label="Transcript and sources">${icons.info}</button>
        ${saveBtn(s)}
      </div>
      <div class="progress" data-act="seek"><i></i></div>
    </article>`;
  }
  if (s.type === 'idea') {
    return `<article class="card" data-id="${esc(s.id)}" data-type="idea">
      <img class="bg" src="${esc(s.image)}" alt="" loading="lazy" decoding="async">
      <div class="shade"></div>
      ${imgTag({ credit: s.imageCredit, label: s.imageLabel })}
      <div class="meta">${kicker}<h2 class="title">${esc(s.idea)}</h2>${bookLine(s)}<p class="hook">${esc(s.hook)}</p>
        <button class="pill readbtn" data-act="read">${icons.book.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:6px"')}Read the lesson</button> ${saveBtn(s, 'pill')}
      </div>
    </article>`;
  }
  return `<article class="card" data-id="${esc(s.id)}" data-type="text">
    <img class="bg" src="${esc(s.gallery[0].src)}" alt="" loading="lazy" decoding="async">
    <div class="shade"></div>
    ${imgTag(s.gallery[0])}
    <div class="meta">${kicker}<h2 class="title">${esc(s.title)}</h2><p class="hook">${esc(s.hook)}</p>
      <button class="pill readbtn" data-act="read">${icons.book.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:6px"')}Read the story · ${s.minutes} min</button> ${saveBtn(s, 'pill')}
    </div>
  </article>`;
}

function render() {
  detachVideo();
  view = order.filter(matches);
  if (state.cat === 'Saved') view.sort((a, b) => saved[b.id] - saved[a.id]);
  if (!view.length) {
    feed.innerHTML = state.cat === 'Saved' ? savedHeader(true) : `<div class="empty"><div><p style="font-size:20px;color:var(--ink)">Nothing here yet.</p>
      <p>${state.hideRead ? 'You have read everything that matches. Turn off “Hide read” to see them again.' : 'Try another search or category.'}</p></div></div>`;
  } else {
    feed.innerHTML = (state.cat === 'Saved' ? savedHeader() : '') + view.map(cardHTML).join('');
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
  if (active && active.dataset.type === 'video' && video.currentTime && !video.ended) positions[active.dataset.id] = video.currentTime;
  video.pause();
  if (video.parentNode) video.parentNode.removeChild(video);
  active = null;
}

function activate(card) {
  if (active === card) return;
  // a lesson card counts as read once you've spent a few seconds on it and swiped past

  activeSince = Date.now();
  if (speakingId && speakingId !== 'test' && $('#reader').hidden) stopSpeaking();
  detachVideo();
  active = card;
  hold.delete(card.dataset.id);
  const s = all.find(x => x.id === card.dataset.id);
  if (!s) return;
  if (s.type === 'idea') return;
  if (s.type !== 'video') return;
  if (video.getAttribute('src') !== s.video.src) { video.src = s.video.src; }
  video.poster = s.video.poster;
  video.muted = muted;
  card.insertBefore(video, card.querySelector('.shade'));
  const resumeAt = positions[s.id] || 0;
  if (resumeAt) video.addEventListener('loadedmetadata', function f() { video.removeEventListener('loadedmetadata', f); if (active === card) video.currentTime = resumeAt; });
  try { video.currentTime = resumeAt; } catch {}
  showState(card, true);          // reels wait for a tap: no autoplay
}

function showState(card, paused) {
  const ps = card.querySelector('.playstate');
  if (!ps) return;
  ps.querySelector('span').innerHTML = paused ? icons.play : icons.pause;
  ps.classList.toggle('paused', paused);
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
let unlocking = false;
video.addEventListener('play', () => { if (!unlocking && active) active.querySelector('.playstate')?.classList.remove('show'); });
video.addEventListener('ended', () => { if (active) showState(active, true); });

// ---- scrubbing: drag along the bottom bar
feed.addEventListener('pointerdown', e => {
  const bar = e.target.closest('.progress'); if (!bar || !active || !active.contains(bar) || !video.duration) return;
  e.preventDefault();
  const seek = ev => {
    const r = bar.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
    video.currentTime = p * video.duration; bar.querySelector('i').style.width = (p * 100) + '%';
  };
  seek(e); bar.classList.add('drag');
  const up = () => { bar.classList.remove('drag'); window.removeEventListener('pointermove', seek); window.removeEventListener('pointerup', up); };
  window.addEventListener('pointermove', seek); window.addEventListener('pointerup', up);
});

// ---- interactions
feed.addEventListener('click', e => {
  if (e.target.closest('a')) return;          // source links open on their own
  const card = e.target.closest('.card'); if (!card) return;
  const s = all.find(x => x.id === card.dataset.id); if (!s) return;
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'unread') return setRead(s.id, false);
  if (act === 'details') return showDetails(s);
  if (act === 'seek') return;
  if (act === 'back') {
    if (active === card) { video.currentTime = Math.max(0, video.currentTime - 10); if (video.paused) video.play().catch(() => {}); }
    return;
  }
  if (act === 'mute') {
    muted = !muted; video.muted = muted; store.set('trueline.muted', muted);
    feed.querySelectorAll('[data-act=mute]').forEach(b => b.innerHTML = muted ? icons.mute : icons.sound);
    return;
  }
  if (act === 'info') return openInfo(s);
  if (act === 'read') return openReader(s);
  if (s.type === 'video' && active === card) {
    if (video.paused) { if (video.ended) video.currentTime = 0; video.play(); showState(card, false); } else { video.pause(); showState(card, true); }
  }
});

cats.addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  const c = b.dataset.cat;
  if (c === 'All' && state.cat === 'All') reshuffle();
  state.cat = c; renderCats(); render();
  cats.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
});

$('#readToggle').addEventListener('click', e => {
  state.hideRead = !state.hideRead; store.set('trueline.hideRead', state.hideRead);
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
  // unlock the shared player silently (iPhone needs one tap first); nothing starts playing
  unlocking = true; video.muted = true;
  video.play().then(() => { video.pause(); }).catch(() => {}).finally(() => { video.muted = muted; unlocking = false; if (active && active.dataset.type === 'video') showState(active, true); });
  if (active && active.dataset.type === 'video') showState(active, true);
});

// ---- sheets
let resumeAfter = false;
function openSheet(id) {
  resumeAfter = !video.paused; video.pause();
  const sh = $(id); const wasOpen = !sh.hidden; sh.hidden = false;
  const sc = sh.querySelector('.sheet-scroll');
  if (sc) { sc.scrollTop = 0; requestAnimationFrame(() => { sc.scrollTop = 0; }); }   // always open at the top
  if (!wasOpen) pushBack();   // "Next lesson" swaps content in an open panel: one back press still closes it
}
function closeSheet(sh) {
  sh.hidden = true; stopSpeaking();
  if (resumeAfter && active) video.play().catch(() => {});
}
// Android back button / back swipe closes the open panel instead of leaving the app
function pushBack() { try { history.pushState({ tl: 1 }, ''); } catch {} }
function closeTop() {
  if (!$('#details').hidden) { $('#details').hidden = true; return true; }
  const open = [...document.querySelectorAll('.sheet')].filter(x => !x.hidden);
  if (open.length) { closeSheet(open[open.length - 1]); return true; }
  return false;
}
window.addEventListener('popstate', () => closeTop());
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => {
  if (history.state && history.state.tl) history.back(); else closeSheet(b.closest('.sheet'));
}));

function toggleBtn(s) {
  return `<button class="pill" data-toggle-read="${esc(s.id)}" style="margin-top:18px">${read.has(s.id) ? 'Mark as unread' : 'Mark as read'}</button>`;
}
document.addEventListener('click', e => {
  const n = e.target.closest('[data-next]'); if (!n) return;
  const s = all.find(x => x.id === n.dataset.next); if (s) { stopSpeaking(); openReader(s); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-toggle-read]'); if (!b) return;
  const id = b.dataset.toggleRead; setRead(id, !read.has(id));
});
function sourcesHTML(s, ai) {
  const det = `<button class="pill" data-details="${esc(s.id)}" style="margin:18px 0 0 8px">ⓘ Story details</button>`;
  const lesson = s.lesson && s.type !== 'idea' ? lessonBox(s) : '';
  return `${lesson}${toggleBtn(s)} ${saveBtn(s, 'pill')}${det}<div class="sources"><h3>Sources</h3>${s.sources.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join('')}
    <p class="note">${ai} ${s.book ? 'Checked against the sources above.' : 'Facts are from the sources above and were checked by a separate review.'}</p></div>`;
}

function openReader(s) {
  hold.delete(s.id);
  const sc = $('#readerScroll');
  if (s.type === 'idea') {
    sc.innerHTML = `<div class="gallery"><figure><img src="${esc(s.image)}" alt="">${imgTag({ credit: s.imageCredit, label: s.imageLabel })}</figure></div>
      <div class="article"><div class="kicker" style="--c:var(--cat-${esc(s.category)})">${esc(s.category)} · ${esc(s.year)}</div>
      <h1>${esc(s.idea)}</h1>${bookLine(s)}
      <div class="row-btns" style="margin:6px 0 14px"><button class="pill listen" data-listen="${esc(s.id)}">${icons.speak} Listen</button>${saveBtn(s, 'pill')}</div>
      <p>${esc(s.story)}</p>
      ${lessonBox(s)}
      <div class="box try"><b>Try this</b>${esc(s.try)}</div>
      <div class="endmark" id="endmark">— End —</div>
      ${nextInBook(s) ? `<button class="pill nextles" data-next="${esc(nextInBook(s).id)}">Next lesson: ${esc(nextInBook(s).idea)} →</button>` : s.book ? `<p class="bookline">You finished ${esc(s.book.title)}.</p>` : ''}
      ${sourcesHTML(s, picNote(s))}</div>`;
    openSheet('#reader');
    const end = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { markRead(s.id); end.disconnect(); } }, { root: sc, threshold: 0.5 });
    end.observe(sc.querySelector('#endmark'));
    return;
  }
  sc.innerHTML = `<div class="gallery">${s.gallery.map(g => `<figure><img src="${esc(g.src)}" alt="" loading="lazy">${imgTag(g)}<figcaption>${esc(g.caption)}</figcaption></figure>`).join('')}</div>
    <div class="dots">${s.gallery.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    <div class="article"><div class="kicker" style="--c:var(--cat-${esc(s.category)})">${esc(s.category)} · ${esc(s.year)}</div>
    <h1>${esc(s.title)}</h1>
    <div class="row-btns" style="margin:6px 0 14px"><button class="pill listen" data-listen="${esc(s.id)}">${icons.speak} Listen</button>${saveBtn(s, 'pill')}</div>
    ${s.body.map(p => `<p>${esc(p)}</p>`).join('')}
    <div class="endmark" id="endmark">— End —</div>
    ${sourcesHTML(s, s.gallery.every(g => g.credit) ? 'Photos link to their sources.' : s.gallery.some(g => g.credit) ? 'Some pictures are real photos (linked to their source); the rest are AI illustrations.' : 'Pictures are AI illustrations, not historical photographs.')}</div>`;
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
    <h1>${esc(s.title)}</h1><p style="color:var(--dim);font-size:13px;letter-spacing:.1em;text-transform:uppercase">${s.type === 'idea' ? 'The story' : 'Transcript'}</p>
    ${(s.paragraphs || [s.story]).map(p => `<p>${esc(p)}</p>`).join('')}
    ${sourcesHTML(s, s.type === 'idea' ? picNote(s) : 'Video pictures are AI illustrations, not historical footage.')}</div>`;
  openSheet('#info');
}

// ---- read aloud (free, on-device voices)
const tts = window.speechSynthesis;
let voices = [], speakingId = null;
const voicePref = () => store.get('trueline.voice', '');
function englishVoices() {
  return (tts ? tts.getVoices() : []).filter(v => /^en(-|_|$)/i.test(v.lang));
}
function pickVoice() {
  const list = englishVoices(), want = voicePref();
  if (want) { const v = list.find(x => x.voiceURI === want); if (v) return v; }
  // default: best available — prefer Premium/Enhanced/natural voices, then US English, then the system default
  const score = v => (/^daniel\b/i.test(v.name) && /en[-_]GB/i.test(v.lang) ? 100 : 0) + (/premium/i.test(v.name) ? 40 : 0) + (/enhanced|natural|neural/i.test(v.name) ? 30 : 0)
    + (/en[-_]US/i.test(v.lang) ? 10 : 0) + (v.localService ? 5 : 0) + (v.default ? 3 : 0)
    - (/novelty|bells|bubbles|whisper|zarvox|trinoids|bad news|good news|organ|jester|cellos|wobble|albert|boing|superstar|bahh/i.test(v.name) ? 100 : 0);
  return list.sort((a, b) => score(b) - score(a))[0] || null;
}
function fillVoices() {
  const sel = $('#voiceSel'); if (!sel) return;
  const list = englishVoices().filter(v => !/novelty|bells|bubbles|whisper|zarvox|trinoids|bad news|good news|organ|jester|cellos|wobble|albert|boing|superstar|bahh/i.test(v.name));
  const best = pickVoice();
  sel.innerHTML = `<option value="">Automatic (best available${best ? ': ' + esc(best.name) : ''})</option>` +
    list.map(v => `<option value="${esc(v.voiceURI)}">${esc(v.name)} · ${esc(v.lang)}</option>`).join('');
  sel.value = voicePref();
  if (!tts) sel.outerHTML = '<p class="set-note">This browser has no built-in voices.</p>';
}
if (tts) { tts.onvoiceschanged = fillVoices; tts.getVoices(); }
const narr = new Audio(); narr.preload = 'none';
narr.addEventListener('ended', () => stopSpeaking());
function stopSpeaking() {
  if (tts) tts.cancel();
  narr.pause();
  if (speakingId) document.querySelectorAll(`[data-listen="${speakingId}"]`).forEach(b => b.innerHTML = icons.speak + ' Listen');
  speakingId = null;
}
function speak(id, parts) {
  stopSpeaking();
  if (!tts) return toast('No voices on this device');
  video.pause();
  speakingId = id;
  document.querySelectorAll(`[data-listen="${id}"]`).forEach(b => b.innerHTML = icons.stop + ' Stop');
  const v = pickVoice(), rate = +store.get('trueline.rate', 1);
  parts.filter(Boolean).forEach((t, i, arr) => {        // one utterance per paragraph: iOS cuts off long ones
    const u = new SpeechSynthesisUtterance(t);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate;
    if (i === arr.length - 1) u.onend = () => { if (speakingId === id) stopSpeaking(); };
    tts.speak(u);
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-listen]'); if (!b) return;
  e.stopPropagation();
  const id = b.dataset.listen;
  if (speakingId === id) return stopSpeaking();
  const s = all.find(x => x.id === id);
  if (s.type === 'idea') markRead(s.id);
  if (s.audio && store.get('trueline.narrator', 'recorded') === 'recorded') {
    stopSpeaking(); video.pause(); speakingId = id;
    document.querySelectorAll(`[data-listen="${id}"]`).forEach(b => b.innerHTML = icons.stop + ' Stop');
    narr.src = s.audio; narr.playbackRate = +store.get('trueline.rate', 1);
    narr.play().catch(() => { stopSpeaking(); toast('Could not play audio'); });
    return;
  }
  if (s.type === 'idea') markRead(s.id);
  const parts = s.type === 'idea'
    ? [s.idea + '.', ...(s.book ? [`From ${s.book.title}, by ${s.book.author}.`] : []), s.story, 'The lesson. ' + s.lesson, 'Try this. ' + s.try]
    : [s.title + '.', ...s.body, s.lesson ? 'The lesson. ' + s.lesson : ''];
  speak(id, parts);
}, true);
if (/android/i.test(navigator.userAgent)) $('#androidTts').hidden = false;
$('#menuBtn').addEventListener('click', () => { fillVoices(); openSheet('#settings'); });
document.querySelectorAll('input[name=narrator]').forEach(r => {
  r.checked = r.value === store.get('trueline.narrator', 'recorded');
  r.addEventListener('change', () => store.set('trueline.narrator', r.value));
});
$('#voiceSel').addEventListener('change', e => store.set('trueline.voice', e.target.value));
$('#rateSel').value = store.get('trueline.rate', 1);
$('#rateVal').textContent = (+$('#rateSel').value).toFixed(2).replace(/0$/, '') + '×';
$('#rateSel').addEventListener('input', e => { store.set('trueline.rate', +e.target.value); $('#rateVal').textContent = (+e.target.value).toFixed(2).replace(/0$/, '') + '×'; });
$('#voiceTest').addEventListener('click', () => speak('test', ['This is how true stories will sound when Trueline reads them to you.']));

// ---- story details: popover + copy to clipboard for feedback
function detailsText(s) {
  return ['Trueline story details', ...Object.entries(s.meta).map(([k, v]) => `${k}: ${v}`)].join('\n');
}
function showDetails(s) {
  const txt = detailsText(s);
  const pop = $('#details');
  pop.querySelector('.pop-body').innerHTML = `<h3>${esc(s.title)}</h3>` +
    Object.entries(s.meta).slice(1).map(([k, v]) => `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('') +
    `<button class="pill" id="copyDetails">Copy</button>`;
  pop.querySelector('#copyDetails').onclick = () => (navigator.clipboard && navigator.clipboard.writeText
    ? navigator.clipboard.writeText(txt).then(() => toast('Copied'), () => toast('Copy failed'))
    : toast('Copy not supported'));
  pop.hidden = false;
  pushBack();
}
$('#details').addEventListener('click', e => {
  if (e.target.id === 'details' || e.target.closest('[data-pop-close]')) { if (history.state && history.state.tl) history.back(); else $('#details').hidden = true; }
});
// story details are a debug aid: a Settings switch (on for now; off by default before any public release)
const applyDebug = () => document.body.classList.toggle('no-details', !store.get('trueline.details', true));
applyDebug();
$('#detailsToggle').checked = store.get('trueline.details', true);
$('#detailsToggle').addEventListener('change', e => { store.set('trueline.details', e.target.checked); applyDebug(); });
$('#reportUrl').value = store.get(REPORT_KEY, '');
$('#reportUrl').addEventListener('change', e => { store.set(REPORT_KEY, e.target.value.trim()); report(0); });
document.addEventListener('click', e => {           // details button inside the reader / info sheets
  const b = e.target.closest('[data-details]'); if (!b) return;
  showDetails(all.find(x => x.id === b.dataset.details));
});

// ---- saved stories and saved lessons
function paintSaved(id) {
  document.querySelectorAll(`[data-save="${id}"]`).forEach(b => { const s = all.find(x => x.id === id); b.outerHTML = saveBtn(s, b.className); });
  const chip = cats.querySelector('[data-cat=Saved]');
  if (chip) chip.innerHTML = `${icons.markOn}Saved${Object.keys(saved).length ? ' ' + Object.keys(saved).length : ''}`;
  if (state.cat === 'Saved') { const h = feed.querySelector('.saved-head'); if (h) h.outerHTML = savedHeader(); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-save]');
  if (b) {
    e.stopPropagation();
    const id = b.dataset.save;
    if (saved[id]) delete saved[id]; else saved[id] = Date.now();
    store.set('trueline.saved', saved); paintSaved(id);
    return;
  }
  const k = e.target.closest('[data-keep]');
  if (k) {
    e.stopPropagation();
    const id = k.dataset.keep;
    if (lessons[id]) delete lessons[id]; else lessons[id] = Date.now();
    store.set('trueline.lessons', lessons);
    document.querySelectorAll(`[data-keep="${id}"]`).forEach(x => { x.setAttribute('aria-pressed', !!lessons[id]); x.textContent = lessons[id] ? '✓ Lesson saved' : '＋ Save lesson'; });
    if (state.cat === 'Saved') { const h = feed.querySelector('.saved-head'); if (h) h.outerHTML = savedHeader(); }
    return;
  }
  const a = e.target.closest('[data-saved-act]');
  if (a) { e.stopPropagation(); a.dataset.savedAct === 'lessons' ? openLessons() : exportSaved(); }
}, true);
function savedHeader(empty) {
  const n = Object.keys(saved).length, m = Object.keys(lessons).length;
  const list = Object.entries(saved).sort((a, b) => b[1] - a[1]).map(([id]) => all.find(x => x.id === id)).filter(Boolean);
  const kind = { video: 'Reel', text: 'Article', idea: 'Lesson card' };
  const ico = { video: icons.play,
    text: '<svg viewBox="0 0 24 24"><path d="M3 5.5c3-1.5 6-1.5 9 .5 3-2 6-2 9-.5V19c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z"/><path d="M12 6v13.5"/></svg>',
    idea: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></svg>' };
  return `<div class="card saved-head"><div class="saved-inner">
    <div class="brand big" style="font-size:34px">Saved</div>
    <p>${n} ${n === 1 ? 'story' : 'stories'} · ${m} ${m === 1 ? 'lesson' : 'lessons'}</p>
    <div class="row-btns" style="justify-content:center;flex-wrap:wrap;margin-bottom:14px">
      <button class="pill" data-saved-act="lessons">My lessons (${m})</button>
      <button class="pill" data-saved-act="export">Copy list</button>
    </div>
    ${empty || !list.length ? '<p class="set-note">Tap the ribbon on any story to save it here, or “＋ Save lesson” under a lesson.</p>' :
      `<ul class="saved-list">${list.map(x => `<li><button data-open="${esc(x.id)}">
        <span class="si">${ico[x.type]}</span>
        <span class="st"><b>${esc(x.type === 'idea' ? x.idea : x.title)}</b><small>${kind[x.type]} · ${esc(x.category)} · ${esc(x.year)}${read.has(x.id) ? ' · ✓ Read' : ''}</small></span>
      </button></li>`).join('')}</ul>`}
  </div></div>`;
}
// tap a saved item: jump to its card and play it (reel), open it (article), or show it (lesson card)
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open]'); if (!b) return;
  e.stopPropagation();
  const id = b.dataset.open, s = all.find(x => x.id === id);
  const card = feed.querySelector(`.card[data-id="${id}"]`); if (!card) return;
  card.scrollIntoView({ behavior: 'instant', block: 'start' });
  activate(card);
  if (s.type === 'video') { video.muted = muted; if (video.ended) video.currentTime = 0; video.play().catch(() => showState(card, true)); }
  else if (s.type === 'text') openReader(s);
}, true);
function openLessons() {
  const list = Object.entries(lessons).sort((a, b) => b[1] - a[1]).map(([id]) => all.find(x => x.id === id)).filter(Boolean);
  $('#lessonsScroll').innerHTML = `<div class="article info-pad"><h1>My lessons</h1>` +
    (list.length ? list.map(s => `<div class="box"><b>${esc(s.type === 'idea' ? s.idea : s.title)}</b>${esc(s.lesson)}
      <button class="keep" data-keep="${esc(s.id)}" aria-pressed="true">✓ Lesson saved</button></div>`).join('')
      : '<p class="set-note">No lessons saved yet. Tap “＋ Save lesson” under any lesson.</p>') +
    `<button class="pill" data-saved-act="export" style="margin-top:10px">Copy list</button></div>`;
  openSheet('#lessons');
}
function exportSaved() {
  const st = Object.entries(saved).sort((a, b) => b[1] - a[1]).map(([id]) => all.find(x => x.id === id)).filter(Boolean);
  const ls = Object.entries(lessons).sort((a, b) => b[1] - a[1]).map(([id]) => all.find(x => x.id === id)).filter(Boolean);
  const txt = ['My Trueline list', '', 'Saved stories:', ...(st.length ? st.map(s => `- ${s.title} (${s.category}, ${s.year})`) : ['- none']),
    '', 'Saved lessons:', ...(ls.length ? ls.map(s => `- ${s.type === 'idea' ? s.idea : s.title}: ${s.lesson}`) : ['- none'])].join('\n');
  (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt).then(() => toast('List copied'), () => toast('Copy failed')) : toast('Copy not supported'));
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
  report(1500);   // owner only: catch up on marks made while offline
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
