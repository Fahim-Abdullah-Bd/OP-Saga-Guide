/* Devil Fruit page: builds the cards from devil-fruit-data.js and handles search, the Type / Awakening filters (dropdowns),
   Card Order (dropdown), Spoiler Safety (driven by "My Progress" in progress.js), the arc menu, "See More" and flipping.
   Story-part buttons: see DEFAULT_PARTS below (add a line for a new button).
   First appearances in every medium:  ch (manga chapter), ep (Toei episode), wit (WIT episode), la:[season, episode] (live action).
        witText / laText (optional) replace the printed text. Spoiler Safety follows the medium the visitor prioritises in My Progress.
   NEW: "img" and "userImg" can be a single file OR a list of files that play one after another:
        userImg: ["kuma-paw-1.gif", "kuma-paw-2.gif"]
        userImg: ["a.gif", { src: "b.png", sec: 3 }]      (sec = how long a still image stays up)
   NEW: sticker:"file.png", stickerPos:"left" | "center" | "right"  = small free-standing image under the Key Notes on the back of the card */
(function () {
  const C = window.DEVIL_FRUIT_CONFIG || {}, DIR = C.imgDir || '', PAGE = 30;
  const fruits = (window.DEVIL_FRUIT_DATA || []).map((f, i) => Object.assign({ i }, f));
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const num = (x, d) => x == null ? d : x;
  const paras = s => String(s).split('\n').map(x => '<p>' + esc(x) + '</p>').join('');   // \n in the data = new paragraph

  const TYPES = {
    paramecia: { label: 'Paramecia', fam: 'paramecia', cls: 't-paramecia' },
    zoan: { label: 'Zoan', fam: 'zoan', cls: 't-zoan' },
    special: { label: 'Special Zoan', fam: 'zoan', cls: 't-zoan' },
    artificial: { label: 'Artificial Zoan', fam: 'artificial', cls: 't-artificial' },
    ancient: { label: 'Ancient Zoan', fam: 'zoan', cls: 't-ancient' },
    mythical: { label: 'Mythical Zoan', fam: 'zoan', cls: 't-mythical' },
    unknown: { label: 'Unknown', fam: 'other', cls: 't-unknown' },
    unclassified: { label: 'Unclassified', fam: 'unclassified', cls: 't-unclassified' },
    logia: { label: 'Logia', fam: 'logia', cls: 't-logia' },
    speciallogia: { label: 'Special Logia', fam: 'logia', cls: 't-logia' }
  };
  const SYM = { paramecia: '◉', zoan: '▲', logia: '■', artificial: '◆', other: '?', unclassified: '✦' };
  const typeOf = t => TYPES[t] || { label: t || 'Unknown', fam: 'other', cls: 't-unknown' };   // any type that is not in the list above gets the grey Unknown look

  const board = $('#board'), input = $('#q'), count = $('#count'), empty = $('#empty');
  const arcWrap = $('#arcWrap'), arcSel = $('#arc'), moreWrap = $('#moreWrap');
  if (!board) return;

  /* ---------- Spoiler Safety: it comes from "My Progress" (progress.js), which also decides the priority medium ---------- */
  const P = window.OPSG_PROGRESS || null;
  const spoilerOn = () => !!(P && P.get().spoiler);
  const rv = o => ({ ch: o.ch, ep: o.ep, wit: o.wit, la: o.la });  // where something is first revealed, in every medium
  const seen = r => !P || P.visible(r);                            // progress.js applies the prioritised medium
  const fullPast = f => (f.changes || []).reduce((p, c) => (c.set && 'past' in c.set ? c.set.past : p), f.past || '');   // past user once every change has happened
  function view(f) {                                            // the fruit as the visitor should see it right now
    const v = Object.assign({}, f);
    (f.changes || []).forEach(c => { if (seen(rv(c))) Object.assign(v, c.set); });
    return v;
  }
  function hay(f) {                                    // every name and user the visitor is allowed to search for on this fruit
    const out = [f.n, f.en, f.user, f.past];           // the starting values (always revealed)
    (f.changes || []).forEach(c => { if (seen(rv(c))) out.push(c.set.n, c.set.en, c.set.user, c.set.past); });   // only changes already reached
    return norm(out.filter(x => x && x !== 'None').join(' '));
  }

  /* ---------- dropdown menus: Card Order, Type Filter, Awakening Filter ---------- */
  const dds = [...document.querySelectorAll('.fc-dd')];
  const closeDD = except => dds.forEach(d => {
    if (d !== except) { d.querySelector('.fc-dd-menu').hidden = true; d.querySelector('.fc-dd-btn').setAttribute('aria-expanded', 'false'); }
  });
  dds.forEach(d => {
    const b = d.querySelector('.fc-dd-btn'), m = d.querySelector('.fc-dd-menu');
    b.addEventListener('click', e => { e.stopPropagation(); const open = m.hidden; closeDD(open ? d : null); m.hidden = !open; b.setAttribute('aria-expanded', open); });
    m.addEventListener('click', e => e.stopPropagation());
    d.addEventListener('focusout', e => { if (e.relatedTarget && !d.contains(e.relatedTarget)) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', () => closeDD(null));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const o = dds.find(d => !d.querySelector('.fc-dd-menu').hidden);
    if (o) { closeDD(null); o.querySelector('.fc-dd-btn').focus(); }
  });

  /* ---------- card order: oldest / youngest first in the prioritised medium (manga by default), or A–Z ---------- */
  const MEDN = { manga: 'Manga', toei: 'Toei anime', wit: 'WIT anime', live: 'Live action' };
  let order = 'old';                                              // 'old' | 'new' | 'az'
  const keyOf = (f, m) => {
    if (m === 'live') return Array.isArray(f.la) && f.la.length > 1 ? f.la[0] * 100000 + f.la[1] : null;
    const v = { manga: f.ch, toei: f.ep, wit: f.wit }[m];
    return v == null ? null : v;
  };
  function sorter() {
    if (order === 'az') return (a, b) => a.v.n.localeCompare(b.v.n);
    const m = medium(), dir = order === 'old' ? 1 : -1;
    return (a, b) => {
      const x = keyOf(a.f, m), y = keyOf(b.f, m);
      if (x == null && y == null) return a.f.i - b.f.i;
      if (x == null) return 1;                                    // fruits with no point in this medium go last
      if (y == null) return -1;
      return (x - y) * dir || (a.f.i - b.f.i) * dir;
    };
  }
  const ddOrder = $('#ddOrder');
  function renderOrder() {
    const m = medium();
    ddOrder.querySelector('.t').textContent = '↕ Card Order: ' + (order === 'az' ? 'Alphabetical (A–Z)' : MEDN[m] + ' · ' + (order === 'old' ? 'Oldest First' : 'Youngest First'));
    ddOrder.querySelector('.fc-dd-menu').innerHTML = [['old', 'Oldest First'], ['new', 'Youngest First'], ['az', 'Alphabetical (A–Z)']].map(([k, l]) =>
      '<button type="button" class="fc-opt" role="menuitemradio" data-v="' + k + '" aria-checked="' + (order === k) + '"><span class="tick" aria-hidden="true">' + (order === k ? '✔' : '') +
      '</span><span>' + l + '</span></button>').join('') +
      '<p class="fc-dd-note">Oldest / Youngest follow the first appearance in the ' + MEDN[m] + ' (your priority in My Progress).</p>';
  }
  ddOrder.querySelector('.fc-dd-menu').addEventListener('click', e => {
    const b = e.target.closest('.fc-opt'); if (!b) return;
    order = b.dataset.v; renderOrder(); closeDD(null); ddOrder.querySelector('.fc-dd-btn').setAttribute('aria-expanded', 'false'); update();
  });

  /* ---------- type + awakening filters (several can be ticked; nothing ticked = everything) ---------- */
  const sel = { type: new Set(), awk: new Set() };
  const ddType = $('#ddType'), ddAwk = $('#ddAwk');
  const TYPE_OPTS = [
    { k: 'paramecia', label: SYM.paramecia + ' Paramecia' }, { k: 'zoan', label: SYM.zoan + ' Zoan' }, { k: 'logia', label: SYM.logia + ' Logia' },
    { k: 'artificial', label: SYM.artificial + ' Artificial' }, { k: 'other', label: SYM.other + ' Unknown' }, { k: 'unclassified', label: SYM.unclassified + ' Unclassified' }
  ];
  const AWK_OPTS = [{ k: 'awk', label: '★ Awakened' }, { k: 'notawk', label: '☆ Not awakened' }];
  function fillFilter(dd, key, title, label, opts) {                // opts: [{k, label, n}] (only options that have fruits)
    const picked = sel[key];
    [...picked].forEach(k => { if (!opts.some(o => o.k === k)) picked.delete(k); });   // a choice that is no longer available
    dd.querySelector('.t').textContent = label + (picked.size ? ' (' + picked.size + ')' : '');
    dd.querySelector('.fc-dd-menu').innerHTML = opts.length
      ? '<div class="fc-dd-head"><span>' + title + '</span><button type="button" class="fc-dd-clear" data-clear="1">Clear</button></div>' +
        opts.map(o => '<label class="fc-opt"><input type="checkbox" value="' + esc(o.k) + '"' + (picked.has(o.k) ? ' checked' : '') + '><span>' + esc(o.label) + '</span><em>' + o.n + '</em></label>').join('')
      : '<p class="fc-dd-note">Nothing to filter yet.</p>';
  }
  function wireFilter(dd, key, rebuild) {
    const m = dd.querySelector('.fc-dd-menu');
    m.addEventListener('change', e => {
      const c = e.target.closest('input[type="checkbox"]'); if (!c) return;
      c.checked ? sel[key].add(c.value) : sel[key].delete(c.value);
      rebuild(); update();
    });
    m.addEventListener('click', e => { if (e.target.closest('[data-clear]')) { sel[key].clear(); rebuild(); update(); } });
  }
  let typeOpts = [], awkOpts = [];
  const rebuildType = () => fillFilter(ddType, 'type', 'Show only these types', '🏷️ Type Filter', typeOpts);
  const rebuildAwk = () => fillFilter(ddAwk, 'awk', 'Show only these', '✨ Awakening Filter', awkOpts);
  wireFilter(ddType, 'type', rebuildType);
  wireFilter(ddAwk, 'awk', rebuildAwk);

  /* ---------- story parts: the buttons above the cards ----------
     Each part is a range in every medium, and the buttons follow the medium prioritised in My Progress.
       ch / ep / wit : [first, last]   (last = null means "up to the latest")
       la            : [[season, episode], [season, episode]]   (last = null means "up to the latest")
       null          : no range yet for that medium, so the button is greyed out for it until you fill it in.
     To add a button, add a line. You can also define window.DEVIL_FRUIT_CONFIG.parts in devil-fruit-data.js to replace this list.
     Examples for later:   la: [[2, 9], [3, 10]]     wit: [1, 120]                                             */
  const DEFAULT_PARTS = [
    { title: 'Part 1', ch: [1, 473],    ep: [1, 368],    la: [[1, 1], [2, 8]], wit: null },
    { title: 'Part 2', ch: [474, 652],  ep: [369, 572],  la: null, wit: null },
    { title: 'Part 3', ch: [653, 904],  ep: [573, 880],  la: null, wit: null },
    { title: 'Part 4', ch: [905, 1052], ep: [881, 1079], la: null, wit: null },
    { title: 'Part 5', ch: [1053, null], ep: [1080, null], la: null, wit: null }
  ];
  const PARTS = Array.isArray(C.parts) && C.parts.length ? C.parts : DEFAULT_PARTS;
  const secBar = $('#secBar');
  let part = -1;                                                  // -1 = every part
  const medium = () => (P && P.get().prio) || 'manga';
  const MR = { manga: ['ch', 'Chapters'], toei: ['ep', 'Toei episodes'], wit: ['wit', 'WIT episodes'], live: ['la', 'Live action'] };
  const within = (v, r) => v != null && !!r && v >= r[0] && (r[1] == null || v <= r[1]);
  const cmpLA = (a, b) => a[0] - b[0] || a[1] - b[1];
  const withinLA = (v, r) => Array.isArray(v) && !!r && cmpLA(v, r[0]) >= 0 && (r[1] == null || cmpLA(v, r[1]) <= 0);
  function inPart(f, i) {                                         // is this fruit's FIRST appearance, in the prioritised medium, inside part i?
    const r = PARTS[i][MR[medium()][0]];
    return medium() === 'live' ? withinLA(f.la, r) : within(medium() === 'manga' ? f.ch : medium() === 'toei' ? f.ep : f.wit, r);
  }
  function partText(p, m) {                                       // "Chapters 1–473" ... null when that medium has no range yet
    const r = p[MR[m][0]]; if (!r) return null;
    const L = P ? P.latest() : {};
    if (m === 'live') {
      const t = x => 'S' + x[0] + ' · E' + x[1], end = r[1] || (L.laS != null ? [L.laS, L.laE] : null);
      return 'Live action ' + t(r[0]) + ' – ' + (end ? t(end) : 'latest');
    }
    const end = r[1] != null ? r[1] : { manga: L.ch, toei: L.ep, wit: L.wit }[m];
    return MR[m][1] + ' ' + r[0] + '–' + (end != null ? end : 'latest');
  }
  function renderParts() {
    if (!secBar) return;
    const m = medium(), pl = n => n + (n === 1 ? ' fruit' : ' fruits');
    const items = [{ i: -1, title: 'All', line: 'Every part of the story', count: all.length, ok: true }].concat(PARTS.map((p, i) => {
      const t = partText(p, m);
      return { i, title: p.title || 'Part ' + (i + 1), line: t || 'Not released yet', count: t ? all.filter(x => inPart(x.f, i)).length : null, ok: !!t };
    }));
    if (part >= 0 && !(items[part + 1] && items[part + 1].ok)) part = -1;      // the chosen part has no range in this medium
    secBar.querySelector('.fc-sec-row').innerHTML = items.map(it =>
      '<button type="button" class="fc-sec-btn" data-i="' + it.i + '" aria-pressed="' + (it.i === part) + '"' + (it.ok ? '' : ' disabled') + '>' +
      '<b>' + esc(it.title) + '</b><span>' + esc(it.line) + '</span><small>' + (it.count == null ? '&nbsp;' : pl(it.count)) + '</small></button>').join('');
    const med = secBar.querySelector('[data-f="med"]');
    if (med) med.textContent = 'Following your prioritised medium: ' + { manga: 'manga chapters', toei: 'Toei episodes', wit: 'WIT episodes', live: 'live action' }[m] + ' (change it in 📍 My Progress).';
  }
  if (secBar) secBar.addEventListener('click', e => {
    const b = e.target.closest('.fc-sec-btn'); if (!b || b.disabled) return;
    const i = +b.dataset.i; part = i === part ? -1 : i;           // tap the chosen part again to go back to every fruit
    renderParts(); update();
  });

  /* ---------- lazy media ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); e.target.src = e.target.dataset.src; }
  }), { rootMargin: '250px' }) : null;
  function media(file, alt) {
    if (!file) return '<span class="fc-q" aria-hidden="true">?</span>';
    const web = /^https?:/i.test(file), src = web ? file : DIR + file;
    if (/\.(mp4|webm|ogv)(\?|$)/i.test(file)) return '<video data-src="' + esc(src) + '" controls muted loop playsinline preload="none" aria-label="' + esc(alt) + '"></video>';
    if (web && !/\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(file)) return '<a class="fc-yt" href="' + esc(src) + '" target="_blank" rel="noopener">▶ Watch<small>opens in a new tab</small></a>';
    return '<img data-src="' + esc(src) + '" alt="' + esc(alt) + '">';
  }
  function hookMedia(el) {
    el.querySelectorAll('.fc-slot [data-src]').forEach(m => {
      m.addEventListener('error', () => {
        const s = m.closest('.fc-slot');
        if (s && s._seq) { seqFail(s); return; }                  // a list: skip the broken file
        m.parentNode.innerHTML = '<span class="fc-q" aria-hidden="true">?</span><figcaption>' + (s.dataset.cap) + '</figcaption>';
      });
      io ? io.observe(m) : (m.src = m.dataset.src);
    });
  }

  /* ---------- several files in one slot: they play one after another ---------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const seqOf = x => (Array.isArray(x) ? x : x ? [x] : [])
    .map(i => typeof i === 'string' ? { src: i } : i).filter(i => i && i.src);
  const resolve = f => /^https?:/i.test(f) ? f : DIR + f;
  const gifCache = new Map();

  /* length of ONE loop of a GIF, read from its frame delays (0 = could not tell) */
  function gifLoopMs(buf) {
    const b = new Uint8Array(buf);
    if (b.length < 13 || String.fromCharCode(b[0], b[1], b[2]) !== 'GIF') return 0;
    let p = 13, total = 0;
    if (b[10] & 0x80) p += 3 * (1 << ((b[10] & 7) + 1));          // global colour table
    while (p < b.length) {
      const t = b[p++];
      if (t === 0x3B) break;                                       // end of file
      if (t === 0x21) {                                            // extension
        const label = b[p++];
        if (label === 0xF9) { const d = b[p + 2] | (b[p + 3] << 8); total += (d < 2 ? 10 : d) * 10; }   // frame delay (1/100 s)
        while (b[p]) p += b[p] + 1; p++;
      } else if (t === 0x2C) {                                     // a frame
        p += 8; const fl = b[p++];
        if (fl & 0x80) p += 3 * (1 << ((fl & 7) + 1));             // local colour table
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
    card.querySelectorAll('.fc-slot[data-seq]').forEach(s => {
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
    const old = s.querySelector('img,video,.fc-q,.fc-yt');
    old ? old.replaceWith(el) : s.prepend(el);
    s.querySelectorAll('.fc-dot').forEach((d, i) => { d.classList.toggle('on', i === k); d.setAttribute('aria-current', i === k); });
    seqArm(s);
  }
  const seqNext = s => { if (s._seq) seqShow(s, (s._seq.k + 1) % s._seq.files.length); };
  function seqFail(s) {
    const st = s._seq; if (!st) return;
    if (++st.failed >= st.files.length) {                          // every file is broken: show the "?" like a normal slot
      clearTimeout(st.t); s._seq = null;
      s.innerHTML = '<span class="fc-q" aria-hidden="true">?</span><figcaption>' + s.dataset.cap + '</figcaption>';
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
    const st = s._seq; if (!st || !s.isConnected) return;
    const card = s.closest('.fcard');
    if (!st.vis) return;
    if (document.hidden || (card && card.classList.contains('flipped'))) { st.t = setTimeout(() => seqTick(s), 1000); return; }   // wait while hidden / flipped
    seqNext(s);
  }

  /* ---------- sticker: a small free-standing image at the bottom of the back of the card ---------- */
  function stickerHTML(v) {                                       // data file: sticker:"file.png", stickerPos:"left" | "center" | "right"
    if (!v.sticker) return '';
    const p = String(v.stickerPos || '').toLowerCase(), pos = p === 'left' || p === 'right' ? p : 'center';
    return '<div class="fc-sticker-row pos-' + pos + '"><img class="fc-sticker" data-src="' + esc(resolve(v.sticker)) +
      '" alt="' + esc(v.stickerAlt || (v.n + ' sticker')) + '" draggable="false"></div>';
  }
  function hookSticker(el) {
    el.querySelectorAll('.fc-sticker').forEach(m => {
      m.addEventListener('error', () => m.parentNode.remove());   // broken file: just leave it out
      io ? io.observe(m) : (m.src = m.dataset.src);
    });
  }

  /* ---------- Unclassified card: a ring of dark flames around the card (drawn behind it, see devil-fruits.css) ---------- */
  const frnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function fireHTML() {
    const T = [];                                                  // [left, top, rotation]  (0deg = flame points up)
    for (let i = 0; i < 9; i++)  T.push([(4 + i * 11.5 + (frnd(i) - .5) * 5).toFixed(1) + '%', '14px', (frnd(i + 20) - .5) * 26]);                 // top
    for (let i = 0; i < 9; i++)  T.push([(4 + i * 11.5 + (frnd(i + 40) - .5) * 5).toFixed(1) + '%', 'calc(100% - 14px)', 180 + (frnd(i + 60) - .5) * 26]);   // bottom
    for (let i = 0; i < 11; i++) T.push(['14px', (5 + i * 9 + (frnd(i + 80) - .5) * 3).toFixed(1) + '%', 270 + (frnd(i + 100) - .5) * 26]);     // left
    for (let i = 0; i < 11; i++) T.push(['calc(100% - 14px)', (5 + i * 9 + (frnd(i + 120) - .5) * 3).toFixed(1) + '%', 90 + (frnd(i + 140) - .5) * 26]);   // right
    T.push(['12px', '12px', 315], ['calc(100% - 12px)', '12px', 45], ['12px', 'calc(100% - 12px)', 225], ['calc(100% - 12px)', 'calc(100% - 12px)', 135]);   // corners
    return '<span class="fc-fire" aria-hidden="true">' + T.map(([l, t, r], i) =>
      '<i class="fl" style="left:' + l + ';top:' + t + ';--r:' + r.toFixed(0) + 'deg;--s:' + (0.65 + frnd(i + 7) * 0.45).toFixed(2) +
      ';--dur:' + (0.7 + frnd(i + 9) * 0.6).toFixed(2) + 's;--d:-' + (frnd(i + 11) * 1.4).toFixed(2) + 's"><b></b></i>').join('') + '</span>';
  }

  /* ---------- one card ---------- */
  let allFlipped = false;
  function build({ f, v }) {
    const t = typeOf(v.type), el = document.createElement('article');
    el.className = 'fcard ' + t.cls + (v.awk ? ' awk' : '');
    el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-pressed', 'false');
    el.setAttribute('aria-label', v.n + ', ' + t.label + (v.awk ? ', awakened' : '') + '. Press Enter to flip.');
    const dash = x => x == null || x === '' ? '—' : esc(x);
    const zoomable = file => file && !(/^https?:/i.test(file) && !/\.(png|jpe?g|webp|avif|gif|svg|mp4|webm|ogv)(\?|$)/i.test(file));   // not for "?" slots or YouTube links
    const slot = (file, alt, cap) => {
      const fl = seqOf(file), multi = fl.length > 1;
      let dots = '';
      if (multi) {
        dots = '<span class="fc-dots">' + fl.map((_, i) =>
          '<button class="fc-dot' + (i ? '' : ' on') + '" type="button" data-k="' + i + '" aria-label="Show ' + esc(cap) + ' ' + (i + 1) + ' of ' + fl.length + '"></button>').join('') + '</span>';
      }
      return '<figure class="fc-slot' + (multi ? ' fc-multi' : '') + '" data-cap="' + cap + '"' +
        (multi ? ' data-seq="' + esc(JSON.stringify(fl)) + '" data-alt="' + esc(alt) + '"' : '') + '>' +
        media(fl[0] && fl[0].src, alt) + '<figcaption>' + cap + '</figcaption>' +
        (fl.some(x => zoomable(x.src)) ? '<button class="fc-zoom" type="button" aria-label="View ' + esc(alt) + ' (' + cap + ') full size">⤢</button>' : '') +
        dots + '</figure>';
    };
    el.innerHTML =
      '<div class="fc-flip"><div class="fc-face fc-front"><div class="fc-in">' +
        '<h3 class="fc-name">' + esc(v.n) + '</h3>' +
        '<div class="fc-slots">' + slot(v.img, v.n, 'Devil Fruit') + slot(v.userImg, v.user || v.n, 'User') + '</div>' +
        '<div class="fc-scroll"><dl class="fc-dl">' +
          '<dt>Translated name</dt><dd>' + dash(v.en) + '</dd>' +
          '<dt>Type</dt><dd><span class="fc-chip">' + SYM[t.fam] + ' ' + esc(t.label) + '</span></dd>' +
          '<dt class="h">First Appearance:</dt>' +
          '<dt class="s">Manga Chapter</dt><dd>' + dash(f.ch) + '</dd>' +
          '<dt class="s">Toei Anime Episode</dt><dd>' + (f.epText || (f.ep == null ? 'Not in the anime yet' : f.ep)) + '</dd>' +
          '<dt class="s">WIT Anime Episode</dt><dd>' + (f.witText || (f.wit == null ? 'Not in the anime yet' : f.wit)) + '</dd>' +
          '<dt class="s">Live Action</dt><dd>' + (f.laText || (Array.isArray(f.la) && f.la.length > 1 ? 'S' + f.la[0] + ' · Ep ' + f.la[1] : 'Not in the show yet')) + '</dd>' +
          '<dt class="s">Arc</dt><dd>' + dash(f.arc) + '</dd>' +
          '<dt>Current User</dt><dd>' + dash(v.user) + '</dd>' +
          '<dt>Past User(s)</dt><dd>' + (v.past ? esc(v.past) : fullPast(f) ? '<span class="fc-spoiler">⚠ Spoiler</span>' : 'None known') + '</dd>' +
        '</dl>' + (v.awk ? '<span class="fc-badge">★ Awakened</span>' : '') + '</div>' +
        '<button class="fc-flipbtn" type="button">↻ Flip card</button><p class="fc-hint">↻ Click the card to flip</p>' +
      '</div></div>' +
      '<div class="fc-face fc-back" aria-hidden="true"><div class="fc-in">' +
        '<h3 class="fc-name">' + esc(v.n) + '</h3><p class="fc-sub">' + esc(v.en || '') + '</p>' +
        '<div class="fc-scroll"><h4>Ability</h4>' + paras(v.info || 'Details coming soon.') +
          (v.notes ? '<h4>Key Notes</h4>' + paras(v.notes) : '') + stickerHTML(v) + '</div>' +
        '<button class="fc-flipbtn" type="button">↻ Flip back</button><p class="fc-hint">↻ Click the card to flip back</p>' +
      '</div></div></div>';
    if (t.cls === 't-unclassified') el.insertAdjacentHTML('afterbegin', fireHTML());
    hookMedia(el);
    hookSticker(el);
    initSeq(el);
    if (allFlipped) setFlip(el, true);
    return el;
  }
  function setFlip(c, state) {
    c.classList.toggle('flipped', state); c.setAttribute('aria-pressed', state);
    c.querySelector('.fc-front').setAttribute('aria-hidden', state);
    c.querySelector('.fc-back').setAttribute('aria-hidden', !state);
  }
  const touch = window.matchMedia('(hover: none)');
  const cardClick = e => {
  const c = e.target.closest('.fcard'); if (!c) return;
    const dot = e.target.closest('.fc-dot');                      // the little dots under a list of images: jump to that one, never flip
    if (dot) { seqShow(dot.closest('.fc-slot'), +dot.dataset.k); return; }
    const z = e.target.closest('.fc-zoom') || (e.target.matches('.fc-slot img') ? e.target : null);   // an image or the ⤢ button opens the viewer and never flips
    if (z) { openViewer(z.closest('.fc-slot'), z); return; }
    if (!e.target.closest('.fc-flipbtn')) {                       // touch screens flip only with the button
      if (touch.matches || e.target.closest('video,a,input')) return;
      if (e.target.classList.contains('fc-scroll') && e.offsetX > e.target.clientWidth) return;   // clicking a scrollbar
      if (String(window.getSelection())) return;                  // selecting text
    }
    setFlip(c, !c.classList.contains('flipped'));
};
const cardKey = e => {
  const c = e.target.closest && e.target.closest('.fcard');
  if (c && c === e.target && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setFlip(c, !c.classList.contains('flipped')); }
};
board.addEventListener('click', cardClick);
board.addEventListener('keydown', cardKey);

  $('#flipAll').addEventListener('click', e => {
    allFlipped = !allFlipped;
    board.querySelectorAll('.fcard').forEach(c => setFlip(c, allFlipped));
    e.currentTarget.textContent = allFlipped ? '↻ Flip All Cards Back' : '↻ Flip All Cards';
    e.currentTarget.setAttribute('aria-pressed', allFlipped);
  });

  /* ---------- full-size viewer (floating window) ---------- */
  const lb = document.createElement('div');
  lb.className = 'fc-lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Full size viewer');
  lb.innerHTML = '<div class="fc-lb-box"><button class="fc-lb-close" type="button" aria-label="Close viewer">✕</button><div class="fc-lb-media"></div><p class="fc-lb-cap"></p></div>';
  document.body.appendChild(lb);
  let lbOpener = null;
  function openViewer(slot, opener) {
    const m = slot.querySelector('img,video'); if (!m) return;     // with a list, this is the file showing right now
    const src = m.getAttribute('src') || m.dataset.src; if (!src) return;
    let el;
    if (m.tagName === 'VIDEO') { m.pause(); el = document.createElement('video'); el.controls = true; el.autoplay = true; el.loop = true; el.playsInline = true; }
    else { el = document.createElement('img'); el.alt = m.alt; }
    el.src = src;
    lb.querySelector('.fc-lb-media').replaceChildren(el);
    lb.querySelector('.fc-lb-cap').textContent = (m.alt || m.getAttribute('aria-label') || '') + ' (' + slot.dataset.cap + ')';
    lbOpener = opener; lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.fc-lb-close').focus();
  }
  function closeViewer() {
    if (lb.hidden) return;
    lb.hidden = true; lb.querySelector('.fc-lb-media').replaceChildren();      // also stops a playing video
    document.body.style.overflow = '';
    if (lbOpener && document.contains(lbOpener)) lbOpener.focus();
    lbOpener = null;
  }
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.fc-lb-close')) closeViewer(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'Tab') {                                                // keep keyboard focus inside the window
      const f = [...lb.querySelectorAll('button,video')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* =====================================================================
     PHONES: "reels" grid of small cards + full-screen flip card on tap.
     ===================================================================== */
  const mobile = window.matchMedia('(max-width: 700px)');          // same breakpoint as the rest of the site
  const reelData = new WeakMap();                                  // small card element -> { f, v }
  const noName = x => x == null || x === '' || x === '-' || x === '—' || x === 'None';

  /* one small card: fruit name, translated name, user picture, user name, type (just the word, e.g. "Paramecia").
     The type look (colours, pattern, Unclassified flames ...) comes from the same classes as the big card. */
  function buildReel(item) {
    const { v } = item, t = typeOf(v.type), el = document.createElement('div');
    el.className = 'fc-reel ' + t.cls + (v.awk ? ' awk' : '');
    el.tabIndex = 0; el.setAttribute('role', 'button');
    const user = noName(v.user) ? 'Unknown user' : v.user;
    const first = seqOf(v.img)[0] || seqOf(v.userImg)[0], file = first && first.src;   // no user picture yet: show the fruit instead of a "?"
    let pic;
    if (!file) pic = '<span class="fc-q" aria-hidden="true">?</span>';
    else if (/\.(mp4|webm|ogv)(\?|$)/i.test(file)) pic = '<video data-src="' + esc(resolve(file)) + '" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>';
    else if (/^https?:/i.test(file) && !/\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(file)) pic = '<span class="fc-q" aria-hidden="true">▶</span>';
    else pic = '<img data-src="' + esc(resolve(file)) + '" alt="' + esc(user) + '" decoding="async">';
    el.setAttribute('aria-label', 'Open ' + v.n + (v.en ? ' (' + v.en + ')' : '') + ', ' + t.label + (v.awk ? ', awakened' : ''));
    el.innerHTML = (t.cls === 't-unclassified' ? fireHTML() : '') +
      '<div class="fc-face"><div class="fc-in">' +
        '<h3 class="fc-name"><span>' + esc(v.n) + '</span></h3>' +
        (v.en ? '<p class="fc-sub">' + esc(v.en) + '</p>' : '') +
        '<div class="fc-slot">' + pic + '</div>' +
        '<p class="fc-reel-user">' + esc(user) + '</p>' +
        '<div class="fc-reel-type"><span class="fc-chip">' + esc(t.label) + '</span></div>' +
      '</div></div>';
    el.querySelectorAll('[data-src]').forEach(m => {               // lazy loading, same observer as the big cards
      m.addEventListener('error', () => m.replaceWith(Object.assign(document.createElement('span'), { className: 'fc-q', textContent: '?' })));
      io ? io.observe(m) : (m.src = m.dataset.src);
    });
    reelData.set(el, item);
    return el;
  }

  /* the full-screen view: it holds the normal big flip card (build), so flipping works exactly like before */
  const reel = document.createElement('div');
  reel.className = 'fc-reel-view'; reel.hidden = true; reel.setAttribute('role', 'dialog'); reel.setAttribute('aria-modal', 'true');
  reel.innerHTML = '<div class="fc-reel-bar"><button class="fc-reel-back" type="button">← Back</button></div><div class="fc-reel-stage"></div>';
  document.body.appendChild(reel);
  const reelStage = reel.querySelector('.fc-reel-stage');
  let reelOpener = null, reelPushed = false, reelY = 0;

  function openReel(item, opener) {
    if (!item || !reel.hidden) return;
    reelStage.replaceChildren(build(item));
    reel.setAttribute('aria-label', item.v.n + ' details');
    reelOpener = opener; reelY = window.scrollY;
    reel.hidden = false;
    document.documentElement.classList.add('fc-reel-lock'); document.body.classList.add('fc-reel-open');
    try { history.pushState({ fcReel: 1 }, ''); reelPushed = true; } catch (e) { reelPushed = false; }   // so the phone's Back button / back swipe closes the card
    reel.querySelector('.fc-reel-back').focus({ preventScroll: true });
  }
  function hideReel() {                                            // closes the view without touching the history
    if (reel.hidden) return;
    reel.hidden = true; reelStage.replaceChildren(); reelPushed = false;
    document.documentElement.classList.remove('fc-reel-lock'); document.body.classList.remove('fc-reel-open');
    window.scrollTo(0, reelY);                                     // back at the exact spot in the grid
    if (reelOpener && document.contains(reelOpener)) reelOpener.focus({ preventScroll: true });
    reelOpener = null;
  }
  function closeReel() {                                           // the ← Back button and Escape: go through the history so it stays in sync
    if (reel.hidden) return;
    if (reelPushed) history.back(); else hideReel();               // history.back() fires "popstate", which calls hideReel()
  }
  window.addEventListener('popstate', () => { if (!reel.hidden) { closeViewer(); hideReel(); } });   // back button / back swipe
  reel.querySelector('.fc-reel-back').addEventListener('click', closeReel);
  reelStage.addEventListener('click', cardClick);                  // flip button, dots and zoom buttons work inside the full-screen card
  reelStage.addEventListener('keydown', cardKey);                  // Enter / Space flips it
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !reel.hidden && lb.hidden) closeReel(); });

  board.addEventListener('click', e => { const t = e.target.closest('.fc-reel'); if (t) openReel(reelData.get(t), t); });
  board.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('fc-reel')) { e.preventDefault(); openReel(reelData.get(e.target), e.target); }
  });
  mobile.addEventListener('change', () => {                        // rotating / resizing across 700px switches between grid and big cards
    closeReel();
    allFlipped = false;                                            // "Flip All" does not exist on phones, so never start flipped
    const fa = $('#flipAll'); fa.textContent = '↻ Flip All Cards'; fa.setAttribute('aria-pressed', 'false');
    update();
  });

  /* ---------- the main refresh ---------- */
  let all = [], list = [], shown = 0;
  const setStat = (k, v) => document.querySelectorAll('[data-stat="' + k + '"]').forEach(e => e.textContent = v);

  function revealed() {                                           // 1) what the visitor is allowed to see
    all = fruits.filter(f => seen(rv(f))).map(f => ({ f, v: view(f) }));
    const n = { paramecia: 0, zoan: 0, logia: 0, artificial: 0, other: 0, unclassified: 0, awk: 0 };
    all.forEach(({ v }) => { const fm = typeOf(v.type).fam; if (n[fm] !== undefined) n[fm]++; if (v.awk) n.awk++; });
    setStat('total', all.length); setStat('paramecia', n.paramecia); setStat('zoan', n.zoan); setStat('logia', n.logia); setStat('artificial', n.artificial); setStat('unknown', n.other); setStat('unclassified', n.unclassified); setStat('awk', n.awk);
    typeOpts = TYPE_OPTS.map(o => Object.assign({ n: n[o.k] }, o)).filter(o => o.n > 0);       // filter menus: only options that have a visible fruit
    awkOpts = AWK_OPTS.map(o => Object.assign({ n: o.k === 'awk' ? n.awk : all.length - n.awk }, o)).filter(o => o.n > 0);
    rebuildType(); rebuildAwk();
    arcWrap.hidden = !spoilerOn();                                       // 2) arc menu: only arcs with a revealed fruit
    const keep = arcSel.value, first = new Map();
    all.forEach(({ f }) => { if (!f.arc) return; const c = num(f.ch, 1e9); if (!first.has(f.arc) || c < first.get(f.arc)) first.set(f.arc, c); });
    const arcs = [...first].sort((a, b) => a[1] - b[1]).map(x => x[0]);
    arcSel.innerHTML = '<option value="">All arcs</option>' + arcs.map(a => '<option>' + esc(a) + '</option>').join('');
    arcSel.value = spoilerOn() && arcs.includes(keep) ? keep : '';
    renderParts();
  }
  function update() {                                             // 3) filters + search + sort on top of that
    const q = norm(input.value).trim(), arc = spoilerOn() ? arcSel.value : '';
    list = all.filter(({ f, v }) => {
      if (sel.type.size && !sel.type.has(typeOf(v.type).fam)) return false;
      if (sel.awk.size && !sel.awk.has(v.awk ? 'awk' : 'notawk')) return false;
      if (arc && f.arc !== arc) return false;
      if (part >= 0 && !inPart(f, part)) return false;
      return !q || hay(f).includes(q);   // old names and past users count, but only revealed ones
    }).sort(sorter());
    shown = PAGE; draw(true);
  }
  function draw(reset) {
    if (reset) board.replaceChildren();
    const from = board.children.length, to = Math.min(shown, list.length);
    board.append(...list.slice(from, to).map(mobile.matches ? buildReel : build));
    count.textContent = 'Showing ' + to + ' of ' + list.length + ' matching fruits · ' + all.length + ' revealed so far';
    empty.hidden = list.length > 0; moreWrap.hidden = to >= list.length;
  }
  function refresh() { revealed(); renderOrder(); update(); }

  $('#more').addEventListener('click', () => { shown += PAGE; draw(false); });
  $('#seeAll').addEventListener('click', () => { shown = list.length; draw(false); });
  let timer; input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update, 150); });
  arcSel.addEventListener('change', update);
  $('#clear').addEventListener('click', () => { input.value = ''; update(); input.focus(); });

  /* ---------- the black "My Progress" box (replaces the old Spoiler Safety section) ---------- */
  const box = $('#progBox');
  const MED = { manga: { name: 'Manga', unit: 'chapter' }, toei: { name: 'Toei anime', unit: 'episode' },
                wit: { name: 'WIT anime', unit: 'episode' }, live: { name: 'Live action', unit: 'episode' } };
  const laText = (a, b) => a == null ? '—' : 'S' + a + (b != null ? ' · E' + b : '');
  function renderBox() {
    if (!box) return;
    if (!P) { box.hidden = true; return; }
    const s = P.get(), L = P.latest(), m = s.prio, md = MED[m], on = s.spoiler, f = k => box.querySelector('[data-f="' + k + '"]');
    f('title').textContent = '🛡️ My Progress (Spoiler Safety ' + (on ? 'ON' : 'OFF') + ')';

    /* the four tiles: your number in every medium, the prioritised one is yellow */
    const vals = { manga: s.ch, toei: s.ep, wit: s.wit };
    box.querySelectorAll('.fp-tile').forEach(t => {
      const k = t.dataset.m;
      t.querySelector('b').textContent = k === 'live' ? laText(s.laS, s.laE) : (vals[k] == null ? '—' : vals[k]);
      t.classList.toggle('prio', k === m);
      t.querySelector('em').textContent = [k === m ? '★ Priority' : '', P.isCaughtUp(k) ? '✔ Caught up' : ''].filter(Boolean).join(' · ');
    });

    /* the loading bar: how close the prioritised medium is to the latest release (manga + Toei only) */
    let pct = null, right = '';
    if (m === 'manga') { right = L.ch != null ? 'Latest chapter: ' + L.ch : 'Latest chapter not known'; if (L.ch && s.ch != null) pct = Math.min(100, s.ch / L.ch * 100); }
    else if (m === 'toei') { right = L.ep != null ? 'Latest episode: ' + L.ep : 'Latest episode not known'; if (L.ep && s.ep != null) pct = Math.min(100, s.ep / L.ep * 100); }
    else if (m === 'wit') right = L.wit != null ? 'Latest episode: ' + L.wit : 'The WIT anime starts airing in February 2027';
    else right = 'Latest: Season ' + L.laS + ', Episode ' + L.laE;
    f('bar').hidden = pct == null;
    f('fill').style.width = (pct || 0) + '%'; f('bar').setAttribute('aria-valuenow', Math.floor(pct || 0));
    f('left').textContent = 'Prioritising: ' + md.name + (pct != null ? ' · ' + Math.floor(pct) + '% caught up' : '');
    f('right').textContent = right;

    /* the sentence in the yellow note */
    const have = { manga: s.ch, toei: s.ep, wit: s.wit, live: s.laS }[m];
    const where = m === 'manga' ? 'manga chapter ' + s.ch : m === 'toei' ? 'Toei anime episode ' + s.ep : m === 'wit' ? 'WIT anime episode ' + s.wit
                : 'live-action season ' + s.laS + (s.laE != null ? ', episode ' + s.laE : '');
    const need = { manga: 'manga chapter', toei: 'Toei episode', wit: 'WIT episode', live: 'live-action season and episode' }[m];
    const newest = m === 'manga' ? 'chapter (' + L.ch + ')' : m === 'toei' ? 'episode (' + L.ep + ')' : m === 'wit' ? 'episode (' + L.wit + ')'
                 : 'episode (Season ' + L.laS + ', Episode ' + L.laE + ')';
    let msg;
    if (!on) msg = 'Spoiler Safety is OFF, so every fruit is shown. Turn it on in 📍 My Progress to hide the fruits you have not reached yet.';
    else if (have == null) msg = 'Spoiler Safety is ON, prioritising the ' + md.name + '. Enter your ' + need + ' in 📍 My Progress to start unlocking fruits.';
    else if (P.isCaughtUp(m)) msg = 'You are caught up to the ' + md.name + '. Showing fruits revealed up to the latest ' + newest + '.';
    else msg = 'Spoiler Safety is ON (prioritising the ' + md.name + '): only fruits revealed up to ' + where + ' are being shown.';
    if (on && (m === 'wit' || m === 'live')) msg += ' Fruits with no first appearance in this medium are checked against your manga chapter' + (s.ch == null ? ' (not set yet)' : ' (' + s.ch + ')') + ' instead.';
    f('note').textContent = msg;
  }
  const openBtn = box && box.querySelector('[data-a="open"]');
  if (openBtn) openBtn.addEventListener('click', () => {            // open the My Progress panel (bottom-left)
    const pill = document.querySelector('#opsgPg .pg-pill');
    if (pill && pill.getAttribute('aria-expanded') !== 'true') pill.click();
    if (pill) pill.focus();
  });

  /* any change in My Progress (numbers, priority, Spoiler Safety on/off, I'm caught up) redraws the cards and the box */
  document.addEventListener('opsg:latest', () => { renderBox(); renderParts(); });              // elbaph-live.js reported the newest chapter / episode
  if (P) P.onChange(() => { refresh(); renderBox(); });
  /* =====================================================================
     KEEPS THE SEARCH, FILTERS AND ORDER WHEN THE PAGE IS REFRESHED  (devil-fruit)
     ===================================================================== */
  const STATE_KEY = 'opsg.devil-fruits.state.v1';
  const ORDER_VALUES = ['old', 'new', 'az'];
  function saveState() {                                           // runs after every redraw of the cards
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify({
        q: input.value, order, shown, arc: spoilerOn() ? arcSel.value : '', part,
        type: [...sel.type],
        awk: [...sel.awk]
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
    (saved.awk || []).forEach(k => sel.awk.add(k));
    if (Number.isInteger(saved.part)) part = saved.part;                  // the chosen story part
  }
  refresh(); renderBox();
  if (saved) {
    if (saved.arc && spoilerOn() && [...arcSel.options].some(o => o.value === saved.arc)) { arcSel.value = saved.arc; update(); }
    if (saved.shown > PAGE) { shown = saved.shown; draw(false); }     // the "See More" count
  }
})();