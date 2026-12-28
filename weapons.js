/* Weapons page: builds the cards from weapons-data.js and handles search (also the Japanese script), card order,
   the Type tree filter and the Category filter (dropdowns), Spoiler Safety (driven by "My Progress" in progress.js),
   the arc menu and "See More". No flipping: every card shows everything on one side.
   How to add types, categories, looks and patterns: see the top of weapons-data.js (nothing here needs editing). */
(function () {
  'use strict';
  const C = window.WEAPON_CONFIG || {}, DIR = C.imgDir || '', PAGE = 30;
  const weapons = (window.WEAPON_DATA || []).map((f, i) => Object.assign({ i }, f));
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const paras = s => String(s).split('\n').map(x => '<p>' + esc(x) + '</p>').join('');   // \n in the data = new paragraph
  const resolve = f => /^https?:/i.test(f) ? f : DIR + f;
  const blank = x => x == null || x === '' || x === '-' || x === '—';

  const board = $('#board'), input = $('#q'), count = $('#count'), empty = $('#empty');
  const arcWrap = $('#arcWrap'), arcSel = $('#arc'), moreWrap = $('#moreWrap');
  if (!board) return;

  /* ---------- wax seals (vector): symbols are drawn in a 64 x 64 box; S = symbol colour, D = dark wax colour ---------- */
  const pt = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const f1 = n => n.toFixed(1);
  const SYMS = {
    sword: S => `<g transform="rotate(40 32 32)"><path d="M32 7L36.5 13V37H27.5V13Z" fill="${S}"/><rect x="19" y="37" width="26" height="4.5" rx="1.5" fill="${S}"/><rect x="29.8" y="41.5" width="4.4" height="9" fill="${S}"/><circle cx="32" cy="53.5" r="3.2" fill="${S}"/></g>`,
    pole: (S, D) => `<g transform="rotate(42 32 32)"><rect x="30.4" y="22" width="3.2" height="35" rx="1" fill="${S}"/><path d="M32 5C37.5 11 37.5 19 32 24C26.5 19 26.5 11 32 5Z" fill="${S}"/><path d="M34 21L43 23L34 29Z" fill="${S}"/><path d="M30 21L21 23L30 29Z" fill="${S}"/><rect x="28.5" y="23" width="7" height="3" fill="${D}"/></g>`,
    club: (S, D) => '<path d="M15 49L25 39L28 42L18 52C16 53 14 51 15 49Z" fill="{S}"/><circle cx="14" cy="51" r="3" fill="none" stroke="{S}" stroke-width="1.6"/><path d="M25 38L44 15C47 11 52 12 53 16C54 20 50 25 46 28L29 42Z" fill="{S}" stroke="{S}" stroke-width="1.4" stroke-linejoin="round"/><polygon points="36,21 39,17 41,22" fill="{S}"/><polygon points="41,16 44,12 46,17" fill="{S}"/><polygon points="46,13 50,10 50,15" fill="{S}"/><polygon points="39,26 44,25 41,30" fill="{S}"/><polygon points="44,21 49,20 46,25" fill="{S}"/><polygon points="48,17 53,16 50,21" fill="{S}"/>',
    flail: (S, D) => {
      let sp = '';
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5, b = 0.17, p = (r, t) => pt(37, 37, r, t).map(f1).join(' ');
        sp += `<path d="M${p(8, a - b)}L${p(14.5, a)}L${p(8, a + b)}Z" fill="${S}"/>`;
      }
      const chain = [0, 1, 2].map(i => `<circle cx="${f1(21 + i * 4.6)}" cy="${f1(21 + i * 4.6)}" r="2.3" fill="none" stroke="${S}" stroke-width="1.7"/>`).join('');
      return `<rect x="11" y="11" width="6" height="12" rx="2" transform="rotate(-45 14 17)" fill="${S}"/>${chain}${sp}<circle cx="37" cy="37" r="8.5" fill="${S}"/><circle cx="34.5" cy="34.5" r="2.2" fill="${D}"/>`;
    },
    bow: S => `<path d="M24 11Q55 32 24 53" fill="none" stroke="${S}" stroke-width="3.4" stroke-linecap="round"/><path d="M24 11V53" stroke="${S}" stroke-width="1.4"/><path d="M13 32H49" stroke="${S}" stroke-width="2.6" stroke-linecap="round"/><path d="M52 32L44 27.5V36.5Z" fill="${S}"/><path d="M13 32L9.5 28.5M13 32L9.5 35.5M17 32L13.5 28.5M17 32L13.5 35.5" stroke="${S}" stroke-width="1.6" stroke-linecap="round"/>`,
    hazard: S => {
      let o = `<circle cx="32" cy="32" r="4.4" fill="${S}"/>`;
      for (let k = 0; k < 3; k++) {
        const a = (-90 + k * 120) * Math.PI / 180, h = Math.PI / 6;
        const [x1, y1] = pt(32, 32, 20, a - h), [x2, y2] = pt(32, 32, 20, a + h), [x3, y3] = pt(32, 32, 8.5, a + h), [x4, y4] = pt(32, 32, 8.5, a - h);
        o += `<path d="M${f1(x1)} ${f1(y1)}A20 20 0 0 1 ${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}A8.5 8.5 0 0 0 ${f1(x4)} ${f1(y4)}Z" fill="${S}"/>`;
      }
      return o;
    },
    sun: (S, D) => {
      let o = '';
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6, tip = k % 2 ? 17.5 : 22;
        const [x1, y1] = pt(32, 32, 12.5, a - 0.2), [x2, y2] = pt(32, 32, 12.5, a + 0.2), [x3, y3] = pt(32, 32, tip, a);
        o += `<path d="M${f1(x1)} ${f1(y1)}L${f1(x3)} ${f1(y3)}L${f1(x2)} ${f1(y2)}Z" fill="${S}"/>`;
      }
      return o + `<circle cx="32" cy="32" r="10.5" fill="${S}"/><circle cx="32" cy="32" r="5.5" fill="${D}"/>`;
    },
    shield: (S, D) => `<path d="M32 9L50 15V32C50 44 41 52 32 56C23 52 14 44 14 32V15Z" fill="${S}"/><path d="M32 15L44 19V32C44 41 38 47 32 50C26 47 20 41 20 32V19Z" fill="none" stroke="${D}" stroke-width="2"/><path d="M32 19V47M20 31H44" stroke="${D}" stroke-width="1.6"/>`,
    glove: (S, D) => `<rect x="23" y="46" width="22" height="9" rx="2" fill="${D}" stroke="${S}" stroke-width="1.6"/><path d="M22 44C17 36 16 24 24 17C32 10 46 12 48 23C50 33 46 40 44 44Z" fill="${S}"/><ellipse cx="21" cy="34" rx="5" ry="7" fill="${S}" stroke="${D}" stroke-width="1.3"/><path d="M29 24C34 22 40 24 42 30" fill="none" stroke="${D}" stroke-width="1.4"/>`,
    baton: (S, D) => `<g transform="rotate(40 32 32)"><rect x="29.5" y="8" width="5" height="34" rx="2.5" fill="${S}"/><path d="M34.5 20L44 15.5V19L34.5 24Z" fill="${S}"/><rect x="28" y="42" width="8" height="13" rx="2.5" fill="${D}" stroke="${S}" stroke-width="1.6"/></g>`
  };
  const frnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const BLOB = (() => {                                            // an uneven, wax-like edge
    const N = 14, pts = [], mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2, r = 27 + frnd(k + 3) * 4 - 1; pts.push(pt(32, 32, r, a)); }
    const m0 = mid(pts[N - 1], pts[0]); let d = 'M' + f1(m0[0]) + ' ' + f1(m0[1]);
    for (let k = 0; k < N; k++) { const m = mid(pts[k], pts[(k + 1) % N]); d += 'Q' + f1(pts[k][0]) + ' ' + f1(pts[k][1]) + ' ' + f1(m[0]) + ' ' + f1(m[1]); }
    return d + 'Z';
  })();
  function sealInner(d, S, D) {
    if (d.sealImg) return `<image href="${esc(resolve(d.sealImg))}" x="10" y="10" width="44" height="44" preserveAspectRatio="xMidYMid meet"/>`;
    const s = d.seal;
    return typeof s === 'function' ? s(S, D) : String(s || '').replace(/\{S\}/g, S).replace(/\{D\}/g, D);
  }
  function sealHTML(d, id) {                                       // id must be unique per seal on the page
    const w = d.wax || '#bdbdbd', dk = d.waxDark || '#6a6a6a', S = d.symbol || '#111111';
    return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><radialGradient id="wx${id}" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="${w}"/><stop offset="1" stop-color="${dk}"/></radialGradient></defs>` +
      `<path d="${BLOB}" fill="url(#wx${id})" stroke="#141414" stroke-width="1.6"/><circle cx="32" cy="32" r="23.5" fill="none" stroke="${dk}" stroke-width="1.5" opacity=".7"/>${sealInner(d, S, dk)}</svg>`;
  }

  /* ---------- standard designs: one per top-level weapon type. Your own types / changes go in WEAPON_CONFIG.types (weapons-data.js) ---------- */
  const DEFAULTS = [
    { key: 'Swords', match: /^sword/i, wax: '#c8202a', waxDark: '#7a0b12', symbol: '#e8ebf0', seal: SYMS.sword,
      look: { c1: '#f4f4f6', c2: '#b3141c', tc: '#dfe3ea', glow: '#ff4d57', pat: 'repeating-linear-gradient(135deg,transparent 0 16px,rgba(179,20,28,.2) 16px 20px)' } },
    { key: 'Polearms & Staves', match: /^pole|polearm/i, wax: '#8b5a2b', waxDark: '#4d2f12', symbol: '#ffffff', seal: SYMS.pole,
      look: { c1: '#9a6b3b', c2: '#ffffff', tc: '#141414', glow: '#ffd9a0', pat: 'repeating-linear-gradient(0deg,rgba(40,20,5,.25) 0 2px,transparent 2px 16px)' } },
    { key: 'Bludgeon Weapons', match: /^clubs/i, wax: '#c4161c', waxDark: '#ff3b3b', symbol: '#d3202a', seal: SYMS.club,
      look: { c1: '#2b2b2f', c2: '#c4161c', tc: '#ffffff', glow: '#ff3b3b', pat: 'repeating-linear-gradient(45deg,transparent 0 16px,rgba(196,22,28,.28) 16px 20px)' } },
    { key: 'Flails', match: /^flail/i, wax: '#5b3a21', waxDark: '#2e1b0d', symbol: '#c4c4cc', seal: SYMS.flail,
      look: { c1: '#4b301c', c2: '#5f5f66', tc: '#ffd84a', glow: '#c9c9d2', pat: 'repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 2px,transparent 2px 16px)' } },
    { key: 'Projectile Weapons', match: /projectile/i, wax: '#f6c91c', waxDark: '#a67c00', symbol: '#141414', seal: SYMS.bow,
      look: { c1: '#f1c232', c2: '#141414', tc: '#ff4a3a', glow: '#ffd23a', pat: 'repeating-linear-gradient(45deg,transparent 0 14px,rgba(0,0,0,.26) 14px 28px)' } },
    { key: 'Chemical & Biological Weapons', match: /substances/i, wax: '#7b3fb8', waxDark: '#3d1b66', symbol: '#7fa8ff', seal: SYMS.hazard,
      look: { c1: '#6b2fa3', c2: '#2756c9', tc: '#ffffff', glow: '#9a7bff', pat: 'radial-gradient(circle,rgba(255,255,255,.18) 0 4px,transparent 5px)', ps: '28px 28px' } },
    { key: 'Ancient Weapons', match: /ancient/i, wax: '#f4c84a', waxDark: '#a8761a', symbol: '#3d2802', seal: SYMS.sun,
      look: { c1: '#d9a52b', c2: '#ffe066', tc: '#0B2D4D', glow: '#ffd24d', pat: 'repeating-linear-gradient(45deg,transparent 0 16px,rgba(74,50,6,.25) 16px 18px),repeating-linear-gradient(-45deg,transparent 0 16px,rgba(74,50,6,.25) 16px 18px)' } },
    { key: 'Armors', match: /^armou?r/i, wax: '#55555a', waxDark: '#26262a', symbol: '#ffffff', seal: SYMS.shield,
      look: { c1: '#4a4a50', c2: '#101010', tc: '#ffffff', glow: '#b0b0c0', pat: 'radial-gradient(circle,rgba(255,255,255,.14) 0 3px,transparent 4px)', ps: '30px 30px' } },
    { key: 'Truncheon', match: /truncheons|baton/i, wax: '#2a8a94', waxDark: '#0f4a52', symbol: '#ffffff', seal: SYMS.baton,
      look: { c1: '#2f6f8f', c2: '#0d2a3a', tc: '#ffffff', glow: '#5cc8ef', pat: 'repeating-linear-gradient(0deg,transparent 0 14px,rgba(255,255,255,.2) 14px 18px)' } },
    { key: 'Others', match: /^other/i, wax: '#bdbdbd', waxDark: '#6a6a6a', symbol: '#111111', seal: SYMS.glove,
      look: { c1: '#a8a8a8', c2: '#151515', tc: '#ffffff', glow: '#e6e6e6', pat: 'radial-gradient(circle,rgba(0,0,0,.26) 0 4px,transparent 5px)', ps: '26px 26px' } }
  ].map(e => Object.assign({ rootOnly: true }, e));
  const toRe = m => { if (m instanceof RegExp) return m; try { return new RegExp(m, 'i'); } catch (e) { return null; } };
  const USER = Object.entries(C.types || {}).filter(([, d]) => d && typeof d === 'object')
    .map(([key, d]) => Object.assign({ key }, d, { match: d.match ? toRe(d.match) : null }));
  function entryMatches(e, prefix) {                               // does this design entry apply to the type path up to this level?
    if (e.rootOnly && prefix.length > 1) return false;
    const last = prefix[prefix.length - 1], k = norm(e.key);
    return k === prefix.map(norm).join('--') || k === norm(last) || !!(e.match && e.match.test(last));
  }
  const mergeD = (a, b) => { const r = Object.assign({}, a || {}, b); r.look = Object.assign({}, a && a.look, b.look); return r; };
  const OTHERS = DEFAULTS.find(e => e.key === 'Others');
  function designOf(path) {                                        // top level first, each deeper level (subtype, sub-subtype ...) can override parts
    let d = null;
    for (let n = 1; n <= path.length; n++) {
      const prefix = path.slice(0, n);
      [DEFAULTS.find(e => entryMatches(e, prefix)), USER.find(e => entryMatches(e, prefix))].forEach(e => { if (e) d = mergeD(d, e); });
    }
    return d || OTHERS;
  }

  /* ---------- Spoiler Safety: it comes from "My Progress" (progress.js), which also decides the priority medium ---------- */
  const P = window.OPSG_PROGRESS || null;
  const spoilerOn = () => !!(P && P.get().spoiler);
  const rv = o => ({ ch: o.ch, ep: o.ep, wit: o.wit, la: o.la });  // where something is first revealed, in every medium
  const seen = r => !P || P.visible(r);                            // progress.js applies the prioritised medium
  /* A past owner that a LATER change reveals is hidden behind the red "Spoiler" tag only when it already existed (e.g. Wado Ichimonji:
     a change that only adds `past`). When the same change also gives a new owner (`user`), the past owner is simply the previous owner,
     so there is nothing to hide before that moment and the card says "None known". */
  const hiddenPast = f => (f.changes || []).some(c => c.set && !blank(c.set.past) && !('user' in c.set) && !seen(rv(c)));
  function view(f) {                                               // the weapon as the visitor should see it right now
    const v = Object.assign({}, f);
    (f.changes || []).forEach(c => { if (seen(rv(c))) Object.assign(v, c.set); });
    return v;
  }
  function hay(f) {                                                // every name and user the visitor may search for (the Japanese script too)
    const out = [f.n, f.jp, f.en, f.user, f.past];
    (f.changes || []).forEach(c => { if (seen(rv(c))) out.push(c.set.n, c.set.jp, c.set.en, c.set.user, c.set.past); });
    return norm(out.filter(x => !blank(x)).join(' '));
  }

  /* ---------- type paths ("Blades--Swords--Curved, Single-Edged Swords--Katana") and categories ---------- */
  const parsePath = s => String(s).split('--').map(x => x.trim()).filter(Boolean);
  const typePaths = v => (Array.isArray(v.type) ? v.type : v.type ? [v.type] : []).map(parsePath).filter(p => p.length);
  const NOTYPE = 'No type listed';
  const pathsOrNone = v => { const p = typePaths(v); return p.length ? p : [[NOTYPE]]; };
  const pathKey = p => p.map(norm).join('--');
  const topOf = v => pathsOrNone(v)[0][0];
  /* category groups in the Category Filter. The categories listed here are shown first, in this order, under their own heading.
     Change or add groups with WEAPON_CONFIG.categoryGroups (weapons-data.js). Every other category goes under "Others",
     unless it is written "Group--Name" (then that group gets its own heading, below the listed ones). */
  const CAT_GROUPS = C.categoryGroups || [{ label: 'Graded Blades (Meito)', items: ['Famous Blades', 'Grade', 'Skillful Grade', 'Great Grade', 'Supreme Grade'] }];
  const OTHERS_GROUP = 'Others';
  const LEGEND = (C.legendaryGroups || ['Legendary']).map(norm);
  const sameCat = (name, item) => { const a = norm(name), b = norm(item); return a === b || a.startsWith(b + ' ') || a.startsWith(b + '('); };   // "Grade (Wazamono)" is "Grade", but not "Great Grade"
  function catsOf(v) {                                             // category: "Great Grade"  or  ["Great Grade", "Cursed Swords"]  or  "Group--Name"
    const raw = Array.isArray(v.category) ? v.category : v.category ? [v.category] : [];
    return raw.map(x => String(x).trim()).filter(x => !blank(x)).map(x => {
      const i = x.indexOf('--'), name = i > 0 ? x.slice(i + 2).trim() : x;
      const listed = CAT_GROUPS.find(g => g.items.some(it => sameCat(name, it)));
      const group = i > 0 ? x.slice(0, i).trim() : listed ? listed.label : OTHERS_GROUP;
      return { group, name, key: norm(group) + '--' + norm(name) };
    });
  }
  const TYPE_ORDER = C.typeOrder || ['Blades', 'Poles', 'Bludgeon Weapons', 'Flails', 'Projectile Weapons', 'Chemical & Biological Weapons', 'Ancient Weapons', 'Armors', 'Truncheon', 'Others'];
  const CAT_ORDER = C.categoryOrder || ['Cursed', 'Black Blade', 'Creator Weapons', 'Others'];   // order inside ""Others"" and the other groups
  const rank = (list, name) => { const i = list.findIndex(x => norm(name).startsWith(norm(x))); return i < 0 ? 1e6 : i; };


  /* ---------- custom looks ----------
     A weapon's card colours come from its type (see DEFAULTS above and WEAPON_CONFIG.types in weapons-data.js).
     Optional per weapon (also allowed inside "changes"):
        look: "gold"                            a preset defined in WEAPON_CONFIG.looks (weapons-data.js)
        look: { c1, c2, tc, glow, pat, ps }     or colours written right on the weapon
              c1 = main colour, c2 = second colour (inner ring + title ribbon), tc = title colour (picked automatically if left out),
              glow = glow colour (defaults to c1), pat = "diagonal" | "stripes" | "dots" | "checks" | "planks" | "rivets" | "none" | any CSS gradient,
              ps = size of one pattern tile, e.g. "30px 30px"
     Anything left out keeps the type's standard look. The wax seal always follows the type. */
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
  function lookStyle(v, fac) {                                     // the type's look first, then the weapon's own look on top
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



  /* ---------- dropdown menus ---------- */
  const dds = [...document.querySelectorAll('.wp-dd')];
  const closeDD = except => dds.forEach(d => {
    if (d !== except) { d.querySelector('.wp-dd-menu').hidden = true; d.querySelector('.wp-dd-btn').setAttribute('aria-expanded', 'false'); }
  });
  dds.forEach(d => {
    const b = d.querySelector('.wp-dd-btn'), m = d.querySelector('.wp-dd-menu');
    b.addEventListener('click', e => { e.stopPropagation(); const open = m.hidden; closeDD(open ? d : null); m.hidden = !open; b.setAttribute('aria-expanded', open); });
    m.addEventListener('click', e => e.stopPropagation());
    d.addEventListener('focusout', e => { if (e.relatedTarget && !d.contains(e.relatedTarget)) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', () => closeDD(null));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const o = dds.find(d => !d.querySelector('.wp-dd-menu').hidden);
    if (o) { closeDD(null); o.querySelector('.wp-dd-btn').focus(); }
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
      if (x == null) return 1;                                     // weapons with no point in this medium go last
      if (y == null) return -1;
      return (x - y) * dir || (a.f.i - b.f.i) * dir;
    };
  }
  const ddOrder = $('#ddOrder');
  function renderOrder() {
    ddOrder.querySelector('.t').textContent = '↕ Card Order: ' + MEDN[medium()] + ' · ' + (order === 'old' ? 'Oldest First' : 'Youngest First');
    ddOrder.querySelector('.wp-dd-menu').innerHTML = [['old', 'Oldest First'], ['new', 'Youngest First']].map(([k, l]) =>
      '<button type="button" class="wp-opt" role="menuitemradio" data-v="' + k + '" aria-checked="' + (order === k) + '"><span class="tick" aria-hidden="true">' + (order === k ? '✔' : '') +
      '</span><span>' + l + '</span></button>').join('') +
      '<p class="wp-dd-note">Based on the first appearance in the ' + MEDN[medium()] + ' (your priority in My Progress).</p>';
  }
  ddOrder.querySelector('.wp-dd-menu').addEventListener('click', e => {
    const b = e.target.closest('.wp-opt'); if (!b) return;
    order = b.dataset.v; renderOrder(); closeDD(null); ddOrder.querySelector('.wp-dd-btn').setAttribute('aria-expanded', 'false'); update();
  });


  /* ---------- Type Filter (a tree: type > subtype > sub-subtype ...) and Category Filter (grouped) ---------- */
  const sel = { type: new Set(), cat: new Set() };
  const ddType = $('#ddType'), ddCat = $('#ddCat'), openSet = new Set();
  let root = null, nodeMap = new Map(), catGroups = [];
  const sortedKids = n => [...n.children.values()].sort((a, b) => n.depth === 0
    ? (a.label === NOTYPE) - (b.label === NOTYPE) || rank(TYPE_ORDER, a.label) - rank(TYPE_ORDER, b.label) || a.label.localeCompare(b.label)
    : a.label.localeCompare(b.label));
  function buildTree() {                                           // from the weapons the visitor may see, so no hidden type ever shows up
    root = { key: '', label: '', depth: 0, children: new Map(), ids: new Set(), parent: null }; nodeMap = new Map();
    all.forEach(({ f, v }) => pathsOrNone(v).forEach(p => {
      let n = root;
      p.forEach((seg, i) => {
        const k = pathKey(p.slice(0, i + 1));
        let c = n.children.get(k);
        if (!c) { c = { key: k, label: seg, depth: i + 1, children: new Map(), ids: new Set(), parent: n }; n.children.set(k, c); nodeMap.set(k, c); }
        c.ids.add(f.i); n = c;
      });
    }));
    const keep = new Set();                                        // keep the choices valid when new subtypes appear or disappear
    const down = (n, forced) => { const on = forced || sel.type.has(n.key); if (n.key && on) keep.add(n.key); n.children.forEach(c => down(c, on)); };
    const up = n => { n.children.forEach(up); if (n.key && n.children.size) { [...n.children.values()].every(c => keep.has(c.key)) ? keep.add(n.key) : keep.delete(n.key); } };
    down(root, false); up(root); sel.type = keep;
  }
  function toggleType(key, on) {                                   // a ticked type ticks every lower tier; unticking clears them
    const n = nodeMap.get(key); if (!n) return;
    const walk = x => { on ? sel.type.add(x.key) : sel.type.delete(x.key); x.children.forEach(walk); };
    walk(n);
    for (let p = n.parent; p && p.key; p = p.parent) [...p.children.values()].every(c => sel.type.has(c.key)) ? sel.type.add(p.key) : sel.type.delete(p.key);
  }
  const typeOk = v => !sel.type.size || pathsOrNone(v).some(p => sel.type.has(pathKey(p)));
  const catOk = v => !sel.cat.size || catsOf(v).some(c => sel.cat.has(c.key));
  function keepFocus(menu, fn) {                                   // re-drawing a menu must not lose the scroll position or the keyboard focus
    const a = document.activeElement; let q = '';
    if (a && a.matches && menu.contains(a)) q = a.matches('.wp-car') ? '.wp-car[data-open="' + CSS.escape(a.dataset.open) + '"]' : a.matches('input[type="checkbox"]') ? 'input[value="' + CSS.escape(a.value) + '"]' : '';
    const top = menu.scrollTop; fn(); menu.scrollTop = top;
    if (q) { const e = menu.querySelector(q); if (e) e.focus(); }
  }
  function renderTypeMenu() {
    const m = ddType.querySelector('.wp-dd-menu');
    const chosen = [...sel.type].filter(k => { const n = nodeMap.get(k); return n && !(n.parent && n.parent.key && sel.type.has(n.parent.key)); }).length;
    ddType.querySelector('.t').textContent = '🗡️ Type Filter' + (chosen ? ' (' + chosen + ')' : '');
    const hasSel = n => [...n.children.values()].some(c => sel.type.has(c.key) || hasSel(c));
    const row = n => {
      const kids = sortedKids(n), open = openSet.has(n.key), ind = !sel.type.has(n.key) && hasSel(n);
      return '<div class="wp-tn"><div class="wp-trow" style="--d:' + (n.depth - 1) + '">' +
        (kids.length ? '<button type="button" class="wp-car" data-open="' + esc(n.key) + '" aria-expanded="' + open + '" aria-label="' + (open ? 'Hide' : 'Show') + ' the subtypes of ' + esc(n.label) + '">' + (open ? '▼' : '▶') + '</button>' : '<span class="wp-car-sp"></span>') +
        '<label class="wp-opt"><input type="checkbox" value="' + esc(n.key) + '"' + (sel.type.has(n.key) ? ' checked' : '') + (ind ? ' data-ind="1"' : '') + '><span>' + esc(n.label) + '</span><em>' + n.ids.size + '</em></label></div>' +
        (kids.length && open ? '<div class="wp-tk">' + kids.map(row).join('') + '</div>' : '') + '</div>';
    };
    const tops = sortedKids(root);
    m.innerHTML = tops.length ? '<div class="wp-dd-head"><span>Show only these types</span><button type="button" class="wp-dd-clear" data-clear="1">Clear</button></div>' + tops.map(row).join('') +
      '<p class="wp-dd-note">Tick a type to tick everything under it. Use ▶ to open its subtypes.</p>' : '<p class="wp-dd-note">Nothing to filter yet.</p>';
    m.querySelectorAll('input[data-ind]').forEach(i => { i.indeterminate = true; });
  }
  function buildCats() {
    const g = new Map();
    all.forEach(({ v }) => {
      const done = new Set();
      catsOf(v).forEach(c => {
        if (done.has(c.key)) return; done.add(c.key);
        let o = g.get(norm(c.group)); if (!o) { o = { group: c.group, items: new Map() }; g.set(norm(c.group), o); }
        const it = o.items.get(c.key) || { key: c.key, label: c.name, n: 0 }; it.n++; o.items.set(c.key, it);
      });
    });
    const listedIdx = label => CAT_GROUPS.findIndex(x => norm(x.label) === norm(label));
    const itemIdx = (o, label) => { const L = CAT_GROUPS[listedIdx(o.group)]; return L ? L.items.findIndex(it => sameCat(label, it)) : -1; };
    const groupRank = o => listedIdx(o.group) >= 0 ? listedIdx(o.group) : o.group === OTHERS_GROUP ? 1e7 : 1e3 + rank(TYPE_ORDER, o.group);   // listed groups, then your own groups, then Others
    catGroups = [...g.values()].map(o => ({ group: o.group, items: [...o.items.values()].sort((a, b) => listedIdx(o.group) >= 0
        ? itemIdx(o, a.label) - itemIdx(o, b.label)
        : rank(CAT_ORDER, a.label) - rank(CAT_ORDER, b.label) || a.label.localeCompare(b.label)) }))
      .sort((a, b) => groupRank(a) - groupRank(b) || a.group.localeCompare(b.group));
    const valid = new Set(); catGroups.forEach(o => o.items.forEach(i => valid.add(i.key)));
    sel.cat = new Set([...sel.cat].filter(k => valid.has(k)));
  }
  function renderCatMenu() {
    const m = ddCat.querySelector('.wp-dd-menu');
    ddCat.querySelector('.t').textContent = '🏷️ Category Filter' + (sel.cat.size ? ' (' + sel.cat.size + ')' : '');
    m.innerHTML = catGroups.length ? '<div class="wp-dd-head"><span>Show only these categories</span><button type="button" class="wp-dd-clear" data-clear="1">Clear</button></div>' +
      catGroups.map(o => '<div class="wp-grp"><b>' + esc(o.group) + '</b>' + o.items.map(i =>
        '<label class="wp-opt"><input type="checkbox" value="' + esc(i.key) + '"' + (sel.cat.has(i.key) ? ' checked' : '') + '><span>' + esc(i.label) + '</span><em>' + i.n + '</em></label>').join('') + '</div>').join('')
      : '<p class="wp-dd-note">No categories to filter yet.</p>';
  }
  (() => {
    const tm = ddType.querySelector('.wp-dd-menu'), cm = ddCat.querySelector('.wp-dd-menu');
    tm.addEventListener('change', e => {
      const c = e.target.closest('input[type="checkbox"]'); if (!c) return;
      toggleType(c.value, c.checked); keepFocus(tm, renderTypeMenu); update();
    });
    tm.addEventListener('click', e => {
      const car = e.target.closest('.wp-car');
      if (car) { const k = car.dataset.open; openSet.has(k) ? openSet.delete(k) : openSet.add(k); keepFocus(tm, renderTypeMenu); return; }
      if (e.target.closest('[data-clear]')) { sel.type.clear(); keepFocus(tm, renderTypeMenu); update(); }
    });
    cm.addEventListener('change', e => {
      const c = e.target.closest('input[type="checkbox"]'); if (!c) return;
      c.checked ? sel.cat.add(c.value) : sel.cat.delete(c.value); keepFocus(cm, renderCatMenu); update();
    });
    cm.addEventListener('click', e => { if (e.target.closest('[data-clear]')) { sel.cat.clear(); keepFocus(cm, renderCatMenu); update(); } });
  })();


  /* ---------- lazy media ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); e.target.src = e.target.dataset.src; }
  }), { rootMargin: '250px' }) : null;
  function media(file, alt) {
    if (!file) return '<span class="wp-q" aria-hidden="true">?</span>';
    const web = /^https?:/i.test(file), src = resolve(file);
    if (/\.(mp4|webm|ogv)(\?|$)/i.test(file)) return '<video data-src="' + esc(src) + '" controls muted loop playsinline preload="none" aria-label="' + esc(alt) + '"></video>';
    if (web && !/\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(file)) return '<a class="wp-yt" href="' + esc(src) + '" target="_blank" rel="noopener">▶ Watch<small>opens in a new tab</small></a>';
    return '<img data-src="' + esc(src) + '" alt="' + esc(alt) + '">';
  }
  function hookMedia(el) {
    el.querySelectorAll('.wp-slot [data-src]').forEach(m => {
      m.addEventListener('error', () => {
        const s = m.closest('.wp-slot');
        if (s && s._seq) { seqFail(s); return; }                  // a list: skip the broken file
        const z = s.querySelector('.wp-zoom'); if (z) z.remove();
        m.replaceWith(Object.assign(document.createElement('span'), { className: 'wp-q', textContent: '?' }));
      });
      io ? io.observe(m) : (m.src = m.dataset.src);
    });
  }

  /* ---------- several files in one slot: they play one after another (img / userImg can be a list) ----------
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
    card.querySelectorAll('.wp-slot[data-seq]').forEach(s => {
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
    const old = s.querySelector('img,video,.wp-q,.wp-yt');
    old ? old.replaceWith(el) : s.prepend(el);
    s.querySelectorAll('.wp-dot').forEach((d, i) => { d.classList.toggle('on', i === k); d.setAttribute('aria-current', i === k); });
    seqArm(s);
  }
  const seqNext = s => { if (s._seq) seqShow(s, (s._seq.k + 1) % s._seq.files.length); };
  function seqFail(s) {
    const st = s._seq; if (!st) return;
    if (++st.failed >= st.files.length) {                          // every file is broken: show the "?" like a normal slot
      clearTimeout(st.t); s._seq = null;
      s.innerHTML = '<span class="wp-q" aria-hidden="true">?</span><figcaption>' + s.dataset.cap + '</figcaption>';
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
    if (document.hidden) { st.t = setTimeout(() => seqTick(s), 1000); return; }   // wait while the tab is hidden
    seqNext(s);
  }




  /* ---------- one card ---------- */
  Object.assign(PATS, {                                            // extra named patterns you can use in WEAPON_CONFIG / look:{pat:"..."}
    planks: ['repeating-linear-gradient(0deg,rgba(40,20,5,.25) 0 2px,transparent 2px 16px)', 'auto'],
    rivets: ['radial-gradient(circle,rgba(255,255,255,.14) 0 3px,transparent 4px)', '30px 30px']
  });
  const stClass = s => { const w = norm(s || '').split(/\W+/)[0]; return ['active', 'upgraded', 'inactive', 'stored', 'partly', 'destroyed', 'unknown'].includes(w) ? ' st-' + w : ''; };
  function build({ f, v }) {
    const paths = typePaths(v), cats = catsOf(v), design = designOf(paths[0] || [NOTYPE]), el = document.createElement('article');
    el.className = 'wp-card';
    if (v.legendary === true || (v.legendary !== false && cats.some(c => LEGEND.some(l => norm(c.group).startsWith(l))))) el.classList.add('wp-legend');
    const st = lookStyle(v, { look: design.look }); if (st) el.setAttribute('style', st);
    const title = v.n || v.en || 'Unnamed weapon', sub = !blank(v.jp) && !String(title).includes(v.jp) ? v.jp : '';
    el.setAttribute('aria-label', title + (sub ? ' ' + sub : ''));
    const dash = x => blank(x) ? '—' : esc(x);
    const zoomable = file => file && !(/^https?:/i.test(file) && !/\.(png|jpe?g|webp|avif|gif|svg|mp4|webm|ogv)(\?|$)/i.test(file));
    const slot = (file, alt, cap) => {
      const fl = seqOf(file), multi = fl.length > 1;
      const dots = multi ? '<span class="wp-dots">' + fl.map((_, i) =>
        '<button class="wp-dot' + (i ? '' : ' on') + '" type="button" data-k="' + i + '" aria-label="Show ' + esc(cap) + ' image ' + (i + 1) + ' of ' + fl.length + '"></button>').join('') + '</span>' : '';
      return '<figure class="wp-slot' + (multi ? ' wp-multi' : '') + '" data-cap="' + cap + '"' +
        (multi ? ' data-seq="' + esc(JSON.stringify(fl)) + '" data-alt="' + esc(alt) + '"' : '') + '>' +
        media(fl[0] && fl[0].src, alt) + '<figcaption>' + cap + '</figcaption>' +
        (fl.some(x => zoomable(x.src)) ? '<button class="wp-zoom" type="button" aria-label="View ' + esc(alt) + ' (' + cap + ') full size">⤢</button>' : '') + dots + '</figure>';
    };
    const ch = f.chText || (blank(f.ch) ? '—' : f.ch);
    const ep = f.epText || (f.ep === undefined ? '—' : f.ep == null ? 'Not in the anime yet' : f.ep);
    const wit = f.witText || (f.wit === undefined ? '—' : f.wit == null ? 'Not in the anime yet' : f.wit);
    const la = f.laText || (f.la === undefined ? '—' : Array.isArray(f.la) && f.la.length > 1 ? 'S' + f.la[0] + ' · Ep ' + f.la[1] : 'Not in the show yet');
    const typeList = paths.length ? paths.map(p => '<ul class="wp-tl">' + p.map((s, i) => '<li style="--d:' + i + '">' + (i ? '<span class="wp-br" aria-hidden="true">↳</span> ' : '') + esc(s) + '</li>').join('') + '</ul>').join('') : '—';
    const past = !blank(v.past) ? esc(v.past) : hiddenPast(f) ? '<span class="wp-spoiler">⚠ Spoiler</span>' : 'None known';
    el.innerHTML = '<div class="wp-face"><span class="wp-seal" aria-hidden="true">' + sealHTML(design, f.i) + '</span>' +
      '<div class="wp-in"><h3 class="wp-title"><span>' + esc(title) + (sub ? '<small class="wp-sub">' + esc(sub) + '</small>' : '') + '</span></h3>' +
      '<div class="wp-panel"><div class="wp-scroll" tabindex="0" role="region" aria-label="Details of ' + esc(title) + '">' +
        slot(v.img, title + (sub ? ' (' + sub + ')' : ''), 'Weapon') +
        '<dl class="wp-dl">' +
          '<dt>Translation</dt><dd>' + dash(v.en) + '</dd>' +
          '<dt class="h">Type</dt><dd class="h">' + typeList + '</dd>' +
          '<dt>Category</dt><dd>' + (cats.length ? cats.map(c => '<span class="wp-chip">' + esc(c.name) + '</span>').join('') : '—') + '</dd>' +
          '<dt>Artificer</dt><dd>' + dash(v.artificer) + '</dd>' +
          '<dt class="h">First Appearance:</dt>' +
          '<dt class="s">Manga Chapter</dt><dd>' + esc(ch) + '</dd>' +
          '<dt class="s">Toei Anime Episode</dt><dd>' + esc(ep) + '</dd>' +
          '<dt class="s">WIT Anime Episode</dt><dd>' + esc(wit) + '</dd>' +
          '<dt class="s">Live Action</dt><dd>' + esc(la) + '</dd>' +
          '<dt class="s">Arc</dt><dd>' + dash(f.arc) + '</dd>' +
          (blank(v.info) ? '' : '<dt class="h">Info</dt><dd class="h">' + paras(v.info) + '</dd>') +
        '</dl>' +
        slot(v.userImg, blank(v.user) ? 'Owner' : v.user, 'Owner') +
        '<dl class="wp-dl">' +
          '<dt>Owner</dt><dd>' + dash(v.user) + '</dd>' +
          '<dt>Past Owner(s)</dt><dd>' + past + '</dd>' +
          '<dt>Status</dt><dd class="' + stClass(v.status).trim() + '">' + dash(v.status) + '</dd>' +
        '</dl>' +
      '</div></div></div></div>';
    hookMedia(el);
    initSeq(el);
    return el;
  }
 const mediaClick = e => {
  const dot = e.target.closest('.wp-dot');                       // the little dots: jump to that file
    if (dot) { seqShow(dot.closest('.wp-slot'), +dot.dataset.k); return; }
    const z = e.target.closest('.wp-zoom') || (e.target.matches('.wp-slot img') ? e.target : null);   // an image or the ⤢ button opens the viewer
      if (z) openViewer(z.closest('.wp-slot'), z);
};
board.addEventListener('click', mediaClick);


  /* ---------- full-size viewer (floating window) ---------- */
  const lb = document.createElement('div');
  lb.className = 'wp-lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Full size viewer');
  lb.innerHTML = '<div class="wp-lb-box"><button class="wp-lb-close" type="button" aria-label="Close viewer">✕</button><div class="wp-lb-media"></div><p class="wp-lb-cap"></p></div>';
  document.body.appendChild(lb);
  let lbOpener = null;
  function openViewer(slot, opener) {
    const m = slot.querySelector('img,video'); if (!m) return;
    const src = m.getAttribute('src') || m.dataset.src; if (!src) return;
    let el;
    if (m.tagName === 'VIDEO') { m.pause(); el = document.createElement('video'); el.controls = true; el.autoplay = true; el.loop = true; el.playsInline = true; }
    else { el = document.createElement('img'); el.alt = m.alt; }
    el.src = src;
    lb.querySelector('.wp-lb-media').replaceChildren(el);
    lb.querySelector('.wp-lb-cap').textContent = (m.alt || m.getAttribute('aria-label') || '') + ' (' + slot.dataset.cap + ')';
    lbOpener = opener; lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.wp-lb-close').focus();
  }
  function closeViewer() {
    if (lb.hidden) return;
    lb.hidden = true; lb.querySelector('.wp-lb-media').replaceChildren();
    document.body.style.overflow = '';
    if (lbOpener && document.contains(lbOpener)) lbOpener.focus();
    lbOpener = null;
  }
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.wp-lb-close')) closeViewer(); });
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

  /* one small card: weapon name on top, picture, owner below. Colours, pattern, glow and seal come from the weapon's type, like the big card */
  function buildReel(item) {
    const { f, v } = item;
    const paths = typePaths(v), cats = catsOf(v), design = designOf(paths[0] || [NOTYPE]), el = document.createElement('article');
    el.className = 'wp-reel'; el.tabIndex = 0; el.setAttribute('role', 'button');
    if (v.legendary === true || (v.legendary !== false && cats.some(c => LEGEND.some(l => norm(c.group).startsWith(l))))) el.classList.add('wp-legend');
    const st = lookStyle(v, { look: design.look }); if (st) el.setAttribute('style', st);
    const title = v.n || v.en || 'Unnamed weapon', owner = blank(v.user) ? 'No known owner' : v.user;
    const first = seqOf(v.img)[0], file = first && first.src;
    let pic;
    if (!file) pic = '<span class="wp-q" aria-hidden="true">?</span>';
    else if (/\.(mp4|webm|ogv)(\?|$)/i.test(file)) pic = '<video data-src="' + esc(resolve(file)) + '" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>';
    else if (/^https?:/i.test(file) && !/\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(file)) pic = '<span class="wp-q" aria-hidden="true">▶</span>';
    else pic = '<img data-src="' + esc(resolve(file)) + '" alt="' + esc(title) + '" decoding="async">';
    el.setAttribute('aria-label', 'Open ' + title + (blank(v.user) ? '' : ', owner ' + v.user));
    el.innerHTML = '<span class="wp-reel-seal" aria-hidden="true">' + sealHTML(design, 't' + f.i) + '</span>' +
      '<h3 class="wp-reel-title"><span>' + esc(title) + '</span></h3>' +
      '<div class="wp-reel-img">' + pic + '</div>' +
      '<p class="wp-reel-user">' + esc(owner) + '</p>';
    el.querySelectorAll('[data-src]').forEach(m => {                // lazy loading, same observer as the big cards
      m.addEventListener('error', () => m.replaceWith(Object.assign(document.createElement('span'), { className: 'wp-q', textContent: '?' })));
      io ? io.observe(m) : (m.src = m.dataset.src);
    });
    reelData.set(el, item);
    return el;
  }

  /* the full-screen view: it holds the normal big card (build) */
  const reel = document.createElement('div');
  reel.className = 'wp-reel-view'; reel.hidden = true; reel.setAttribute('role', 'dialog'); reel.setAttribute('aria-modal', 'true');
  reel.innerHTML = '<div class="wp-reel-bar"><button class="wp-reel-back" type="button">← Back</button></div><div class="wp-reel-stage"></div>';
  document.body.appendChild(reel);
  const reelStage = reel.querySelector('.wp-reel-stage');
  let reelOpener = null, reelPushed = false, reelY = 0;

  function openReel(item, opener) {
    if (!item || !reel.hidden) return;
    reelStage.replaceChildren(build(item));
    reel.setAttribute('aria-label', (item.v.n || item.v.en || 'Weapon') + ' details');
    reelOpener = opener; reelY = window.scrollY;
    reel.hidden = false;
    document.documentElement.classList.add('wp-reel-lock'); document.body.classList.add('wp-reel-open');
    try { history.pushState({ wpReel: 1 }, ''); reelPushed = true; } catch (e) { reelPushed = false; }   // so the phone's Back button / back swipe closes the card
    reel.querySelector('.wp-reel-back').focus({ preventScroll: true });
  }
  function hideReel() {                                            // closes the view without touching the history
    if (reel.hidden) return;
    reel.hidden = true; reelStage.replaceChildren(); reelPushed = false;
    document.documentElement.classList.remove('wp-reel-lock'); document.body.classList.remove('wp-reel-open');
    window.scrollTo(0, reelY);                                     // back at the exact spot in the grid
    if (reelOpener && document.contains(reelOpener)) reelOpener.focus({ preventScroll: true });
    reelOpener = null;
  }
  function closeReel() {                                           // the ← Back button and Escape: go through the history so it stays in sync
    if (reel.hidden) return;
    if (reelPushed) history.back(); else hideReel();               // history.back() fires "popstate", which calls hideReel()
  }
  window.addEventListener('popstate', () => { if (!reel.hidden) { closeViewer(); hideReel(); } });   // back button / back swipe
  reel.querySelector('.wp-reel-back').addEventListener('click', closeReel);
  reelStage.addEventListener('click', mediaClick);                 // the big card's dots and zoom buttons keep working inside the full-screen view
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !reel.hidden && lb.hidden) closeReel(); });

  board.addEventListener('click', e => { const t = e.target.closest('.wp-reel'); if (t) openReel(reelData.get(t), t); });
  board.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('wp-reel')) { e.preventDefault(); openReel(reelData.get(e.target), e.target); }
  });
  mobile.addEventListener('change', () => { closeReel(); update(); });   // rotating / resizing across 700px switches between grid and big cards

  /* ---------- the main refresh ---------- */
  let all = [], list = [], shown = 0;
  function renderStats() {                                         // the total, and how many weapons of each top-level type (only what the visitor may see)
    const n = new Map();
    all.forEach(({ v }) => { const seenK = new Set(); pathsOrNone(v).forEach(p => { const k = norm(p[0]); if (seenK.has(k)) return; seenK.add(k); const o = n.get(k) || { label: p[0], n: 0 }; o.n++; n.set(k, o); }); });
    $('#stats').innerHTML = '<span class="stat">Weapons <b>' + all.length + '</b></span>' +
      [...n.values()].sort((a, b) => rank(TYPE_ORDER, a.label) - rank(TYPE_ORDER, b.label) || a.label.localeCompare(b.label)).map(o => '<span class="stat">' + esc(o.label) + ' <b>' + o.n + '</b></span>').join('');
  }
  function revealed() {                                            // 1) what the visitor is allowed to see
    all = weapons.filter(f => seen(rv(f))).map(f => ({ f, v: view(f) }));
    renderStats();
    buildTree(); buildCats(); renderTypeMenu(); renderCatMenu();   // 2) filter menus: only types and categories of weapons the visitor may see
    arcWrap.hidden = !spoilerOn();                                 // 3) arc menu: only arcs with a revealed weapon
    const keep = arcSel.value, first = new Map();
    all.forEach(({ f }) => { if (!f.arc) return; const c = f.ch == null ? 1e9 : f.ch; if (!first.has(f.arc) || c < first.get(f.arc)) first.set(f.arc, c); });
    const arcs = [...first].sort((a, b) => a[1] - b[1]).map(x => x[0]);
    arcSel.innerHTML = '<option value="">All arcs</option>' + arcs.map(a => '<option>' + esc(a) + '</option>').join('');
    arcSel.value = spoilerOn() && arcs.includes(keep) ? keep : '';
  }
  function update() {                                              // 4) filters + search + order on top of that
    const q = norm(input.value).trim(), arc = spoilerOn() ? arcSel.value : '';
    list = all.filter(({ f, v }) => {
      if (!typeOk(v) || !catOk(v)) return false;
      if (arc && f.arc !== arc) return false;
      return !q || hay(f).includes(q);                             // names (Japanese script too), users and past users, but only revealed ones
    }).sort(sorter());
    shown = PAGE; draw(true);
  }
  function draw(reset) {
    if (reset) board.replaceChildren();
    const from = board.children.length, to = Math.min(shown, list.length);
    board.append(...list.slice(from, to).map(mobile.matches ? buildReel : build));
    count.textContent = 'Showing ' + to + ' of ' + list.length + ' matching weapons · ' + all.length + ' revealed so far';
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
    box.querySelectorAll('.wp-tile').forEach(t => {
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
    if (!isOn) msg = 'Spoiler Safety is OFF, so every weapon is shown. Turn it on in 📍 My Progress to hide the weapons you have not reached yet.';
    else if (have == null) msg = 'Spoiler Safety is ON, prioritising the ' + name + '. Enter your ' + need + ' in 📍 My Progress to start unlocking weapons.';
    else if (P.isCaughtUp(m)) msg = 'You are caught up to the ' + name + '. Showing weapons revealed up to the latest ' + newest + '.';
    else msg = 'Spoiler Safety is ON (prioritising the ' + name + '): only weapons revealed up to ' + where + ' are being shown.';
    if (isOn && (m === 'wit' || m === 'live')) msg += ' Weapons with no first appearance in this medium are checked against your manga chapter' + (s.ch == null ? ' (not set yet)' : ' (' + s.ch + ')') + ' instead.';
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
     KEEPS THE SEARCH, FILTERS AND ORDER WHEN THE PAGE IS REFRESHED  (weapons)
     ===================================================================== */
  const STATE_KEY = 'opsg.weapons.state.v1';
  const ORDER_VALUES = ['old', 'new'];
  function saveState() {                                           // runs after every redraw of the cards
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify({
        q: input.value, order, shown, arc: spoilerOn() ? arcSel.value : '', open: [...openSet],
        type: [...sel.type],
        cat: [...sel.cat]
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
    (saved.cat || []).forEach(k => sel.cat.add(k));
    (saved.open || []).forEach(k => openSet.add(k));      // the opened branches of the Type Filter
  }
  refresh(); renderBox();
  if (saved) {
    if (saved.arc && spoilerOn() && [...arcSel.options].some(o => o.value === saved.arc)) { arcSel.value = saved.arc; update(); }
    if (saved.shown > PAGE) { shown = saved.shown; draw(false); }     // the "See More" count
  }
})();