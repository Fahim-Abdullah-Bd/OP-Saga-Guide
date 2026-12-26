/* Ships page: builds the cards from ships-data.js and handles search, card order, the Type and Faction filters,
   Spoiler Safety (driven by "My Progress" in progress.js), the arc menu and "See More".
   Cards flip only when a ship has companion vessels (companions:[...] in the data file); the back lists them.
   First appearances in every medium:  ch (manga chapter), ep (Toei episode), wit (WIT episode), la:[season, episode] (live action).
   Spoiler changes:  changes:[{ch, ep, set:{...}}] in the data file replace card details once the visitor reaches that point.
   img / crewImg / captainImg can be one file or a list that plays one after another with dots: ["a.gif", {src:"b.png", sec:3}] */
(function () {
  'use strict';
  const C = window.SHIP_CONFIG || {}, DIR = C.imgDir || '', PAGE = 30, SHOW_FACTION = C.showFaction !== false;
  const ships = (window.SHIP_DATA || []).map((f, i) => Object.assign({ i }, f));
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const paras = s => String(s).split('\n').map(x => '<p>' + esc(x) + '</p>').join('');   // \n in the data = new paragraph
  const resolve = f => /^https?:/i.test(f) ? f : DIR + f;

  const board = $('#board'), input = $('#q'), count = $('#count'), empty = $('#empty');
  const arcWrap = $('#arcWrap'), arcSel = $('#arc'), moreWrap = $('#moreWrap');
  if (!board) return;

  /* ---------- factions: the order here is the order of the Faction Filter ---------- */
  const FACTIONS = [
    { k: 'pirate',        short: 'Pirate',            label: 'Pirate Ship',                test: /pirate/i },
    { k: 'marine',        short: 'Marine',            label: 'Marine Ship',                test: /marine/i },
    { k: 'wg',            short: 'World Government',  label: 'World Government Ship',      test: /world|government/i },
    { k: 'revolutionary', short: 'Revolutionary',     label: 'Revolutionary Army Ship',    test: /revolution/i },
    { k: 'kingdom',       short: 'Kingdom Forces',    label: 'Kingdom Naval Forces Ship',  test: /kingdom/i },
    { k: 'sky',           short: 'Sky Island',        label: 'Sky Island Ship',            test: /sky/i },
    { k: 'civilian',      short: 'Civilian',          label: 'Civilian Ship',              test: /civil/i },
    { k: 'ancient',       short: 'Ancient Weapon',    label: 'Ancient Weapon',             test: /ancient/i },
    { k: 'other',         short: 'Others',            label: 'Other',                      test: /./ }
  ];
  const CUSTOM = [];                                               // custom factions from SHIP_CONFIG.factions (see ships-data.js); looked up first
  const facOf = s => CUSTOM.find(f => f.test.test(s || '')) || FACTIONS.find(f => f.test.test(s || '')) || FACTIONS[FACTIONS.length - 1];

  /* ---------- wax seals (vector): wax colours (w light, d dark) and the colour of the pressed symbol (s) ---------- */
  const SEAL = {
    pirate:        { w: '#d22a33', d: '#7a0b12', s: '#111111' },
    marine:        { w: '#2f86dc', d: '#0f4a8f', s: '#ffffff' },
    wg:            { w: '#222a9c', d: '#0a0d52', s: '#ffffff' },
    revolutionary: { w: '#2a2a2a', d: '#000000', s: '#e0262e' },
    kingdom:       { w: '#3fae62', d: '#1a6232', s: '#0d0d0d' },
    sky:           { w: '#ffffff', d: '#bcd0e8', s: '#2f86e0' },
    civilian:      { w: '#70707a', d: '#33333a', s: '#0d0d0d' },
    ancient:       { w: '#f4c84a', d: '#a8761a', s: '#3d2802' },
    other:         { w: '#bdbdbd', d: '#6a6a6a', s: '#111111' }
  };
  const wheel = S => {
    let o = '<circle cx="32" cy="32" r="11" fill="none" stroke="' + S + '" stroke-width="3"/><circle cx="32" cy="32" r="3.6" fill="' + S + '"/>';
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, c = Math.cos(a), n = Math.sin(a);
      o += '<line x1="' + (32 + c * 3).toFixed(1) + '" y1="' + (32 + n * 3).toFixed(1) + '" x2="' + (32 + c * 17).toFixed(1) + '" y2="' + (32 + n * 17).toFixed(1) +
           '" stroke="' + S + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="' + (32 + c * 19).toFixed(1) + '" cy="' + (32 + n * 19).toFixed(1) + '" r="2.4" fill="' + S + '"/>';
    }
    return o;
  };
  const flower = (S, D) => {
    let o = '';
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; o += '<circle cx="' + (32 + Math.cos(a) * 10).toFixed(1) + '" cy="' + (32 + Math.sin(a) * 10).toFixed(1) + '" r="7" fill="' + S + '"/>'; }
    return o + '<circle cx="32" cy="32" r="5.5" fill="' + D + '"/>';
  };
  const SYMS = {
    pirate: (S, D) => '<path d="M18 44L46 54M46 44L18 54" stroke="' + S + '" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M32 13c-8.5 0-14 5.2-14 12 0 4.2 2 6.9 5 8.6V41h18v-6.4c3-1.7 5-4.4 5-8.6 0-6.8-5.5-12-14-12z" fill="' + S + '"/>' +
      '<circle cx="26.5" cy="26" r="3.6" fill="' + D + '"/><circle cx="37.5" cy="26" r="3.6" fill="' + D + '"/><path d="M32 29.5l-2.2 4.5h4.4z" fill="' + D + '"/>' +
      '<path d="M27.5 36.5v4M32 36.5v4M36.5 36.5v4" stroke="' + D + '" stroke-width="1.4"/>',
    marine: (S, D) => '<path d="M8 38C7 22 18 12 32 13.5C21 17.5 14 26 14 38z" fill="' + S + '"/><path d="M56 38C57 22 46 12 32 13.5C43 17.5 50 26 50 38z" fill="' + S + '"/>' +
      '<rect x="18" y="39" width="28" height="4" fill="' + S + '"/><circle cx="19" cy="41" r="6.5" fill="' + S + '"/><circle cx="45" cy="41" r="6.5" fill="' + S + '"/>' +
      '<circle cx="21.2" cy="41" r="4.6" fill="' + D + '"/><circle cx="42.8" cy="41" r="4.6" fill="' + D + '"/>',
    wg: S => '<path d="M32 16V48M16 32H48" stroke="' + S + '" stroke-width="2.6"/><circle cx="32" cy="32" r="7" fill="' + S + '"/>' +
      '<circle cx="32" cy="15" r="5.6" fill="' + S + '"/><circle cx="15" cy="32" r="5.6" fill="' + S + '"/><circle cx="49" cy="32" r="5.6" fill="' + S + '"/><circle cx="32" cy="49" r="5.6" fill="' + S + '"/>',
    revolutionary: (S, D) => '<path d="M17 47C11 38 23 37 30 32C38 27 29 22 37 18" fill="none" stroke="' + S + '" stroke-width="4.2" stroke-linecap="round"/>' +
      '<path d="M36 19L47 14L43 24z" fill="' + S + '"/><path d="M40 15L41 8M45 14L49 9" stroke="' + S + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="42" cy="18.5" r="1.3" fill="' + D + '"/><path d="M19 49l-5 2 2-5z" fill="' + S + '"/>',
    kingdom: S => '<g stroke="' + S + '" stroke-linecap="round"><path d="M17 15L45 43M47 15L19 43" stroke-width="4"/><path d="M35 42L44 33M29 42L20 33" stroke-width="3"/></g>' +
      '<circle cx="47.5" cy="46.5" r="2.8" fill="' + S + '"/><circle cx="16.5" cy="46.5" r="2.8" fill="' + S + '"/>',
    sky: S => '<path d="M37 11L19 35h10l-4 18 20-26H34z" fill="' + S + '"/>',
    civilian: wheel,
    ancient: S => '<path d="M32 11L53 32L32 53L11 32z" fill="none" stroke="' + S + '" stroke-width="3"/><path d="M32 19L45 32L32 45L19 32z" fill="none" stroke="' + S + '" stroke-width="2"/><circle cx="32" cy="32" r="5" fill="' + S + '"/>',
    other: flower
  };
  /* ---------- custom factions: everything is written in SHIP_CONFIG.factions (ships-data.js), nothing to edit here ---------- */
  Object.entries(C.factions || {}).forEach(([key, d]) => {
    if (!d || typeof d !== 'object') return;
    const k = 'c-' + String(key).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const fac = { k, short: d.short || key, label: d.label || d.short || key, look: d.look || null, custom: true };
    fac.test = { test: x => {
      const n = norm(x || '');
      if (n === norm(key) || n === norm(fac.short) || n === norm(fac.label)) return true;
      try { return !!d.match && new RegExp(d.match, 'i').test(x || ''); } catch (e) { return false; }
    } };
    SEAL[k] = { w: d.wax || '#bdbdbd', d: d.waxDark || '#6a6a6a', s: d.symbol || '#111111' };
    SYMS[k] = d.sealImg
      ? () => '<image href="' + esc(resolve(d.sealImg)) + '" x="10" y="10" width="44" height="44" preserveAspectRatio="xMidYMid meet"/>'
      : (S, D) => String(d.seal || '').replace(/\{S\}/g, S).replace(/\{D\}/g, D);
    CUSTOM.push(fac); FACTIONS.splice(FACTIONS.length - 1, 0, fac);   // listed before "Others" in the Faction Filter
  });
  const frnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const BLOB = (() => {                                            // an uneven, wax-like edge
    const N = 14, pts = [], mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], f1 = n => n.toFixed(1);
    for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2, r = 27 + frnd(k + 3) * 4 - 1; pts.push([32 + r * Math.cos(a), 32 + r * Math.sin(a)]); }
    const m0 = mid(pts[N - 1], pts[0]); let d = 'M' + f1(m0[0]) + ' ' + f1(m0[1]);
    for (let k = 0; k < N; k++) { const m = mid(pts[k], pts[(k + 1) % N]); d += 'Q' + f1(pts[k][0]) + ' ' + f1(pts[k][1]) + ' ' + f1(m[0]) + ' ' + f1(m[1]); }
    return d + 'Z';
  })();
  function sealHTML(fac, id) {                                     // id must be unique per seal on the page
    const s = SEAL[fac.k];
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><radialGradient id="wx' + id + '" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="' + s.w +
      '"/><stop offset="1" stop-color="' + s.d + '"/></radialGradient></defs><path d="' + BLOB + '" fill="url(#wx' + id + ')" stroke="#141414" stroke-width="1.6"/>' +
      '<circle cx="32" cy="32" r="23.5" fill="none" stroke="' + s.d + '" stroke-width="1.5" opacity=".7"/>' + SYMS[fac.k](s.s, s.d) + '</svg>';
  }

  /* ---------- Spoiler Safety: it comes from "My Progress" (progress.js), which also decides the priority medium ---------- */
  const P = window.OPSG_PROGRESS || null;
  const spoilerOn = () => !!(P && P.get().spoiler);
  const rv = o => ({ ch: o.ch, ep: o.ep, wit: o.wit, la: o.la });  // where something is first revealed, in every medium
  const seen = r => !P || P.visible(r);                            // progress.js applies the prioritised medium
  function view(f) {                                               // the ship as the visitor should see it right now
    const v = Object.assign({}, f);
    (f.changes || []).forEach(c => { if (seen(rv(c))) Object.assign(v, c.set); });
    return v;
  }
  function hay(f) {                                                // every name, crew and captain the visitor may search for
    const out = [f.n, f.en, f.crew, f.captain];
    const comps = list => (Array.isArray(list) ? list : []).forEach(c => {
      if (!compSeen(c)) return;
      out.push(c.n, c.en, c.head);
      (c.changes || []).forEach(h => { if (seen(rv(h))) out.push(h.set.n, h.set.en, h.set.head); });
    });
    comps(f.companions);
    (f.changes || []).forEach(c => { if (seen(rv(c))) { out.push(c.set.n, c.set.en, c.set.crew, c.set.captain); comps(c.set.companions); } });
    return norm(out.filter(Boolean).join(' '));
  }
  /* companion vessels: named smaller ships that work under a main ship (shown on the back of its card) */
  const hasPt = c => c.ch != null || c.ep != null || c.wit != null || c.la != null;
  const compSeen = c => !hasPt(c) || seen(rv(c));                  // no first appearance given = shown together with the ship
  function compsOf(v) {                                            // the visible companions, each with the changes already reached
    return (Array.isArray(v.companions) ? v.companions : []).filter(compSeen).map(c => {
      const x = Object.assign({}, c);
      (c.changes || []).forEach(h => { if (seen(rv(h))) Object.assign(x, h.set); });
      return x;
    });
  }
  const typesOf = v => (Array.isArray(v.type) ? v.type : String(v.type || '').split(/[,;/]/)).map(x => String(x).trim()).filter(x => x && x !== '-' && x !== '—');
  const NOTYPE = 'No type listed';
  const typeTags = v => { const t = typesOf(v); return t.length ? t : [NOTYPE]; };

  /* ---------- dropdown menus ---------- */
  const dds = [...document.querySelectorAll('.sc-dd')];
  const closeDD = except => dds.forEach(d => {
    if (d !== except) { d.querySelector('.sc-dd-menu').hidden = true; d.querySelector('.sc-dd-btn').setAttribute('aria-expanded', 'false'); }
  });
  dds.forEach(d => {
    const b = d.querySelector('.sc-dd-btn'), m = d.querySelector('.sc-dd-menu');
    b.addEventListener('click', e => { e.stopPropagation(); const open = m.hidden; closeDD(open ? d : null); m.hidden = !open; b.setAttribute('aria-expanded', open); });
    m.addEventListener('click', e => e.stopPropagation());
    d.addEventListener('focusout', e => { if (e.relatedTarget && !d.contains(e.relatedTarget)) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', () => closeDD(null));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const o = dds.find(d => !d.querySelector('.sc-dd-menu').hidden);
    if (o) { closeDD(null); o.querySelector('.sc-dd-btn').focus(); }
  });

  /* ---------- card order: oldest / youngest first, in the prioritised medium (manga by default) ---------- */
  const MEDN = { manga: 'Manga', toei: 'Toei anime', wit: 'WIT anime', live: 'Live action' };
  const medium = () => (P && P.get().prio) || 'manga';
  let order = 'old';
  const keyOf = (f, m) => {
    if (m === 'live') return Array.isArray(f.la) && f.la.length > 1 ? f.la[0] * 100000 + f.la[1] : null;
    const v = { manga: f.ch, toei: f.ep, wit: f.wit }[m];
    return v == null ? null : v;
  };
  function sorter() {
    const m = medium(), dir = order === 'old' ? 1 : -1;
    return (a, b) => {
      const x = keyOf(a.f, m), y = keyOf(b.f, m);
      if (x == null && y == null) return a.f.i - b.f.i;
      if (x == null) return 1;                                     // ships with no point in this medium go last
      if (y == null) return -1;
      return (x - y) * dir || (a.f.i - b.f.i) * dir;
    };
  }
  const ddOrder = $('#ddOrder');
  function renderOrder() {
    ddOrder.querySelector('.t').textContent = '↕ Card Order: ' + MEDN[medium()] + ' · ' + (order === 'old' ? 'Oldest First' : 'Youngest First');
    ddOrder.querySelector('.sc-dd-menu').innerHTML = [['old', 'Oldest First'], ['new', 'Youngest First']].map(([k, l]) =>
      '<button type="button" class="sc-opt" role="menuitemradio" data-v="' + k + '" aria-checked="' + (order === k) + '"><span class="tick" aria-hidden="true">' + (order === k ? '✔' : '') +
      '</span><span>' + l + '</span></button>').join('') +
      '<p class="sc-dd-note">Based on the first appearance in the ' + MEDN[medium()] + ' (your priority in My Progress).</p>';
  }
  ddOrder.querySelector('.sc-dd-menu').addEventListener('click', e => {
    const b = e.target.closest('.sc-opt'); if (!b) return;
    order = b.dataset.v; renderOrder(); closeDD(null); ddOrder.querySelector('.sc-dd-btn').setAttribute('aria-expanded', 'false'); update();
  });

  /* ---------- type + faction filters (several can be ticked; nothing ticked = everything) ---------- */
  const sel = { type: new Set(), faction: new Set() };
  const ddType = $('#ddType'), ddFaction = $('#ddFaction');
  function fillFilter(dd, key, title, label, opts) {                // opts: [{k, label, n}]
    const picked = sel[key];
    [...picked].forEach(k => { if (!opts.some(o => o.k === k)) picked.delete(k); });   // a choice that is no longer available
    dd.querySelector('.t').textContent = label + (picked.size ? ' (' + picked.size + ')' : '');
    dd.querySelector('.sc-dd-menu').innerHTML = opts.length
      ? '<div class="sc-dd-head"><span>' + title + '</span><button type="button" class="sc-dd-clear" data-clear="1">Clear</button></div>' +
        opts.map(o => '<label class="sc-opt"><input type="checkbox" value="' + esc(o.k) + '"' + (picked.has(o.k) ? ' checked' : '') + '><span>' + esc(o.label) + '</span><em>' + o.n + '</em></label>').join('')
      : '<p class="sc-dd-note">Nothing to filter yet.</p>';
  }
  function wireFilter(dd, key, rebuild) {
    const m = dd.querySelector('.sc-dd-menu');
    m.addEventListener('change', e => {
      const c = e.target.closest('input[type="checkbox"]'); if (!c) return;
      c.checked ? sel[key].add(c.value) : sel[key].delete(c.value);
      rebuild(); update();
    });
    m.addEventListener('click', e => { if (e.target.closest('[data-clear]')) { sel[key].clear(); rebuild(); update(); } });
  }
  let typeOpts = [], facOpts = [];
  const rebuildType = () => fillFilter(ddType, 'type', 'Show only these types', '🏷️ Type Filter', typeOpts);
  const rebuildFac = () => fillFilter(ddFaction, 'faction', 'Show only these factions', '⚑ Faction Filter', facOpts);
  wireFilter(ddType, 'type', rebuildType);
  wireFilter(ddFaction, 'faction', rebuildFac);

  /* ---------- lazy media ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); e.target.src = e.target.dataset.src; }
  }), { rootMargin: '250px' }) : null;
  function media(file, alt) {
    if (!file) return '<span class="sc-q" aria-hidden="true">?</span>';
    const web = /^https?:/i.test(file), src = resolve(file);
    if (/\.(mp4|webm|ogv)(\?|$)/i.test(file)) return '<video data-src="' + esc(src) + '" controls muted loop playsinline preload="none" aria-label="' + esc(alt) + '"></video>';
    if (web && !/\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(file)) return '<a class="sc-yt" href="' + esc(src) + '" target="_blank" rel="noopener">▶ Watch<small>opens in a new tab</small></a>';
    return '<img data-src="' + esc(src) + '" alt="' + esc(alt) + '">';
  }
  function hookMedia(el) {
    el.querySelectorAll('.sc-slot [data-src]').forEach(m => {
      m.addEventListener('error', () => {
        const s = m.closest('.sc-slot');
        if (s && s._seq) { seqFail(s); return; }                  // a list: skip the broken file
        const z = s.querySelector('.sc-zoom'); if (z) z.remove();
        m.replaceWith(Object.assign(document.createElement('span'), { className: 'sc-q', textContent: '?' }));
      });
      io ? io.observe(m) : (m.src = m.dataset.src);
    });
  }

  /* ---------- several files in one slot: they play one after another (img / crewImg / captainImg can be a list) ----------
       img: ["a.gif", "b.gif"]      img: ["a.gif", { src: "b.png", sec: 3 }]      (sec = how long a still image stays up) */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const seqOf = x => (Array.isArray(x) ? x : x ? [x] : [])
    .map(i => typeof i === 'string' ? { src: i } : i).filter(i => i && i.src);
  const gifCache = new Map();
  function gifLoopMs(buf) {                                        // length of ONE loop of a GIF, from its frame delays (0 = could not tell)
    const b = new Uint8Array(buf);
    if (b.length < 13 || String.fromCharCode(b[0], b[1], b[2]) !== 'GIF') return 0;
    let p = 13, total = 0;
    if (b[10] & 0x80) p += 3 * (1 << ((b[10] & 7) + 1));
    while (p < b.length) {
      const t = b[p++];
      if (t === 0x3B) break;
      if (t === 0x21) {
        const label = b[p++];
        if (label === 0xF9) { const d = b[p + 2] | (b[p + 3] << 8); total += (d < 2 ? 10 : d) * 10; }
        while (b[p]) p += b[p] + 1; p++;
      } else if (t === 0x2C) {
        p += 8; const fl = b[p++];
        if (fl & 0x80) p += 3 * (1 << ((fl & 7) + 1));
        p++;
        while (b[p]) p += b[p] + 1; p++;
      } else break;
    }
    return total;
  }
  function holdMs(f) {                                             // how long a file stays on screen
    const fallback = (C.seqSeconds || 6) * 1000;
    if (f.sec) return Promise.resolve(f.sec * 1000);
    if (!/\.gif(\?|$)/i.test(f.src)) return Promise.resolve(fallback);
    const url = resolve(f.src);
    if (!gifCache.has(url)) {
      gifCache.set(url, fetch(url).then(r => r.arrayBuffer()).then(buf => {
        const d = gifLoopMs(buf);
        if (!d) return fallback;
        return Math.min(25000, d * Math.max(1, Math.ceil(3000 / d)));   // whole loops, at least ~3 s
      }).catch(() => fallback));
    }
    return gifCache.get(url);
  }
  const seqIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    const s = e.target, st = s._seq; if (!st) return;
    st.vis = e.isIntersecting;
    if (st.vis) seqArm(s); else clearTimeout(st.t);
  })) : null;
  function initSeq(card) {
    card.querySelectorAll('.sc-slot[data-seq]').forEach(s => {
      let files; try { files = JSON.parse(s.dataset.seq); } catch (e) { return; }
      s._seq = { files, k: 0, alt: s.dataset.alt || '', t: 0, vis: !seqIO, failed: 0 };
      if (seqIO) seqIO.observe(s); else seqArm(s);
    });
  }
  function seqShow(s, k) {
    const st = s._seq; if (!st) return;
    clearTimeout(st.t); st.k = k;
    const tmp = document.createElement('div'); tmp.innerHTML = media(st.files[k].src, st.alt);
    const el = tmp.firstElementChild; if (!el) return;
    if (el.dataset.src) {
      el.addEventListener('error', () => seqFail(s));
      el.addEventListener(el.tagName === 'VIDEO' ? 'loadeddata' : 'load', () => { st.failed = 0; });
      if (el.tagName === 'VIDEO') {                                // videos: next file when the video ends
        el.loop = false; el.autoplay = true; el.preload = 'auto';
        el.addEventListener('ended', () => seqNext(s));
      }
      el.src = el.dataset.src;
    }
    const old = s.querySelector('img,video,.sc-q,.sc-yt');
    old ? old.replaceWith(el) : s.prepend(el);
    s.querySelectorAll('.sc-dot').forEach((d, i) => { d.classList.toggle('on', i === k); d.setAttribute('aria-current', i === k); });
    seqArm(s);
  }
  const seqNext = s => { if (s._seq) seqShow(s, (s._seq.k + 1) % s._seq.files.length); };
  function seqFail(s) {
    const st = s._seq; if (!st) return;
    if (++st.failed >= st.files.length) {                          // every file is broken: show the "?" like a normal slot
      clearTimeout(st.t); s._seq = null;
      s.innerHTML = '<span class="sc-q" aria-hidden="true">?</span><figcaption>' + s.dataset.cap + '</figcaption>';
    } else seqNext(s);
  }
  function seqArm(s) {                                             // start the countdown for the file now showing
    const st = s._seq; if (!st || !st.vis || !s.isConnected || reduceMotion.matches) return;
    clearTimeout(st.t);
    const k = st.k;
    if (s.querySelector('video')) { st.t = setTimeout(() => seqTick(s), 60000); return; }   // 'ended' normally comes first
    holdMs(st.files[k]).then(ms => { if (s._seq === st && st.k === k && st.vis) { clearTimeout(st.t); st.t = setTimeout(() => seqTick(s), ms); } });
  }
  function seqTick(s) {
    const st = s._seq; if (!st || !s.isConnected || !st.vis) return;
    const card = s.closest('.scard'), onBack = !!s.closest('.sc-back'), flipped = !!(card && card.classList.contains('flipped'));
    if (document.hidden || onBack !== flipped) { st.t = setTimeout(() => seqTick(s), 1000); return; }   // wait while hidden / on the face that is turned away
    seqNext(s);
  }

  /* ---------- custom looks ----------
     Every ship has a standard faction: it decides the wax seal, the standard colours, the Faction Filter and the numbers at the top.
     Optional per ship (also allowed inside "changes"):
        look: "bigmom"                          a preset defined in SHIP_CONFIG.looks (ships-data.js)
        look: { c1, c2, tc, glow, pat }         or colours written right on the ship
              c1 = main colour, c2 = second colour (inner ring + title ribbon), tc = ribbon text colour (picked automatically if left out),
              glow = glow colour (defaults to c1), pat = "diagonal" | "stripes" | "dots" | "checks" | "none" | any CSS gradient
        factionLabel: "Emperor Big Mom's Ships"   the text printed on the Faction row
     Anything left out keeps the faction's standard look. The seal never changes. */
  const PATS = {
    diagonal: ['repeating-linear-gradient(135deg,transparent 0 18px,rgba(0,0,0,.3) 18px 22px)', 'auto'],
    stripes:  ['repeating-linear-gradient(0deg,transparent 0 14px,rgba(255,255,255,.3) 14px 18px)', 'auto'],
    dots:     ['radial-gradient(circle,rgba(0,0,0,.25) 0 4px,transparent 5px)', '26px 26px'],
    checks:   ['repeating-conic-gradient(rgba(0,0,0,.2) 0 25%,transparent 0 50%)', '36px 36px'],
    none:     ['none', 'auto']
  };
  const rgbCache = new Map();
  function rgbOf(col) {                                            // any CSS colour -> [r, g, b] (null if the browser does not understand it)
    if (!col) return null;
    if (rgbCache.has(col)) return rgbCache.get(col);
    const t = document.createElement('i'); t.style.color = col;
    let out = null;
    if (t.style.color) {
      document.body.appendChild(t);
      const m = getComputedStyle(t).color.match(/[\d.]+/g);
      t.remove();
      if (m && m.length >= 3) out = m.slice(0, 3).map(n => Math.round(+n));
    }
    rgbCache.set(col, out); return out;
  }
  function patOf(name, ps) {                                       // -> [css, size]; custom patterns (SHIP_CONFIG.patterns) win over the built-in ones
    const cu = (C.patterns || {})[name];
    const p = cu ? (Array.isArray(cu) ? cu : typeof cu === 'string' ? [cu, 'auto'] : [cu.css, cu.size || 'auto']) : (PATS[name] || [name, 'auto']);
    return [p[0], ps || p[1]];
  }
  function lookStyle(v, fac) {                                     // a custom faction's own look first, then the ship's look on top
    let L = v.look; if (typeof L === 'string') L = (C.looks || {})[L];
    L = Object.assign({}, fac && fac.look, L && typeof L === 'object' ? L : {});
    if (!Object.keys(L).length) return '';
    const o = [], c2 = rgbOf(L.c2), glow = rgbOf(L.glow || L.c1);
    if (rgbOf(L.c1)) o.push('--c1:' + L.c1);
    if (c2) o.push('--c2:' + L.c2);
    const tc = L.tc || (c2 ? (0.299 * c2[0] + 0.587 * c2[1] + 0.114 * c2[2] > 150 ? '#141414' : '#ffffff') : '');
    if (tc) o.push('--tc:' + tc);
    if (glow) o.push('--g:' + glow.join(','));
    if (L.pat) { const p = patOf(L.pat, L.ps); o.push('--pat:' + p[0], '--ps:' + p[1]); }
    return o.join(';');
  }

  /* ---------- one card ---------- */
  const stClass = s => { const w = norm(s || '').split(/\W+/)[0]; return ['active', 'inactive', 'destroyed', 'unknown'].includes(w) ? ' st-' + w : ''; };
  const touch = window.matchMedia('(hover: none)');
  function build({ f, v }) {
    const fac = facOf(v.faction), tp = typesOf(v), comps = compsOf(v), el = document.createElement('article');
    const name = v.en || v.n, facText = v.factionLabel || fac.label;
    el.className = 'scard f-' + fac.k + (comps.length ? ' has-back' : '');
    const st = lookStyle(v, fac); if (st) el.setAttribute('style', st);
    el.setAttribute('aria-label', name + ', ' + facText + (comps.length ? '. Has companion vessels on the back.' : ''));
    const dash = x => x == null || x === '' ? '—' : esc(x);
    const zoomable = file => file && !(/^https?:/i.test(file) && !/\.(png|jpe?g|webp|avif|gif|svg|mp4|webm|ogv)(\?|$)/i.test(file));
    const slot = (file, alt, cap) => {
      const fl = seqOf(file), multi = fl.length > 1;
      const dots = multi ? '<span class="sc-dots">' + fl.map((_, i) =>
        '<button class="sc-dot' + (i ? '' : ' on') + '" type="button" data-k="' + i + '" aria-label="Show ' + esc(cap) + ' ' + (i + 1) + ' of ' + fl.length + '"></button>').join('') + '</span>' : '';
      return '<figure class="sc-slot' + (multi ? ' sc-multi' : '') + '" data-cap="' + cap + '"' +
        (multi ? ' data-seq="' + esc(JSON.stringify(fl)) + '" data-alt="' + esc(alt) + '"' : '') + '>' +
        media(fl[0] && fl[0].src, alt) + '<figcaption>' + cap + '</figcaption>' +
        (fl.some(x => zoomable(x.src)) ? '<button class="sc-zoom" type="button" aria-label="View ' + esc(alt) + ' (' + cap + ') full size">⤢</button>' : '') + dots + '</figure>';
    };
    const ep = f.epText || (f.ep === undefined ? '—' : f.ep == null ? 'Not in the anime yet' : f.ep);
    const wit = f.witText || (f.wit === undefined ? '—' : f.wit == null ? 'Not in the anime yet' : f.wit);
    const la = f.laText || (f.la === undefined ? '—' : Array.isArray(f.la) && f.la.length > 1 ? 'S' + f.la[0] + ' · Ep ' + f.la[1] : 'Not in the show yet');
    const comp = c => {                                            // one companion vessel: name, picture, and a scrollable description + status
      const cn = c.en || c.n || 'Vessel';
      const ct = typesOf(c);
      return '<section class="sc-comp"><h4 class="sc-comp-name">' + esc(cn) + (c.en && c.n ? '<small>' + esc(c.n) + '</small>' : '') + '</h4>' +
        '<div class="sc-comp-body">' + slot(c.img, cn, 'Vessel') +
        '<div class="sc-cinfo"><div class="sc-scroll" tabindex="0" role="region" aria-label="Details of ' + esc(cn) + '"><dl class="sc-dl">' +
          '<dt>Type</dt><dd>' + (ct.length ? ct.map(t => '<span class="sc-chip">' + esc(t) + '</span>').join('') : '—') + '</dd>' +
          '<dt>Operation</dt><dd>' + dash(c.op) + '</dd>' +
          '<dt>Head</dt><dd>' + dash(c.head) + '</dd>' +
          '<dt class="h">Description</dt><dd class="h">' + (c.desc ? paras(c.desc) : '<p>Details coming soon.</p>') + '</dd>' +
          '<dt>Status</dt><dd class="' + stClass(c.status).trim() + '">' + dash(c.status) + '</dd>' +
        '</dl></div></div></div></section>';
    };
    el.innerHTML = '<div class="sc-flip">' +
      '<div class="sc-face sc-front"><span class="sc-seal" aria-hidden="true">' + sealHTML(fac, f.i) + '</span>' +
      '<div class="sc-in"><h3 class="sc-title"><span>' + esc(name) + '</span></h3>' +
      '<div class="sc-body">' +
        '<div class="sc-imgs">' + slot(v.img, name, 'Ship') + slot(v.crewImg, v.crew || 'Crew', 'Crew') + slot(v.captainImg, v.captain || 'Captain', 'Captain') + '</div>' +
        '<div class="sc-info"><div class="sc-scroll" tabindex="0" role="region" aria-label="Details of ' + esc(name) + '"><dl class="sc-dl">' +
          '<dt>Japanese name</dt><dd>' + dash(v.n) + '</dd>' +
          '<dt>Type</dt><dd>' + (tp.length ? tp.map(t => '<span class="sc-chip">' + esc(t) + '</span>').join('') : '—') + '</dd>' +
          (SHOW_FACTION ? '<dt>Faction</dt><dd>' + esc(facText) + '</dd>' : '') +
          '<dt class="h">First Appearance:</dt>' +
          '<dt class="s">Manga Chapter</dt><dd>' + (f.chText ? esc(f.chText) : dash(f.ch)) + '</dd>' +
          '<dt class="s">Toei Anime Episode</dt><dd>' + esc(ep) + '</dd>' +
          '<dt class="s">WIT Anime Episode</dt><dd>' + esc(wit) + '</dd>' +
          '<dt class="s">Live Action</dt><dd>' + esc(la) + '</dd>' +
          '<dt class="s">Arc</dt><dd>' + dash(f.arc) + '</dd>' +
          '<dt>Crew</dt><dd>' + dash(v.crew) + '</dd>' +
          '<dt>Captain</dt><dd>' + dash(v.captain) + '</dd>' +
          '<dt>Operation</dt><dd>' + dash(v.op) + '</dd>' +
          '<dt class="h">Description</dt><dd class="h">' + (v.desc ? paras(v.desc) : '<p>Details coming soon.</p>') + '</dd>' +
          '<dt>Status</dt><dd class="' + stClass(v.status).trim() + '">' + dash(v.status) + '</dd>' +
        '</dl></div></div>' +
      '</div>' +
      (comps.length ? '<button class="sc-flipbtn" type="button">↻ Companion Vessels (' + comps.length + ')</button>' : '') +
      '</div></div>' +
      (comps.length ? '<div class="sc-face sc-back" aria-hidden="true"><span class="sc-seal" aria-hidden="true">' + sealHTML(fac, f.i + 'b') + '</span>' +
        '<div class="sc-in"><h3 class="sc-title"><span>' + esc(name) + '<small class="sc-sub">Companion Vessels</small></span></h3>' +
        '<div class="sc-comps" tabindex="0" role="region" aria-label="Companion vessels of ' + esc(name) + '">' + comps.map(comp).join('') + '</div>' +
        '<button class="sc-flipbtn" type="button">↻ Flip back</button></div></div>' : '') +
      '</div>';
    hookMedia(el);
    initSeq(el);
    return el;
  }
  function setFlip(c, state) {
    c.classList.toggle('flipped', state);
    c.querySelector('.sc-front').setAttribute('aria-hidden', state);
    const b = c.querySelector('.sc-back'); if (b) b.setAttribute('aria-hidden', !state);
  }
  const cardClick = e => {
  const dot = e.target.closest('.sc-dot');                       // the little dots: jump to that file, never flip
    if (dot) { seqShow(dot.closest('.sc-slot'), +dot.dataset.k); return; }
    const z = e.target.closest('.sc-zoom') || (e.target.matches('.sc-slot img') ? e.target : null);   // an image or the ⤢ button opens the viewer
    if (z) { openViewer(z.closest('.sc-slot'), z); return; }
    const c = e.target.closest('.has-back'); if (!c) return;       // only cards with companion vessels flip
    if (!e.target.closest('.sc-flipbtn')) {                        // touch screens flip only with the button
      if (touch.matches || e.target.closest('video,a,input,button')) return;
      const sc = e.target.closest('.sc-scroll,.sc-comps');
      if (sc && e.target === sc && e.offsetX > sc.clientWidth) return;   // clicking a scrollbar
      if (String(window.getSelection())) return;                   // selecting text
    }
      setFlip(c, !c.classList.contains('flipped'));
};
board.addEventListener('click', cardClick);

  /* ---------- full-size viewer (floating window) ---------- */
  const lb = document.createElement('div');
  lb.className = 'sc-lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Full size viewer');
  lb.innerHTML = '<div class="sc-lb-box"><button class="sc-lb-close" type="button" aria-label="Close viewer">✕</button><div class="sc-lb-media"></div><p class="sc-lb-cap"></p></div>';
  document.body.appendChild(lb);
  let lbOpener = null;
  function openViewer(slot, opener) {
    const m = slot.querySelector('img,video'); if (!m) return;
    const src = m.getAttribute('src') || m.dataset.src; if (!src) return;
    let el;
    if (m.tagName === 'VIDEO') { m.pause(); el = document.createElement('video'); el.controls = true; el.autoplay = true; el.loop = true; el.playsInline = true; }
    else { el = document.createElement('img'); el.alt = m.alt; }
    el.src = src;
    lb.querySelector('.sc-lb-media').replaceChildren(el);
    lb.querySelector('.sc-lb-cap').textContent = (m.alt || m.getAttribute('aria-label') || '') + ' (' + slot.dataset.cap + ')';
    lbOpener = opener; lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.sc-lb-close').focus();
  }
  function closeViewer() {
    if (lb.hidden) return;
    lb.hidden = true; lb.querySelector('.sc-lb-media').replaceChildren();
    document.body.style.overflow = '';
    if (lbOpener && document.contains(lbOpener)) lbOpener.focus();
    lbOpener = null;
  }
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.sc-lb-close')) closeViewer(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'Tab') {                                    // keep keyboard focus inside the window
      const f = [...lb.querySelectorAll('button,video')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* =====================================================================
     PHONES: "reels" grid of small cards + full-screen card on tap.
     ===================================================================== */
  const mobile = window.matchMedia('(max-width: 700px)');          // same breakpoint as the rest of the site
  const reelData = new WeakMap();                                  // small card element -> { f, v }
  const noName = x => x == null || x === '' || x === '-' || x === '—' || x === 'None';

  /* one small card: ship name (+ Japanese name), picture, crew, faction.
     Picture = ship image, else crew image, else "?" (never the captain). Colours, pattern, glow and seal come from the faction (or the ship's own look). */
  function buildReel(item) {
    const { f, v } = item, fac = facOf(v.faction), hasBack = compsOf(v).length > 0, el = document.createElement('div');
    const name = v.en || v.n || 'Unnamed ship', jp = v.en && v.n && v.n !== v.en ? v.n : '';
    const crew = noName(v.crew) ? 'Unknown crew' : v.crew, facText = v.factionLabel || fac.label;
    el.className = 'sc-reel f-' + fac.k; el.tabIndex = 0; el.setAttribute('role', 'button');
    const st = lookStyle(v, fac); if (st) el.setAttribute('style', st);
    const first = seqOf(v.img)[0] || seqOf(v.crewImg)[0], file = first && first.src;
    let pic;
    if (!file) pic = '<span class="sc-q" aria-hidden="true">?</span>';
    else if (/\.(mp4|webm|ogv)(\?|$)/i.test(file)) pic = '<video data-src="' + esc(resolve(file)) + '" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>';
    else if (/^https?:/i.test(file) && !/\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(file)) pic = '<span class="sc-q" aria-hidden="true">▶</span>';
    else pic = '<img data-src="' + esc(resolve(file)) + '" alt="' + esc(name) + '" decoding="async">';
    el.setAttribute('aria-label', 'Open ' + name + (jp ? ' (' + jp + ')' : '') + ', crew ' + crew + (SHOW_FACTION ? ', ' + facText : '') + (hasBack ? '. Has companion vessels.' : ''));
    el.innerHTML = '<div class="sc-face"><span class="sc-reel-seal" aria-hidden="true">' + sealHTML(fac, 't' + f.i) + '</span>' +
      '<div class="sc-in">' +
        '<h3 class="sc-title"><span class="sc-reel-name">' + esc(name) + '</span>' + (jp ? '<span class="sc-reel-sub">' + esc(jp) + '</span>' : '') + '</h3>' +
        '<div class="sc-reel-img">' + pic + (hasBack ? '<span class="sc-reel-flip" aria-hidden="true">↻</span>' : '') + '</div>' +
        '<div class="sc-reel-info"><p class="sc-reel-crew">' + esc(crew) + '</p>' + (SHOW_FACTION ? '<span class="sc-chip">' + esc(facText) + '</span>' : '') + '</div>' +
      '</div></div>';
    el.querySelectorAll('[data-src]').forEach(m => {               // lazy loading, same observer as the big cards
      m.addEventListener('error', () => m.replaceWith(Object.assign(document.createElement('span'), { className: 'sc-q', textContent: '?' })));
      io ? io.observe(m) : (m.src = m.dataset.src);
    });
    reelData.set(el, item);
    return el;
  }

  /* the full-screen view: it holds the normal big card (build), so ships with companion vessels flip exactly like before */
  const reel = document.createElement('div');
  reel.className = 'sc-reel-view'; reel.hidden = true; reel.setAttribute('role', 'dialog'); reel.setAttribute('aria-modal', 'true');
  reel.innerHTML = '<div class="sc-reel-bar"><button class="sc-reel-back" type="button">← Back</button></div><div class="sc-reel-stage"></div>';
  document.body.appendChild(reel);
  const reelStage = reel.querySelector('.sc-reel-stage');
  let reelOpener = null, reelPushed = false, reelY = 0;

  function openReel(item, opener) {
    if (!item || !reel.hidden) return;
    reelStage.replaceChildren(build(item));
    reel.setAttribute('aria-label', (item.v.en || item.v.n || 'Ship') + ' details');
    reelOpener = opener; reelY = window.scrollY;
    reel.hidden = false;
    document.documentElement.classList.add('sc-reel-lock'); document.body.classList.add('sc-reel-open');
    try { history.pushState({ scReel: 1 }, ''); reelPushed = true; } catch (e) { reelPushed = false; }   // so the phone's Back button / back swipe closes the card
    reel.querySelector('.sc-reel-back').focus({ preventScroll: true });
  }
  function hideReel() {                                            // closes the view without touching the history
    if (reel.hidden) return;
    reel.hidden = true; reelStage.replaceChildren(); reelPushed = false;
    document.documentElement.classList.remove('sc-reel-lock'); document.body.classList.remove('sc-reel-open');
    window.scrollTo(0, reelY);                                     // back at the exact spot in the grid
    if (reelOpener && document.contains(reelOpener)) reelOpener.focus({ preventScroll: true });
    reelOpener = null;
  }
  function closeReel() {                                           // the ← Back button and Escape: go through the history so it stays in sync
    if (reel.hidden) return;
    if (reelPushed) history.back(); else hideReel();               // history.back() fires "popstate", which calls hideReel()
  }
  window.addEventListener('popstate', () => { if (!reel.hidden) { closeViewer(); hideReel(); } });   // back button / back swipe
  reel.querySelector('.sc-reel-back').addEventListener('click', closeReel);
  reelStage.addEventListener('click', cardClick);                  // flip button, dots and zoom buttons work inside the full-screen card
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !reel.hidden && lb.hidden) closeReel(); });

  board.addEventListener('click', e => { const t = e.target.closest('.sc-reel'); if (t) openReel(reelData.get(t), t); });
  board.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('sc-reel')) { e.preventDefault(); openReel(reelData.get(e.target), e.target); }
  });
  mobile.addEventListener('change', () => { closeReel(); update(); });   // rotating / resizing across 700px switches between grid and big cards

  /* ---------- the main refresh ---------- */
  let all = [], list = [], shown = 0;
  function renderStats() {
    const n = {}; all.forEach(({ v }) => { const k = facOf(v.faction).k; n[k] = (n[k] || 0) + 1; });
    $('#stats').innerHTML = '<span class="stat">Ships <b>' + all.length + '</b></span>' +
      FACTIONS.filter(f => n[f.k]).map(f => '<span class="stat">' + esc(f.short) + ' <b>' + n[f.k] + '</b></span>').join('');
  }
  function revealed() {                                            // 1) what the visitor is allowed to see
    all = ships.filter(f => seen(rv(f))).map(f => ({ f, v: view(f) }));
    renderStats();
    const tm = new Map(), fm = new Map();                          // 2) filter menus: only types / factions of revealed ships
    all.forEach(({ v }) => {
      typeTags(v).forEach(t => { const k = norm(t), o = tm.get(k) || { k, label: t, n: 0 }; o.n++; tm.set(k, o); });
      const k = facOf(v.faction).k; fm.set(k, (fm.get(k) || 0) + 1);
    });
    typeOpts = [...tm.values()].sort((a, b) => (a.label === NOTYPE) - (b.label === NOTYPE) || a.label.localeCompare(b.label));
    facOpts = FACTIONS.filter(f => fm.has(f.k)).map(f => ({ k: f.k, label: f.short, n: fm.get(f.k) }));
    rebuildType(); rebuildFac();
    arcWrap.hidden = !spoilerOn();                                 // 3) arc menu: only arcs with a revealed ship
    const keep = arcSel.value, first = new Map();
    all.forEach(({ f }) => { if (!f.arc) return; const c = f.ch == null ? 1e9 : f.ch; if (!first.has(f.arc) || c < first.get(f.arc)) first.set(f.arc, c); });
    const arcs = [...first].sort((a, b) => a[1] - b[1]).map(x => x[0]);
    arcSel.innerHTML = '<option value="">All arcs</option>' + arcs.map(a => '<option>' + esc(a) + '</option>').join('');
    arcSel.value = spoilerOn() && arcs.includes(keep) ? keep : '';
  }
  function update() {                                              // 4) filters + search + order on top of that
    const q = norm(input.value).trim(), arc = spoilerOn() ? arcSel.value : '';
    list = all.filter(({ f, v }) => {
      if (sel.type.size && !typeTags(v).some(t => sel.type.has(norm(t)))) return false;
      if (sel.faction.size && !sel.faction.has(facOf(v.faction).k)) return false;
      if (arc && f.arc !== arc) return false;
      return !q || hay(f).includes(q);                             // old names, crews and captains count, but only revealed ones
    }).sort(sorter());
    shown = PAGE; draw(true);
  }
  function draw(reset) {
    if (reset) board.replaceChildren();
    const from = board.children.length, to = Math.min(shown, list.length);
    board.append(...list.slice(from, to).map(mobile.matches ? buildReel : build));
    count.textContent = 'Showing ' + to + ' of ' + list.length + ' matching ships · ' + all.length + ' revealed so far';
    empty.hidden = list.length > 0; moreWrap.hidden = to >= list.length;
  }
  function refresh() { revealed(); renderOrder(); update(); }

  $('#more').addEventListener('click', () => { shown += PAGE; draw(false); });
  $('#seeAll').addEventListener('click', () => { shown = list.length; draw(false); });
  let timer; input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update, 150); });
  arcSel.addEventListener('change', update);
  $('#clear').addEventListener('click', () => { input.value = ''; update(); input.focus(); });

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
    box.querySelectorAll('.shp-tile').forEach(t => {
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
    if (!isOn) msg = 'Spoiler Safety is OFF, so every ship is shown. Turn it on in 📍 My Progress to hide the ships you have not reached yet.';
    else if (have == null) msg = 'Spoiler Safety is ON, prioritising the ' + name + '. Enter your ' + need + ' in 📍 My Progress to start unlocking ships.';
    else if (P.isCaughtUp(m)) msg = 'You are caught up to the ' + name + '. Showing ships revealed up to the latest ' + newest + '.';
    else msg = 'Spoiler Safety is ON (prioritising the ' + name + '): only ships revealed up to ' + where + ' are being shown.';
    if (isOn && (m === 'wit' || m === 'live')) msg += ' Ships with no first appearance in this medium are checked against your manga chapter' + (s.ch == null ? ' (not set yet)' : ' (' + s.ch + ')') + ' instead.';
    f('note').textContent = msg;
  }
  const openBtn = box && box.querySelector('[data-a="open"]');
  if (openBtn) openBtn.addEventListener('click', () => {            // open the My Progress panel (bottom-left)
    const pill = document.querySelector('#opsgPg .pg-pill');
    if (pill && pill.getAttribute('aria-expanded') !== 'true') pill.click();
    if (pill) pill.focus();
  });

  /* any change in My Progress (numbers, priority, Spoiler Safety on/off, I'm caught up) redraws the cards and the box */
  document.addEventListener('opsg:latest', renderBox);              // elbaph-live.js reported the newest chapter / episode
  if (P) P.onChange(() => { refresh(); renderBox(); });
  /* =====================================================================
     KEEPS THE SEARCH, FILTERS AND ORDER WHEN THE PAGE IS REFRESHED  (ships)
     ===================================================================== */
  const STATE_KEY = 'opsg.ships.state.v1';
  const ORDER_VALUES = ['old', 'new'];
  function saveState() {                                           // runs after every redraw of the cards
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify({
        q: input.value, order, shown, arc: spoilerOn() ? arcSel.value : '',
        type: [...sel.type],
        faction: [...sel.faction]
      }));
    } catch (e) { /* private mode etc. */ }
  }
  const drawOriginal = draw;
  draw = function (reset) { drawOriginal(reset); saveState(); };

  let saved = null;                                                // only a refresh or back/forward restores; a normal visit starts clean
  try {
    const nav = ((performance.getEntriesByType('navigation') || [])[0] || {}).type;
    if (nav === 'reload' || nav === 'back_forward') saved = JSON.parse(sessionStorage.getItem(STATE_KEY) || 'null');
    else sessionStorage.removeItem(STATE_KEY);
  } catch (e) { saved = null; }
  if (saved) {
    input.value = saved.q || '';
    if (ORDER_VALUES.includes(saved.order)) order = saved.order;
    (saved.type || []).forEach(k => sel.type.add(k));
    (saved.faction || []).forEach(k => sel.faction.add(k));
  }
  refresh(); renderBox();
  if (saved) {
    if (saved.arc && spoilerOn() && [...arcSel.options].some(o => o.value === saved.arc)) { arcSel.value = saved.arc; update(); }
    if (saved.shown > PAGE) { shown = saved.shown; draw(false); }     // the "See More" count
  }
})();