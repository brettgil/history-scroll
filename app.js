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
let started = false;
const positions = {};   // where each story's playback was left, so reopening resumes there

// one shared <video> for reels, played inside the story page
const video = document.createElement('video');
video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', '');
video.preload = 'auto'; video.loop = false;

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
function anecdoteBox(s) {
  const a = s.anecdote; if (!a) return '';
  return `<div class="box story"><b>The story${a.fromBook ? '' : ' · from outside the book'}</b><strong>${esc(a.title)}</strong>${esc(a.text)}</div>`;
}
function picNote(s) {
  return s.book ? 'The picture is an original illustration. This card sums up one of the book’s ideas in our own words; read the book for the full argument.' : s.imageCredit ? 'The picture is a real photo; its tag links to the source and license.' : 'The picture is an AI illustration.';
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
  const hay = [s.title, s.hook, s.category, s.year, ...(s.tags || []), s.transcript || '', s.story || '', s.lesson || '', s.idea || '', s.anecdote ? s.anecdote.title + ' ' + s.anecdote.text : '', s.book ? s.book.title + ' ' + s.book.author : '', ...(s.body || [])].join(' ').toLowerCase();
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
function durLabel(s) {
  return s.secs ? `${Math.max(1, Math.round(s.secs / 60))} min` : s.minutes ? `${s.minutes} min` : 'Play';
}
function heroImg(s) { return s.type === 'video' ? s.video.poster : s.type === 'idea' ? s.image : s.gallery[0].src; }
function reelLabel(s) { return `<span class="ai">${s.photoCredits ? 'Real photos · credits below' : 'AI illustration'}</span>`; }
// every story type looks and works the same in the feed: tap anywhere to open it, then press play
function cardHTML(s) {
  const isRead = read.has(s.id);
  const tag = `<button class="tag" data-act="details" aria-label="Story details">ⓘ ${esc(s.meta.Version.split(' ')[0])}</button>`;
  const kicker = `<div class="kicker" style="--c:var(--cat-${esc(s.category)})">${esc(s.category)} · ${esc(s.year)}${tag}${isNew(s) ? '<span class="new">New</span>' : ''}${isRead ? readBadge() : ''}</div>`;
  const label = s.type === 'video' ? reelLabel(s).replace(' · credits below', '') : s.type === 'idea' ? imgTag({ credit: s.imageCredit, label: s.imageLabel }) : imgTag(s.gallery[0]);
  return `<article class="card" data-id="${esc(s.id)}" data-type="${esc(s.type)}">
    <img class="bg" src="${esc(heroImg(s))}" alt="" loading="lazy" decoding="async">
    <div class="shade"></div>
    ${label}
    <div class="meta">${kicker}<h2 class="title">${esc(s.type === 'idea' ? s.idea : s.title)}</h2>${bookLine(s)}<p class="hook">${esc(s.hook)}</p>
      <div class="row-btns"><span class="playbadge">${icons.play}${durLabel(s)}</span><button class="pill play3" data-act="play3" aria-label="Play three stories in a row, starting here">${icons.play}Play ${SET}</button>${saveBtn(s, 'pill')}</div>
    </div>
  </article>`;
}

function render() {
  view = order.filter(matches);
  if (state.cat === 'Saved') view.sort((a, b) => saved[b.id] - saved[a.id]);
  if (!view.length) {
    feed.innerHTML = state.cat === 'Saved' ? savedHeader(true) : `<div class="empty"><div><p style="font-size:20px;color:var(--ink)">Nothing here yet.</p>
      <p>${state.hideRead ? 'You have read everything that matches. Turn off “Hide read” to see them again.' : 'Try another search or category.'}</p></div></div>`;
  } else {
    feed.innerHTML = (state.cat === 'Saved' ? savedHeader() : '') + view.map(cardHTML).join('');
  }
  feed.scrollTop = 0;
}

// ---- interactions: tap anywhere on a card opens the story
feed.addEventListener('click', e => {
  if (e.target.closest('a')) return;          // source links open on their own
  const card = e.target.closest('.card'); if (!card) return;
  const s = all.find(x => x.id === card.dataset.id); if (!s) return;
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'unread') return setRead(s.id, false);
  if (act === 'details') return showDetails(s);
  if (act === 'play3') return playSet([s, ...pickNext(s.id, SET - 1, new Set([s.id]))]);
  openReader(s);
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
});

// ---- sheets
function openSheet(id) {
  const sh = $(id); const wasOpen = !sh.hidden; sh.hidden = false;
  const sc = sh.querySelector('.sheet-scroll');
  if (sc) { sc.scrollTop = 0; requestAnimationFrame(() => { sc.scrollTop = 0; }); }   // always open at the top
  if (!wasOpen) pushBack();   // "Next lesson" swaps content in an open panel: one back press still closes it
}
function closeSheet(sh) {
  sh.hidden = true;
  if (sh.id === 'reader') { stopPlayer(); queue = null; }
  stopSpeaking();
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
  const s = all.find(x => x.id === n.dataset.next); if (s) openReader(s);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-toggle-read]'); if (!b) return;
  const id = b.dataset.toggleRead; setRead(id, !read.has(id));
});
function photoCreditsHTML(s) {   // reels made from real photos: one credit line per picture
  if (!s.photoCredits) return '';
  return `<div class="sources"><h3>Photo credits</h3>${s.photoCredits.map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.caption)} · ${esc(c.label)}${c.author && c.author !== 'Unknown' ? ' · ' + esc(c.author) : ''}</a>`).join('')}</div>`;
}
function sourcesHTML(s, ai) {
  const det = `<button class="pill" data-details="${esc(s.id)}" style="margin:18px 0 0 8px">ⓘ Story details</button>`;
  const lesson = s.lesson && s.type !== 'idea' ? lessonBox(s) : '';
  return `${lesson}${toggleBtn(s)} ${saveBtn(s, 'pill')}${det}<div class="sources"><h3>Sources</h3>${s.sources.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join('')}
    <p class="note">${ai} ${s.book ? 'Checked against the sources above.' : 'Facts are from the sources above and were checked by a separate review.'}</p></div>`;
}

// ---- story page: same layout for every type. Picture area on top with one big play button,
// text below. While narration plays the pictures move: articles slide through their photos,
// lesson cards slowly pan and zoom their one picture, reels play their video.
const ctrls = `<button class="bigplay" data-pl="toggle" aria-label="Play">${icons.play}</button>
  <div class="pbar"><button data-pl="back" aria-label="Back 10 seconds">${icons.back}</button><div class="seek" data-pl="seek"><i></i></div><span class="time">0:00</span></div>`;
function heroHTML(s) {
  if (s.type === 'video') return `<div class="hero reel" data-kind="video"><div class="stage" data-pl="tap"><img class="still" src="${esc(s.video.poster)}" alt=""></div>${reelLabel(s)}${ctrls}</div>`;
  if (s.type === 'idea') return `<div class="hero" data-kind="kb"><div class="stage" data-pl="tap"><img class="kb" src="${esc(s.image)}" alt=""></div>${imgTag({ credit: s.imageCredit, label: s.imageLabel })}${ctrls}</div>`;
  return `<div class="hero" data-kind="slides"><div class="gallery" data-pl="tap">${s.gallery.map((g, i) => `<figure class="${i ? '' : 'on'}"><img src="${esc(g.src)}" alt="" ${i ? 'loading="lazy"' : ''}>${imgTag(g)}</figure>`).join('')}</div>${ctrls}</div>
    <div class="dots">${s.gallery.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><p class="cap">${esc(s.gallery[0].caption || '')}</p>`;
}
const kick = s => `<div class="kicker" style="--c:var(--cat-${esc(s.category)})">${esc(s.category)} · ${esc(s.year)}</div>`;
function openReader(s, set = null) {   // set: the autoplay queue this story belongs to; opening a story any other way ends autoplay
  stopPlayer();
  queue = set;
  hold.delete(s.id);
  const sc = $('#readerScroll');
  let body;
  if (s.type === 'idea') {
    body = `<h1>${esc(s.idea)}</h1>${bookLine(s)}
      <div class="row-btns" style="margin:6px 0 14px">${saveBtn(s, 'pill')}</div>
      <p>${esc(s.story)}</p>
      ${anecdoteBox(s)}
      ${lessonBox(s)}
      <div class="box try"><b>Try this</b>${esc(s.try)}</div>
      <div class="endmark" id="endmark">— End —</div>
      ${nextInBook(s) ? `<button class="pill nextles" data-next="${esc(nextInBook(s).id)}">Next lesson: ${esc(nextInBook(s).idea)} →</button>` : s.book ? `<p class="bookline">${s.book.n < s.book.of ? `More lessons from ${esc(s.book.title)} are coming soon.` : `You finished ${esc(s.book.title)}.`}</p>` : ''}
      ${sourcesHTML(s, picNote(s))}`;
  } else if (s.type === 'video') {
    body = `<h1>${esc(s.title)}</h1>
      <div class="row-btns" style="margin:6px 0 14px">${saveBtn(s, 'pill')}</div>
      ${(s.paragraphs || [s.transcript]).map(p => `<p>${esc(p)}</p>`).join('')}
      <div class="endmark" id="endmark">— End —</div>
      ${photoCreditsHTML(s)}${sourcesHTML(s, s.photoCredits ? 'Video pictures are real photos and archival images, credited above.' : 'Video pictures are AI illustrations, not historical footage.')}`;
  } else {
    body = `<h1>${esc(s.title)}</h1>
      <div class="row-btns" style="margin:6px 0 14px">${saveBtn(s, 'pill')}</div>
      ${s.body.map(p => `<p>${esc(p)}</p>`).join('')}
      <div class="endmark" id="endmark">— End —</div>
      ${sourcesHTML(s, s.gallery.every(g => g.credit) ? 'Photos link to their sources.' : s.gallery.some(g => g.credit) ? 'Some pictures are real photos (linked to their source); the rest are AI illustrations.' : 'Pictures are AI illustrations, not historical photographs.')}`;
  }
  sc.innerHTML = heroHTML(s) + `<div class="article">${kick(s)}${body}</div>`;
  openSheet('#reader');
  setupPlayer(s, sc);
  if (queue) P.hero.insertAdjacentHTML('beforeend', `<div class="qbar"><span>Story ${queue.i + 1} of ${queue.list.length}</span><button data-q="skip">Skip ›</button></div>`);
  const end = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { markRead(s.id); end.disconnect(); } }, { root: sc, threshold: 0.5 });
  end.observe(sc.querySelector('#endmark'));
}

// ---- autoplay: an opt-in run of three stories, then a stop with "Play 3 more"
const SET = 3;
let queue = null;   // {list, i, seen}; seen = ids already played in this run, so "more" never repeats them
const nameOf = s => s.type === 'idea' ? s.idea : s.title;
function pickNext(fromId, n, seen) {   // the next stories in the feed after this one, unread first, wrapping at the end
  const at = view.findIndex(s => s.id === fromId) + 1;
  const rest = [...view.slice(at), ...view.slice(0, at)].filter(s => !seen.has(s.id) && (s.audio || s.video));
  return [...rest.filter(s => !read.has(s.id)), ...rest.filter(s => read.has(s.id))].slice(0, n);
}
function playSet(list, seen = new Set()) {   // must run inside a tap
  list.forEach(s => seen.add(s.id));
  // iPhone only lets a media element start by itself after a tap has loaded or played it. Reels and narration use
  // two elements, so the tap also loads the one the first story doesn't use (which buffers that later story too).
  const isReel = s => s.type === 'video';
  const other = list.find(s => isReel(s) !== isReel(list[0]));
  if (other) { const m = isReel(other) ? video : narr; m.src = isReel(other) ? other.video.src : other.audio; m.load(); }
  playAt({ list, i: 0, seen });
}
function playAt(set) {
  const s = set.list[set.i];
  openReader(s, set);
  feed.querySelector(`.card[data-id="${s.id}"]`)?.scrollIntoView({ behavior: 'instant' });   // closing lands on the story you were on
  toggle();
}
function advance() {
  if (queue.i + 1 < queue.list.length) return playAt({ ...queue, i: queue.i + 1 });
  if (P.media) P.media.pause();
  const next = pickNext(P.s.id, SET, queue.seen);
  P.hero.querySelector('.qend')?.remove();
  P.hero.insertAdjacentHTML('beforeend', `<div class="qend">
    ${next.length ? `<b>Up next</b><ul>${next.map(s => `<li>${esc(nameOf(s))}</li>`).join('')}</ul>
    <button class="pill primary" data-q="more">Play ${next.length} more</button>` : '<b>That’s everything in this list</b>'}
    <button class="pill" data-q="done">Done</button></div>`);
  queue.next = next;
}
$('#reader').addEventListener('click', e => {
  const a = e.target.closest('[data-q]')?.dataset.q; if (!a || !queue) return;
  if (a === 'skip') advance();
  if (a === 'more') playSet(queue.next, queue.seen);
  if (a === 'done') $('#reader [data-close]').click();
});

// ---- the player
const narr = new Audio(); narr.preload = 'none';
const SWIPE_HOLD = 8000;   // ms a photo you swiped to stays up before narration may move it
let P = null;   // {s, hero, media, kind, n, slide, auto, target, touching, holdUntil, raf}; auto = photo the narration last asked for
const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const rate = () => +store.get('trueline.rate', 1);
function setupPlayer(s, sc) {
  const hero = sc.querySelector('.hero');
  P = { s, hero, kind: hero.dataset.kind, slide: 0, auto: 0, target: null, touching: false, holdUntil: 0, raf: 0, n: s.gallery ? s.gallery.length : 1 };
  if (P.kind === 'video') {
    P.media = video;
    if (video.getAttribute('src') !== s.video.src) video.src = s.video.src;
    video.poster = s.video.poster; video.muted = false;
    hero.querySelector('.stage').prepend(video);
  } else if (s.audio) {
    P.media = narr;
    if (narr.getAttribute('src') !== s.audio) { narr.src = s.audio; narr.preload = 'metadata'; }
  } else P.media = null;   // no recording: phone voice, no progress bar
  if (!P.media) hero.querySelector('.pbar').hidden = true;
  const at = positions[s.id] || 0;
  if (P.media && at) {
    const go = () => { try { P.media.currentTime = at; } catch {} paint(); };
    P.media.readyState >= 1 ? go() : P.media.addEventListener('loadedmetadata', go, { once: true });
  }
  if (P.kind === 'slides') {
    const gal = hero.querySelector('.gallery');
    const me = P;
    gal.addEventListener('scroll', () => {
      const i = Math.round(gal.scrollLeft / gal.clientWidth);
      if (me.target != null && i !== me.target) return;   // passing other photos on the way to an automatic slide
      me.target = null; showSlide(i, false);
    }, { passive: true });
    // a swipe wins over the automatic slides: they wait for the finger to lift, plus SWIPE_HOLD
    const hand = e => { me.target = null; me.touching = !!(e.touches && e.touches.length); me.holdUntil = Date.now() + SWIPE_HOLD; };
    ['touchstart', 'touchend', 'touchcancel', 'wheel'].forEach(ev => gal.addEventListener(ev, hand, { passive: true }));
  }
  paint();
}
function stopPlayer() {
  if (!P) return;
  if (P.media) {
    if (P.media.currentTime && !P.media.ended) positions[P.s.id] = P.media.currentTime; else delete positions[P.s.id];
    P.media.pause();
  }
  if (video.parentNode) video.parentNode.removeChild(video);
  cancelAnimationFrame(P.raf);
  if (speakingId) stopSpeaking();
  P = null;
}
function playing() { return P && (P.media ? !P.media.paused && !P.media.ended : speakingId === P.s.id); }
function toggle() {
  if (!P) return;
  if (!P.media) {   // fallback: phone voice
    if (speakingId === P.s.id) stopSpeaking(); else speak(P.s.id, ttsParts(P.s));
    return paint();
  }
  const m = P.media;
  if (m.paused || m.ended) {
    if (m.ended) m.currentTime = 0;
    m.playbackRate = rate();
    m.play().catch(() => toast('Could not play audio'));
  } else m.pause();
}
function showSlide(i, scroll) {
  if (!P || P.kind !== 'slides') return;
  i = Math.max(0, Math.min(P.n - 1, i));
  if (i === P.slide && !scroll) return;
  P.slide = i;
  const h = P.hero, gal = h.querySelector('.gallery');
  gal.querySelectorAll('figure').forEach((f, k) => f.classList.toggle('on', k === i));
  $('#readerScroll').querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  const cap = $('#readerScroll').querySelector('.cap'); if (cap) cap.textContent = P.s.gallery[i].caption || '';
  if (scroll) { P.target = i; gal.scrollTo({ left: i * gal.clientWidth, behavior: 'smooth' }); }
}
function paint() {
  if (!P) return;
  const on = playing(), h = P.hero;
  h.classList.toggle('playing', on);
  const big = h.querySelector('.bigplay');
  big.innerHTML = on ? icons.pause : icons.play; big.setAttribute('aria-label', on ? 'Pause' : 'Play');
  const m = P.media; if (!m) return;
  const d = m.duration || P.s.secs || 0, t = m.currentTime || 0, p = d ? Math.min(1, t / d) : 0;
  h.querySelector('.seek i').style.width = (p * 100) + '%';
  h.querySelector('.time').textContent = on || t ? `${fmt(t)} / ${fmt(d)}` : fmt(d);
  if (P.kind === 'kb') h.querySelector('.kb').style.transform = `scale(${1.02 + 0.16 * p}) translate(${-3 * p}%, ${-2.5 * p}%)`;
  if (P.kind === 'slides' && on && !P.dragging && !P.touching && Date.now() >= P.holdUntil) {
    const i = Math.min(P.n - 1, Math.floor(p * P.n));
    if (i !== P.auto) { P.auto = i; showSlide(i, true); }   // only when narration reaches a new photo, so a swiped-to photo stays
  }
  if (p >= 0.5) markRead(P.s.id);
}
function loop() { paint(); if (playing()) P.raf = requestAnimationFrame(loop); }
[video, narr].forEach(m => {
  m.addEventListener('play', () => { if (P && P.media === m) { P.hero.querySelector('.qend')?.remove(); cancelAnimationFrame(P.raf); loop(); } });
  ['pause', 'ended', 'loadedmetadata', 'seeked'].forEach(ev => m.addEventListener(ev, () => { if (P && P.media === m) paint(); }));
  m.addEventListener('ended', () => { if (P && P.media === m) { delete positions[P.s.id]; if (queue) advance(); } });
});
$('#reader').addEventListener('click', e => {
  const b = e.target.closest('[data-pl]'); if (!b || !P || e.target.closest('a')) return;
  const a = b.dataset.pl;
  if (a === 'toggle' || a === 'tap') toggle();
  if (a === 'back' && P.media) { P.holdUntil = 0; P.media.currentTime = Math.max(0, P.media.currentTime - 10); paint(); }
});
// drag along the bar to seek
$('#reader').addEventListener('pointerdown', e => {
  const bar = e.target.closest('.seek'); if (!bar || !P || !P.media || !(P.media.duration || P.s.secs)) return;
  e.preventDefault(); P.dragging = true;
  const seek = ev => {
    if (!bar.isConnected) return;   // autoplay moved on to the next story mid-drag
    const r = bar.getBoundingClientRect(), p = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
    try { P.media.currentTime = p * (P.media.duration || P.s.secs); } catch {}
    paint();
    if (P.kind === 'slides') { P.holdUntil = 0; P.auto = Math.min(P.n - 1, Math.floor(p * P.n)); showSlide(P.auto, true); }
  };
  seek(e); bar.classList.add('drag');
  const up = () => { bar.classList.remove('drag'); if (P) P.dragging = false; window.removeEventListener('pointermove', seek); window.removeEventListener('pointerup', up); };
  window.addEventListener('pointermove', seek); window.addEventListener('pointerup', up);
});

// ---- read aloud (free, on-device voices)
const tts = window.speechSynthesis;
let voices = [], speakingId = null;
const voicePref = () => '';   // voice picker removed: every story has recorded Kokoro audio; phone voice is a silent fallback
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
if (tts) tts.getVoices();   // warm up the phone-voice fallback (used only if a story has no recorded audio)
function stopSpeaking() {
  if (tts) tts.cancel();
  speakingId = null;
  paint();
}
function speak(id, parts) {
  stopSpeaking();
  if (!tts) return toast('No voices on this device');
  speakingId = id;
  const v = pickVoice(), rate = +store.get('trueline.rate', 1);
  parts.filter(Boolean).forEach((t, i, arr) => {        // one utterance per paragraph: iOS cuts off long ones
    const u = new SpeechSynthesisUtterance(t);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate;
    if (i === arr.length - 1) u.onend = () => { if (speakingId === id) stopSpeaking(); };
    tts.speak(u);
  });
}
function ttsParts(s) {
  return s.type === 'idea'
    ? [s.idea + '.', ...(s.book ? [`From ${s.book.title}, by ${s.book.author}.`] : []), s.story, ...(s.anecdote ? ['The story. ' + s.anecdote.title + '. ' + s.anecdote.text] : []), 'The lesson. ' + s.lesson, 'Try this. ' + s.try]
    : [s.title + '.', ...(s.body || [s.transcript]), s.lesson ? 'The lesson. ' + s.lesson : ''];
}
$('#menuBtn').addEventListener('click', () => openSheet('#settings'));
$('#rateSel').value = store.get('trueline.rate', 1);
$('#rateVal').textContent = (+$('#rateSel').value).toFixed(2).replace(/0$/, '') + '×';
$('#rateSel').addEventListener('input', e => { store.set('trueline.rate', +e.target.value); if (P && P.media) P.media.playbackRate = +e.target.value; $('#rateVal').textContent = (+e.target.value).toFixed(2).replace(/0$/, '') + '×'; });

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
// ---- backup code: copy reads, saves and settings as one text code, paste it on another phone to restore.
// No server: the code is the data (base64 JSON with a short checksum). Restoring merges: reads and saves are a union.
function b64dec(str) { return decodeURIComponent(escape(atob(str))); }
// tl2 codes use lowercase base32 so a chat app, keyboard or autocorrect changing letter case can't break them
const B32 = 'abcdefghijklmnopqrstuvwxyz234567';
function b32enc(str) {
  const bytes = new TextEncoder().encode(str); let out = '', bits = 0, val = 0;
  for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits) out += B32[(val << (5 - bits)) & 31];
  return out;
}
function b32dec(str) {
  const out = []; let bits = 0, val = 0;
  for (const ch of str) { const i = B32.indexOf(ch); if (i < 0) throw new Error('bad'); val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(out));
}
function sum(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) >>> 0; return h.toString(36); }
function backupCode() {
  const data = { v: 1, at: new Date().toISOString(), read: [...read], saved, lessons,
    settings: { rate: store.get('trueline.rate', 1), hideRead: state.hideRead, details: store.get('trueline.details', true), reportUrl: store.get(REPORT_KEY, '') } };
  const body = b32enc(JSON.stringify(data));
  return 'tl2:' + body + '.' + sum(body);
}
function parseBackup(raw) {
  // strip whitespace, zero-width chars and stray backticks/quotes that chat apps add when copying
  const c = String(raw || '').replace(/[\s​-‍﻿`'"‘’“”]+/g, '');
  if (!c) throw new Error('Paste a backup code first.');
  const m = c.match(/tl([12]):/i);   // prefix is case-insensitive; the checksum guards the rest
  if (!m) throw new Error('That isn’t a Trueline backup code. It should start with tl2: (or TL1:)');
  const v2 = m[1] === '2';
  let [body, chk] = c.slice(m.index + 4).split('.');
  if (v2 && body && chk) { body = body.toLowerCase(); chk = chk.toLowerCase(); }
  if (!body || !chk || sum(body) !== chk) throw new Error('This code is incomplete or changed. Copy the whole code again.');
  let d; try { d = JSON.parse(v2 ? b32dec(body) : b64dec(body)); } catch { throw new Error('This code can’t be read. Copy the whole code again.'); }
  const isMap = o => o && typeof o === 'object' && !Array.isArray(o) && Object.values(o).every(t => typeof t === 'number');
  if (!d || d.v !== 1 || !Array.isArray(d.read) || !d.read.every(x => typeof x === 'string') || !isMap(d.saved || {}) || !isMap(d.lessons || {}))
    throw new Error('This code can’t be read. Copy the whole code again.');
  return d;
}
function applyBackup(d) {
  const before = { r: read.size, s: Object.keys(saved).length, l: Object.keys(lessons).length };
  d.read.forEach(id => read.add(id));
  for (const [id, t] of Object.entries(d.saved || {})) saved[id] = Math.max(saved[id] || 0, t);
  for (const [id, t] of Object.entries(d.lessons || {})) lessons[id] = Math.max(lessons[id] || 0, t);
  store.set(READ_KEY, [...read]); store.set('trueline.saved', saved); store.set('trueline.lessons', lessons);
  const st = d.settings || {};
  if (typeof st.rate === 'number' && st.rate >= 0.7 && st.rate <= 1.4) store.set('trueline.rate', st.rate);
  if (typeof st.hideRead === 'boolean') store.set('trueline.hideRead', st.hideRead);
  if (typeof st.details === 'boolean') store.set('trueline.details', st.details);
  if (typeof st.reportUrl === 'string' && /^https:\/\//.test(st.reportUrl) && !store.get(REPORT_KEY, '')) store.set(REPORT_KEY, st.reportUrl);
  return { r: read.size - before.r, s: Object.keys(saved).length - before.s, l: Object.keys(lessons).length - before.l };
}
function showBackupMsg(t) { const m = $('#backupMsg'); m.textContent = t; m.hidden = false; }
$('#backupCopy').addEventListener('click', () => {
  const code = backupCode(), out = $('#backupOut');
  out.value = code; out.hidden = false;
  const fallback = () => { out.focus(); out.setSelectionRange(0, code.length); showBackupMsg('Select all the code above and copy it.'); };
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(code).then(() => { toast('Backup code copied'); showBackupMsg(`Copied: ${read.size} read, ${Object.keys(saved).length} saved. Paste it into Settings > Backup on the other phone.`); }, fallback);
  else fallback();
});
$('#backupOut').addEventListener('focus', e => e.target.select());
$('#backupRestore').addEventListener('click', () => {
  let d; try { d = parseBackup($('#backupIn').value); } catch (err) { showBackupMsg(err.message); return; }
  const n = applyBackup(d);
  report(0);
  showBackupMsg(`Restored: ${n.r} new read, ${n.s} new saved, ${n.l} new lessons. Reloading…`);
  toast('Backup restored');
  setTimeout(() => location.reload(), 1200);
});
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
// tap a saved item: open its story page
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open]'); if (!b) return;
  e.stopPropagation();
  const s = all.find(x => x.id === b.dataset.open); if (s) openReader(s);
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
