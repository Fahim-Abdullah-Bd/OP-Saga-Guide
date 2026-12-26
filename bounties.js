/* Bounties page: builds the wanted posters from bounty-data.js and handles search (name OR bounty range), card order,
   the Status and Issued-by filters (dropdowns), Spoiler Safety (driven by "My Progress" in progress.js) and, on phones,
   the "reels" grid of small cards with a full-screen poster on tap.
   Every bounty has a first-appearance point (ch / ep / wit / la). The poster shows the NEWEST bounty the visitor has reached;
   the earlier ones move to the back of the poster as 1st, 2nd, 3rd ... (see bounty-data.js for how to enter the points). */
(function () {
  'use strict';

  /* ---------- parsing the search box (exposed for testing) ---------- */
  const UNIT = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9 };
  const N = '(\\d+(?:\\.\\d+)?)\\s*(k|m|b|thousand|million|billion)?';
  const RE = {
    range: new RegExp('^' + N + '\\s*(?:-|–|—|to)\\s*' + N + '$'),
    min:   new RegExp('^(?:>=?|over|above|at least|more than)\\s*' + N + '$'),
    plus:  new RegExp('^' + N + '\\s*\\+$'),
    max:   new RegExp('^(?:<=?|under|below|at most|less than)\\s*' + N + '$'),
    one:   new RegExp('^' + N + '$')
  };
  const num = (n, u) => parseFloat(n) * (UNIT[u] || 1);
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function parse(input) {
    const raw = norm(input).trim();
    const s = raw.replace(/[,฿$]/g, '').replace(/\bberr(?:y|ies)\b/g, '').trim();
    let m, range = null;
    if (!s) return { text: '', range: null };
    if ((m = s.match(RE.range))) {
      const a = num(m[1], m[2] || m[4]), b = num(m[3], m[4]);          // "1-3b" -> both in billions
      range = { min: Math.min(a, b), max: Math.max(a, b) };
    } else if ((m = s.match(RE.min)) || (m = s.match(RE.plus))) range = { min: num(m[1], m[2]), max: Infinity };
    else if ((m = s.match(RE.max))) range = { min: 0, max: num(m[1], m[2]) };
    else if ((m = s.match(RE.one))) range = { min: num(m[1], m[2]), max: num(m[1], m[2]) };
    if (range && Math.max(range.min, isFinite(range.max) ? range.max : range.min) >= 1000) return { text: '', range };
    return { text: raw, range: null };                                  // otherwise it is a name search
  }
  window.BOUNTY_PARSE = parse;

  const board = document.querySelector('#board');
  if (!board) return;

  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => n.toLocaleString('en-US');
  const short = n => n >= 1e9 ? +(n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'K' : String(n);
  const DATA = window.BOUNTY_DATA || [], DIR = window.BOUNTY_IMG_DIR || '';
  const FIRST = window.BOUNTY_FIRST || { ch: 1, ep: 1, wit: 1, la: [1, 1] };   // used for every bounty that has no point of its own yet
  const TABLE = window.BOUNTY_PTS || {};                            // bounty-points.js: name -> [[ch, ep, wit, [season, episode]], ...] oldest first
  const STATUS = window.BOUNTY_STATUS || {}, IMGS = window.BOUNTY_IMGS || {};   // bounty-timeline.js: active/inactive events and photo changes
  const ptOf = p => !p ? FIRST : Array.isArray(p) ? { ch: p[0], ep: p[1], wit: p[2], la: p[3] } : p;   // a point can be [ch,ep,wit,la] or {ch,ep,wit,la}
  const FINE = 'Because this work is a fiction, any resemblance to actual persons, living or dead, or real organizations is purely coincidental.';
  const FINE_CG = 'Bounty issued by the Cross Guild. Subject may be delivered either dead or alive.';
  const STAMP = 'INACTIVE';
  const CROWN = '<svg class="bn-ico crown" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 24L6 8L14 16L20 4L26 16L34 8L37 24Z" fill="#e3b341" stroke="#6b4e00" stroke-width="2" stroke-linejoin="round"/></svg>';
  const STAR = '<span class="bn-ico star" aria-hidden="true">★</span>';
  const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] || 'th'));   // 1st, 2nd, 3rd, 4th...

  /* ---------- Spoiler Safety: it comes from "My Progress" (progress.js) ---------- */
  const P = window.OPSG_PROGRESS || null;
  const rv = o => ({ ch: o.ch, ep: o.ep, wit: o.wit, la: o.la });  // where something is first revealed, in every medium
  const seen = r => !P || P.visible(r);                            // progress.js applies the prioritised medium

  /* ---------- data -> rows. Each row gets a list of bounties, OLDEST first, the current one (the number in the data) last ---------- */
  const rows = DATA.map(([name, amount, st, img, x], i) => {
    x = x || {};
    const past = (x.past || []).map(p => Array.isArray(p) ? { a: p[0], n: p[1] } : { a: p }).reverse();   // data lists them high -> low, so reverse
    const b = past.concat({ a: amount });
    const pts = Array.isArray(x.pts) ? x.pts : (TABLE[name] || []);   // points, one per bounty, oldest first (a row's own "pts" wins over bounty-points.js)
    if (Object.keys(TABLE).length && pts.length !== b.length) console.warn('Bounties: "' + name + '" has ' + b.length + ' bounties but ' + pts.length + ' points (missing ones use BOUNTY_FIRST).');
    b.forEach((e, k) => { e.pt = rv(ptOf(pts[k])); });
    /* active / inactive events: ["a"|"i"] first, then ["a"|"i", ch, ep, wit, la] ... ; an array = the newest bounty, {"1": [...]} = bounty number 1 (oldest) */
    const sraw = STATUS[name], stl = {};
    if (Array.isArray(sraw)) stl[b.length] = sraw;
    else if (sraw) Object.keys(sraw).forEach(k => { stl[k === 'cur' ? b.length : +k] = sraw[k]; });
    Object.keys(stl).forEach(k => { stl[k] = stl[k].map((e, n) => ({ inactive: e[0] === 'i', pt: n ? rv(ptOf(e.slice(1))) : null })); });
    /* photo changes: ["file", ch, ep, wit, la] or {img, ch, ep, wit, la}, oldest first */
    const imgs = (IMGS[name] || []).map(e => Array.isArray(e) ? { src: e[0], pt: rv(ptOf(e.slice(1))) } : { src: e.src || e.img, pt: rv(e) });
    return Object.assign({ id: i, name, amount, revoked: st === 'r', img: img || '' }, x, { b, st: stl, imgs });
  }).sort((a, b) => b.amount - a.amount);
  [...Object.keys(STATUS), ...Object.keys(IMGS)].forEach(n => { if (!DATA.some(d => d[0] === n)) console.warn('Bounties: bounty-timeline.js has "' + n + '", but bounty-data.js has no such name.'); });

  /* the poster as the visitor should see it right now (null = the character is not revealed yet) */
  function viewOf(r) {
    const s = r.b.filter(e => seen(e.pt));
    if (!s.length) return null;
    const cur = s[s.length - 1], idx = r.b.indexOf(cur), last = idx === r.b.length - 1;   // "last" = the newest bounty in the data has been reached
    const cg = last && r.cg ? r.cg : null;
    const brook = r.style === 'brook' && idx + 1 >= (r.styleFrom || r.b.length);   // the unique poster starts at bounty number "styleFrom" (default: the newest)
    const tl = r.st[idx + 1];                                      // active / inactive events of THIS bounty (bounty-timeline.js)
    let inactive;
    if (tl) { inactive = tl[0].inactive; tl.slice(1).forEach(e => { if (seen(e.pt)) inactive = e.inactive; }); }
    else inactive = !!(r.revoked && last && (!r.off || seen(rv(r.off))));   // old way: the row's "r" flag (+ optional "off" point)
    const im = r.imgs.filter(e => seen(e.pt)).pop();               // newest photo the visitor has reached
    return {
      r, amount: cur.a, min: !!(last && r.min), cg, brook, note: (last || brook) ? (r.note || '') : '',
      inactive, img: im ? im.src : r.img,
      past: s.slice(0, -1).map((e, k) => ({ a: e.a, n: e.n, nth: k + 1 })).reverse(),   // newest first, nth = 1st, 2nd ...
      flippable: !!cg || s.length > 1
    };
  }
  const titleOf = v => v.brook && v.r.title ? v.r.title : v.r.name;

  /* ---------- the big poster (desktop, and inside the full-screen view on phones) ---------- */
  function backHTML(v) {
    const r = v.r;
    let h = '<div class="bn-poster bn-face bn-back" aria-hidden="true">';
    if (v.cg) {
      const label = v.cg.n + ' ' + v.cg.kind + (v.cg.n > 1 ? 's' : '');
      h += '<h3 class="bn-btitle">CROSS GUILD</h3><p class="bn-bname">' + esc(titleOf(v)) + '</p><ul class="bn-list">' +
           '<li><span>Rank</span><b>' + esc(v.cg.rank) + '</b></li>' +
           '<li><span>Marks</span><b>' + esc(label) + '</b></li>' +
           (v.cg.def ? '<li><span>Default for this rank</span><b>฿' + fmt(v.cg.def) + '</b></li>' : '') +
           '<li class="cur"><span>This bounty</span><b>฿' + fmt(v.amount) + '</b></li></ul>' +
           '<p class="bn-note">A special bounty set by the Cross Guild. It does not follow the default rank rule.</p>';
    } else {
      h += '<h3 class="bn-btitle">PAST BOUNTIES</h3><p class="bn-bname">' + esc(titleOf(v)) + '</p><ul class="bn-list">' +
           '<li class="cur"><span>Current Bounty' + (v.min ? ' (at least)' : '') + '</span><b>฿' + fmt(v.amount) + '</b></li>' +
           v.past.map(p => '<li><span>' + ordinal(p.nth) + ' Bounty</span><b>฿' + fmt(p.a) + (p.n ? '<small>' + esc(p.n) + '</small>' : '') + '</b></li>').join('') +
           '</ul>' + (v.note ? '<p class="bn-note">' + esc(v.note) + '</p>' : '');
    }
    return h + '<p class="bn-bhint">↻ Tap to flip back</p></div>';
  }
  function buildCard(v) {
    const r = v.r, title = titleOf(v), el = document.createElement('article');
    el.className = 'bn-card' + (v.inactive ? ' rev' : '') + (v.cg ? ' cg' : '') + (v.brook ? ' brook' : '') + (v.flippable ? ' flippable' : '');
    el.setAttribute('aria-label', r.name + ', bounty ' + (v.min ? 'at least ' : '') + fmt(v.amount) + ' Berries' + (v.inactive ? ', inactive' : ''));
    const photo = v.img ? '<img src="' + esc(DIR + v.img) + '" alt="' + esc(r.name) + '" loading="lazy">' : '<span class="bn-q" aria-hidden="true">?</span>';
    const zoom = v.img ? '<button class="bn-zoom" type="button" aria-label="View the photo of ' + esc(r.name) + ' full size">⤢</button>' : '';
    const hint = v.flippable ? '<span class="bn-hint" aria-hidden="true">↻ ' + (v.cg ? 'Details' : 'Past bounties') + '</span>' : '';
    const icons = v.cg ? Array(v.cg.n).fill(v.cg.kind === 'crown' ? CROWN : STAR).join('') : '';
    el.innerHTML =
      '<div class="bn-flip"><div class="bn-poster bn-face bn-front">' +
        '<h3 class="bn-wanted">' + (v.cg ? 'REWARD' : 'WANTED') + '</h3>' +
        '<div class="bn-photo-wrap"><div class="bn-photo">' + photo + '</div>' + zoom + hint + '</div>' +
        (v.cg ? '<div class="bn-rank">' + icons + '</div>'
              : '<p class="bn-dead">' + (v.brook ? 'DEAD <small>or</small> ALIVE' : 'DEAD OR ALIVE') + '</p>') +
        '<h4 class="bn-name' + (title.length > 24 ? ' long' : '') + '"><span>' + esc(title) + '</span></h4>' +
        '<p class="bn-amount">' + (v.min ? '<span class="bn-min">at least</span> ' : '') + '฿' + fmt(v.amount) + '-</p>' +
        '<div class="bn-foot"><p class="bn-fine">' + (v.cg ? FINE_CG : FINE) + '</p>' + (v.cg ? '' : '<p class="bn-marine">MARINE</p>') + '</div>' +
        (v.inactive ? '<span class="bn-stamp">' + STAMP + '</span>' : '') +
      '</div>' + (v.flippable ? backHTML(v) : '') + '</div>';
    const img = el.querySelector('img');                                 // missing image -> question mark
    if (img) img.addEventListener('error', () => { img.parentNode.innerHTML = '<span class="bn-q" aria-hidden="true">?</span>'; const z = el.querySelector('.bn-zoom'); if (z) z.remove(); });
    if (v.flippable) { el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-pressed', 'false'); }
    return el;
  }
  function flip(c) {
    const on = c.classList.toggle('flipped');
    c.setAttribute('aria-pressed', on);
    c.querySelector('.bn-front').setAttribute('aria-hidden', on);
    c.querySelector('.bn-back').setAttribute('aria-hidden', !on);
  }
  const cardClick = e => {
    const z = e.target.closest('.bn-zoom') || (e.target.matches('.bn-photo img') ? e.target : null);   // the photo or the ⤢ button opens the viewer and never flips
    if (z) { openViewer(z.closest('.bn-photo-wrap'), z); return; }
    const c = e.target.closest('.bn-card.flippable'); if (c) flip(c);
  };
  const cardKey = e => {
    const c = e.target.closest && e.target.closest('.bn-card.flippable');
    if (c && c === e.target && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(c); }
  };

  /* ---------- PHONES: the small card (name, picture, bounty) ---------- */
  const mobile = window.matchMedia('(max-width: 700px)');          // same breakpoint as the rest of the site
  const reelData = new WeakMap();                                  // small card element -> view
  function buildReel(v) {
    const r = v.r, title = titleOf(v), el = document.createElement('div');
    el.className = 'bn-reel' + (v.inactive ? ' rev' : '') + (v.cg ? ' cg' : '') + (v.brook ? ' brook' : '');
    el.tabIndex = 0; el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'Open ' + r.name + ', bounty ' + (v.min ? 'at least ' : '') + fmt(v.amount) + ' Berries' + (v.inactive ? ', inactive' : ''));
    const photo = v.img ? '<img src="' + esc(DIR + v.img) + '" alt="' + esc(r.name) + '" loading="lazy" decoding="async">' : '<span class="bn-q" aria-hidden="true">?</span>';
    el.innerHTML = '<h3 class="bn-reel-name"><span>' + esc(title) + '</span></h3><div class="bn-reel-img">' + photo + '</div>' +
      '<p class="bn-reel-amt">' + (v.min ? '<span class="bn-min">at least</span> ' : '') + '฿' + fmt(v.amount) + '-</p>';
    const img = el.querySelector('img');
    if (img) img.addEventListener('error', () => { img.parentNode.innerHTML = '<span class="bn-q" aria-hidden="true">?</span>'; });
    reelData.set(el, v);
    return el;
  }

  /* the full-screen view: it holds the normal big poster, so it flips like on desktop */
  const reel = document.createElement('div');
  reel.className = 'bn-reel-view'; reel.hidden = true; reel.setAttribute('role', 'dialog'); reel.setAttribute('aria-modal', 'true');
  reel.innerHTML = '<div class="bn-reel-bar"><button class="bn-reel-back" type="button">← Back</button></div><div class="bn-reel-stage"></div>';
  document.body.appendChild(reel);
  const reelStage = reel.querySelector('.bn-reel-stage');
  let reelOpener = null, reelPushed = false, reelY = 0;
  function openReel(v, opener) {
    if (!v || !reel.hidden) return;
    reelStage.replaceChildren(buildCard(v));
    reel.setAttribute('aria-label', v.r.name + ' wanted poster');
    reelOpener = opener; reelY = window.scrollY;
    reel.hidden = false;
    document.documentElement.classList.add('bn-reel-lock'); document.body.classList.add('bn-reel-open');
    try { history.pushState({ bnReel: 1 }, ''); reelPushed = true; } catch (e) { reelPushed = false; }   // so the phone's Back button / back swipe closes it
    reel.querySelector('.bn-reel-back').focus({ preventScroll: true });
  }
  function hideReel() {                                            // closes the view without touching the history
    if (reel.hidden) return;
    reel.hidden = true; reelStage.replaceChildren(); reelPushed = false;
    document.documentElement.classList.remove('bn-reel-lock'); document.body.classList.remove('bn-reel-open');
    window.scrollTo(0, reelY);                                     // back at the exact spot in the grid
    if (reelOpener && document.contains(reelOpener)) reelOpener.focus({ preventScroll: true });
    reelOpener = null;
  }
  function closeReel() {
    if (reel.hidden) return;
    if (reelPushed) history.back(); else hideReel();               // history.back() fires "popstate", which calls hideReel()
  }
  window.addEventListener('popstate', () => { if (!reel.hidden) { closeViewer(); hideReel(); } });
  reel.querySelector('.bn-reel-back').addEventListener('click', closeReel);
  reelStage.addEventListener('click', cardClick);
  reelStage.addEventListener('keydown', cardKey);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !reel.hidden && lb.hidden) closeReel(); });

  board.addEventListener('click', e => {
    const t = e.target.closest('.bn-reel');
    if (t) { openReel(reelData.get(t), t); return; }
    cardClick(e);
  });
  board.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('bn-reel')) { e.preventDefault(); openReel(reelData.get(e.target), e.target); return; }
    cardKey(e);
  });
  mobile.addEventListener('change', () => { closeReel(); update(); });   // rotating / resizing across 700px switches between grid and big posters

  /* ---------- full-size viewer (floating window), same as the other pages ---------- */
  const lb = document.createElement('div');
  lb.className = 'bn-lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Full size viewer');
  lb.innerHTML = '<div class="bn-lb-box"><button class="bn-lb-close" type="button" aria-label="Close viewer">✕</button><div class="bn-lb-media"></div><p class="bn-lb-cap"></p></div>';
  document.body.appendChild(lb);
  let lbOpener = null;
  function openViewer(wrap, opener) {
    const m = wrap && wrap.querySelector('img'); if (!m) return;
    const el = document.createElement('img'); el.alt = m.alt; el.src = m.currentSrc || m.src;
    lb.querySelector('.bn-lb-media').replaceChildren(el);
    lb.querySelector('.bn-lb-cap').textContent = m.alt + ' (wanted poster photo)';
    lbOpener = opener; lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.bn-lb-close').focus();
  }
  function closeViewer() {
    if (lb.hidden) return;
    lb.hidden = true; lb.querySelector('.bn-lb-media').replaceChildren();
    document.body.style.overflow = '';
    if (lbOpener && document.contains(lbOpener)) lbOpener.focus();
    lbOpener = null;
  }
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.bn-lb-close')) closeViewer(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'Tab') {                                    // keep keyboard focus inside the window
      const f = [...lb.querySelectorAll('button')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ---------- dropdown menus: Order, Status, Issued by ---------- */
  const dds = [...document.querySelectorAll('.bn-dd')];
  const closeDD = except => dds.forEach(d => {
    if (d !== except) { d.querySelector('.bn-dd-menu').hidden = true; d.querySelector('.bn-dd-btn').setAttribute('aria-expanded', 'false'); }
  });
  dds.forEach(d => {
    const b = d.querySelector('.bn-dd-btn'), m = d.querySelector('.bn-dd-menu');
    b.addEventListener('click', e => { e.stopPropagation(); const open = m.hidden; closeDD(open ? d : null); m.hidden = !open; b.setAttribute('aria-expanded', open); });
    m.addEventListener('click', e => e.stopPropagation());
    d.addEventListener('focusout', e => { if (e.relatedTarget && !d.contains(e.relatedTarget)) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', () => closeDD(null));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const o = dds.find(d => !d.querySelector('.bn-dd-menu').hidden);
    if (o) { closeDD(null); o.querySelector('.bn-dd-btn').focus(); }
  });

  /* card order */
  const ORDERS = [['high', 'Highest first'], ['low', 'Lowest first'], ['az', 'A–Z']];
  let order = 'high';
  const ddOrder = $('#ddOrder');
  function renderOrder() {
    ddOrder.querySelector('.t').textContent = '↕ Order: ' + ORDERS.find(o => o[0] === order)[1];
    ddOrder.querySelector('.bn-dd-menu').innerHTML = ORDERS.map(([k, l]) =>
      '<button type="button" class="bn-opt" role="menuitemradio" data-v="' + k + '" aria-checked="' + (order === k) + '"><span class="tick" aria-hidden="true">' + (order === k ? '✔' : '') +
      '</span><span>' + l + '</span></button>').join('');
  }
  ddOrder.querySelector('.bn-dd-menu').addEventListener('click', e => {
    const b = e.target.closest('.bn-opt'); if (!b) return;
    order = b.dataset.v; renderOrder(); closeDD(null); ddOrder.querySelector('.bn-dd-btn').setAttribute('aria-expanded', 'false'); update();
  });
  const sorter = () => order === 'low' ? (a, b) => a.amount - b.amount
                     : order === 'az' ? (a, b) => a.r.name.localeCompare(b.r.name)
                     : (a, b) => b.amount - a.amount;

  /* status + issuer filters: tick one to see ONLY that kind (nothing ticked = everything) */
  const sel = { status: new Set(), issuer: new Set() };
  const ddStatus = $('#ddStatus'), ddIssuer = $('#ddIssuer');
  const stateOf = v => v.inactive ? 'inactive' : 'active', issuerOf = v => v.cg ? 'cg' : 'marine';
  function fillFilter(dd, key, title, label, opts) {                // opts: [{k, label, n}]
    const picked = sel[key];
    [...picked].forEach(k => { if (!opts.some(o => o.k === k)) picked.delete(k); });   // a choice that is no longer available
    dd.querySelector('.t').textContent = label + (picked.size ? ' (' + picked.size + ')' : '');
    dd.querySelector('.bn-dd-menu').innerHTML = opts.length
      ? '<div class="bn-dd-head"><span>' + title + '</span><button type="button" class="bn-dd-clear" data-clear="1">Clear</button></div>' +
        opts.map(o => '<label class="bn-opt"><input type="checkbox" value="' + esc(o.k) + '"' + (picked.has(o.k) ? ' checked' : '') + '><span>' + esc(o.label) + '</span><em>' + o.n + '</em></label>').join('')
      : '<p class="bn-dd-note">Nothing to filter yet.</p>';
  }
  function wireFilter(dd, key, rebuild) {
    const m = dd.querySelector('.bn-dd-menu');
    m.addEventListener('change', e => {
      const c = e.target.closest('input[type="checkbox"]'); if (!c) return;
      c.checked ? sel[key].add(c.value) : sel[key].delete(c.value);
      rebuild(); update();
    });
    m.addEventListener('click', e => { if (e.target.closest('[data-clear]')) { sel[key].clear(); rebuild(); update(); } });
  }
  let statusOpts = [], issuerOpts = [];
  const rebuildStatus = () => fillFilter(ddStatus, 'status', 'Show only these', '🏷️ Status Filter', statusOpts);
  const rebuildIssuer = () => fillFilter(ddIssuer, 'issuer', 'Show only these', '🏛 Issued By Filter', issuerOpts);
  wireFilter(ddStatus, 'status', rebuildStatus);
  wireFilter(ddIssuer, 'issuer', rebuildIssuer);

  /* ---------- the main refresh ---------- */
  const input = $('#q'), count = $('#count'), empty = $('#empty'), moreWrap = $('#moreWrap');
  const stat = (k, v) => document.querySelectorAll('[data-stat="' + k + '"]').forEach(e => e.textContent = v);
  const PAGE = 30, KEY = 'opsg.bounties.state.v1';
  let all = [], list = [], shown = PAGE;
  const cache = new Map();                                          // a built card / small card is reused while nothing on it has changed
  const sigOf = v => [mobile.matches ? 'm' : 'd', v.amount, v.past.map(p => p.a + (p.n || '')).join('.'), v.inactive, !!v.cg, v.brook, v.min, v.note, v.img].join('|');
  function elOf(v) {
    const key = v.r.id + (mobile.matches ? 'm' : 'd'), s = sigOf(v), c = cache.get(key);
    if (c && c.s === s) return c.el;
    const el = mobile.matches ? buildReel(v) : buildCard(v);
    cache.set(key, { s, el });
    return el;
  }
  function revealed() {                                             // 1) what the visitor is allowed to see
    all = rows.map(viewOf).filter(Boolean);
    const act = all.filter(v => !v.inactive), top = l => l.reduce((m, v) => !m || v.amount > m.amount ? v : m, null);
    const txt = v => v ? v.r.name + ' ฿' + short(v.amount) : '—';
    stat('total', all.length); stat('active', act.length); stat('inactive', all.length - act.length);
    stat('topActive', txt(top(act))); stat('topAll', txt(top(all)));
    const nAct = act.length, nIn = all.length - act.length, nCg = all.filter(v => v.cg).length;
    statusOpts = [{ k: 'active', label: '✔ Active', n: nAct }, { k: 'inactive', label: '✖ Inactive', n: nIn }].filter(o => o.n > 0);
    issuerOpts = [{ k: 'marine', label: '⚓ Marine', n: all.length - nCg }, { k: 'cg', label: '✦ Cross Guild', n: nCg }].filter(o => o.n > 0);
    rebuildStatus(); rebuildIssuer();
  }
  function update(keep) {                                           // 2) filters + search + order on top of that (keep = keep the "See More" count)
    const p = parse(input.value);
    list = all.filter(v => {
      if (sel.status.size && !sel.status.has(stateOf(v))) return false;
      if (sel.issuer.size && !sel.issuer.has(issuerOf(v))) return false;
      if (p.text && !norm(v.r.name + ' ' + (v.r.title || '')).includes(p.text)) return false;
      if (p.range && !(v.amount >= p.range.min && v.amount <= p.range.max)) return false;
      return true;
    }).sort(sorter());
    if (!keep) shown = PAGE;
    draw();
  }
  function draw() {                                                 // only the first 30 posters, then "See More (+30)" / "See All"
    const to = Math.min(shown, list.length);
    board.replaceChildren(...list.slice(0, to).map(elOf));
    count.textContent = 'Showing ' + to + ' of ' + list.length + ' matching bounties · ' + all.length + ' revealed so far';
    empty.hidden = list.length > 0; moreWrap.hidden = to >= list.length;
    save();
  }
  function refresh(keep) { revealed(); renderOrder(); update(keep); }

  /* ---------- keep the search, filters, order and "See More" count when the page is refreshed (like the other pages) ---------- */
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify({ q: input.value, order, status: [...sel.status], issuer: [...sel.issuer], shown })); } catch (e) { /* private mode etc. */ }
  }
  function restore() {                                              // only on a refresh or back/forward; a normal visit starts clean
    try {
      const nav = ((performance.getEntriesByType('navigation') || [])[0] || {}).type;
      if (nav !== 'reload' && nav !== 'back_forward') { sessionStorage.removeItem(KEY); return; }
      const st = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (!st) return;
      input.value = st.q || '';
      if (ORDERS.some(o => o[0] === st.order)) order = st.order;
      (st.status || []).forEach(k => sel.status.add(k)); (st.issuer || []).forEach(k => sel.issuer.add(k));
      if (st.shown > PAGE) shown = st.shown;
    } catch (e) { /* ignore a broken saved state */ }
  }

  $('#more').addEventListener('click', () => { shown += PAGE; draw(); });
  $('#seeAll').addEventListener('click', () => { shown = list.length; draw(); });
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update, 150); });
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { input.value = b.dataset.q; update(); input.focus(); }));

  /* ---------- the black "My Progress" box ---------- */
  const box = $('#progBox');
  const MED = { manga: 'Manga', toei: 'Toei anime', wit: 'WIT anime', live: 'Live action' };
  const laText = (a, b) => a == null ? '—' : 'S' + a + (b != null ? ' · E' + b : '');
  function renderBox() {
    if (!box) return;
    if (!P) { box.hidden = true; return; }
    const s = P.get(), L = P.latest(), m = s.prio, name = MED[m], isOn = s.spoiler, f = k => box.querySelector('[data-f="' + k + '"]');
    f('title').textContent = '🛡️ My Progress (Spoiler Safety ' + (isOn ? 'ON' : 'OFF') + ')';

    const vals = { manga: s.ch, toei: s.ep, wit: s.wit };           // the four tiles: your number in every medium, the prioritised one is yellow
    box.querySelectorAll('.bnp-tile').forEach(t => {
      const k = t.dataset.m;
      t.querySelector('b').textContent = k === 'live' ? laText(s.laS, s.laE) : (vals[k] == null ? '—' : vals[k]);
      t.classList.toggle('prio', k === m);
      t.querySelector('em').textContent = [k === m ? '★ Priority' : '', P.isCaughtUp(k) ? '✔ Caught up' : ''].filter(Boolean).join(' · ');
    });

    let pct = null, right = '';                                     // the loading bar (manga + Toei only)
    if (m === 'manga') { right = L.ch != null ? 'Latest chapter: ' + L.ch : 'Latest chapter not known'; if (L.ch && s.ch != null) pct = Math.min(100, s.ch / L.ch * 100); }
    else if (m === 'toei') { right = L.ep != null ? 'Latest episode: ' + L.ep : 'Latest episode not known'; if (L.ep && s.ep != null) pct = Math.min(100, s.ep / L.ep * 100); }
    else if (m === 'wit') right = L.wit != null ? 'Latest episode: ' + L.wit : 'The WIT anime starts airing in February 2027';
    else right = 'Latest: Season ' + L.laS + ', Episode ' + L.laE;
    f('bar').hidden = pct == null;
    f('fill').style.width = (pct || 0) + '%'; f('bar').setAttribute('aria-valuenow', Math.floor(pct || 0));
    f('left').textContent = 'Prioritising: ' + name + (pct != null ? ' · ' + Math.floor(pct) + '% caught up' : '');
    f('right').textContent = right;

    const have = { manga: s.ch, toei: s.ep, wit: s.wit, live: s.laS }[m];
    const where = m === 'manga' ? 'manga chapter ' + s.ch : m === 'toei' ? 'Toei anime episode ' + s.ep : m === 'wit' ? 'WIT anime episode ' + s.wit
                : 'live-action season ' + s.laS + (s.laE != null ? ', episode ' + s.laE : '');
    const need = { manga: 'manga chapter', toei: 'Toei episode', wit: 'WIT episode', live: 'live-action season and episode' }[m];
    const newest = m === 'manga' ? 'chapter (' + L.ch + ')' : m === 'toei' ? 'episode (' + L.ep + ')' : m === 'wit' ? 'episode (' + L.wit + ')'
                 : 'episode (Season ' + L.laS + ', Episode ' + L.laE + ')';
    let msg;
    if (!isOn) msg = 'Spoiler Safety is OFF, so every bounty is shown at its newest amount. Turn it on in 📍 My Progress to see only the bounties you have reached.';
    else if (have == null) msg = 'Spoiler Safety is ON, prioritising the ' + name + '. Enter your ' + need + ' in 📍 My Progress to start unlocking bounties.';
    else if (P.isCaughtUp(m)) msg = 'You are caught up to the ' + name + '. Showing bounties revealed up to the latest ' + newest + '.';
    else msg = 'Spoiler Safety is ON (prioritising the ' + name + '): bounties are shown as they were at ' + where + '.';
    if (isOn && (m === 'wit' || m === 'live')) msg += ' Bounties with no first appearance in this medium are checked against your manga chapter' + (s.ch == null ? ' (not set yet)' : ' (' + s.ch + ')') + ' instead.';
    f('note').textContent = msg;
  }
  const openBtn = box && box.querySelector('[data-a="open"]');
  if (openBtn) openBtn.addEventListener('click', () => {            // open the My Progress panel (bottom-left)
    const pill = document.querySelector('#opsgPg .pg-pill');
    if (pill && pill.getAttribute('aria-expanded') !== 'true') pill.click();
    if (pill) pill.focus();
  });

  /* any change in My Progress (numbers, priority, Spoiler Safety on/off, I'm caught up) redraws the posters and the box */
  document.addEventListener('opsg:latest', renderBox);              // elbaph-live.js reported the newest chapter / episode
  if (P) P.onChange(() => { refresh(); renderBox(); });
  restore();
  refresh(true); renderBox();
})();