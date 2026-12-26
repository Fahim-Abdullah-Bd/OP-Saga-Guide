/* =====================================================================
   progress.js  -  the visitor's reading/watching progress, site-wide.
   Add ONE line before </body> on EVERY page (on the Devil Fruit page it must come BEFORE devil-fruit-data.js):
        <script src="progress.js"></script>
   It adds its own styles and a "My Progress" bar (bottom-left). It does five jobs:
     1. Keeps 5 numbers: manga chapter, Toei episode, WIT episode, live-action season + episode.
     2. Spoiler Safety (on/off) + the medium to prioritise (manga / Toei / live action / WIT).
     3. Spoiler Safety hides links to saga pages the visitor has not reached, and shows a gate if they open one.
     4. On saga pages, arcs the visitor has fully finished glow (the table is read automatically).
     5. "I'm caught up" buttons: set a medium to its latest chapter / episode (see LATEST POINTS below).
     6. On saga pages, fills the black "Your Journey Through ..." box (<section id="sagaProg">, see renderSagaBox).
   Storage: this browser (localStorage). For accounts, define window.OPSG_PROGRESS_ADAPTER before this
   file (see BACKEND-SPEC.md): { load: async () => state|null, save: async (state) => {} }.
   Other pages use:  OPSG_PROGRESS.get() / .set({...}) / .onChange(fn) / .visible({ch,ep,wit,la:[season,ep]}) / .effective()
                     OPSG_PROGRESS.latest() / .isCaughtUp('manga'|'toei'|'wit'|'live') / .catchUp(medium)
   ===================================================================== */
(function () {
  if (window.OPSG_PROGRESS) return;
  const KEY = 'opsg.progress.v1', NUM = ['ch', 'ep', 'wit', 'laS', 'laE'], PRIOS = ['manga', 'toei', 'live', 'wit'];
  const DEF = { ch: null, ep: null, wit: null, laS: null, laE: null, spoiler: false, prio: 'manga', updated: 0 };
  const LABEL = { manga: 'Manga chapter', toei: 'Toei episode', live: 'live-action season', wit: 'WIT episode' };
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');   // folder this file lives in

  /* ---------- SAGA START POINTS (edit freely, or define window.OPSG_SAGAS before this file) ----------
     ch = first manga chapter of the saga, ep = first Toei episode, wit = first WIT episode, la = [season, episode].
     A start that is null is "unknown": that saga is then never hidden for that medium.*/
  const SAGAS = window.OPSG_SAGAS || [
    { slug: 'east-blue', name: 'East Blue', ch: 1, ep: 1, la: [1,1]},
    { slug: 'arabasta', name: 'Arabasta', ch: 101, ep: 61, la: [2,2]},
    { slug: 'sky-island', name: 'Sky Island', ch: 218, ep: 136 },
    { slug: 'water-7', name: 'Water 7', ch: 303, ep: 207 },
    { slug: 'thriller-bark', name: 'Thriller Bark', ch: 442, ep: 326 },
    { slug: 'marineford-war', name: 'Marineford War', ch: 490, ep: 385 },
    { slug: 'fish-man-island', name: 'Fish-Man Island', ch: 598, ep: 517 },
    { slug: 'dressrosa', name: 'Dressrosa', ch: 654, ep: 575 },
    { slug: 'wholecake-island', name: 'Whole Cake Island', ch: 802, ep: 747 },
    { slug: 'wano-country', name: 'Wano Country', ch: 909, ep: 890 },
    { slug: 'egghead', name: 'Egghead', ch: 1058, ep: 1086 },
    { slug: 'elbaph', name: 'Elbaph', ch: 1126, ep: 1156 }
  ];
  const bySlug = {}; SAGAS.forEach(s => bySlug[s.slug] = s);

  /* ---------- LATEST POINTS (used by the "I'm caught up" buttons) ----------
     Manga chapter + Toei episode come from elbaph-live.js, which publishes window.OPSG_LATEST = { ch, ep }
     (this file loads elbaph-data.js + elbaph-live.js by itself if the page has not already).
     WIT and live action are typed in here: edit them when something new comes out. */
  const STATIC_LATEST = {
    wit: null,            // WIT anime starts airing in February 2027. Put its latest episode number here once it does.
    laS: 2, laE: 8        // live action: the latest is season 2, episode 8
  };
  const latest = () => {
    const L = window.OPSG_LATEST || {};
    return { ch: L.ch != null ? L.ch : null, ep: L.ep != null ? L.ep : null, wit: STATIC_LATEST.wit, laS: STATIC_LATEST.laS, laE: STATIC_LATEST.laE };
  };
  function loadLatest() {                                // make sure elbaph-live.js is running on this page
    if (window.OPSG_LATEST) return;
    const add = f => { const s = document.createElement('script'); s.src = BASE + f; s.async = false; document.head.appendChild(s); };   // async=false keeps the order
    if (!window.ELBAPH_DATA) add('elbaph-data.js');
    add('elbaph-live.js');
  }

  /* ---------- state ---------- */
  const int = v => { if (v === '' || v == null) return null; const n = Math.floor(Number(v)); return Number.isFinite(n) && n >= 0 && n <= 99999 ? n : null; };
  function clean(o) {
    const s = Object.assign({}, DEF, o || {});
    NUM.forEach(k => s[k] = int(s[k]));
    s.spoiler = !!s.spoiler; if (PRIOS.indexOf(s.prio) < 0) s.prio = 'manga'; s.updated = Number(s.updated) || 0;
    return s;
  }
  const lsGet = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return clean(); } };
  const lsSet = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode etc. */ } };
  let state = lsGet(); const listeners = []; let saveTimer;
  const AD = window.OPSG_PROGRESS_ADAPTER || null;

  const get = () => Object.assign({}, state);
  function set(patch) {                                  // lowering a number is allowed on purpose (rewatch / typo)
    state = clean(Object.assign({}, state, patch, { updated: Date.now() }));
    lsSet(state); emit();
    if (AD && AD.save) { clearTimeout(saveTimer); saveTimer = setTimeout(() => { Promise.resolve(AD.save(get())).catch(() => {}); }, 600); }
  }
  const reset = () => set({ ch: null, ep: null, wit: null, laS: null, laE: null });
  const onChange = fn => { listeners.push(fn); };
  function emit() {
    listeners.forEach(f => { try { f(get()); } catch (e) { /* one bad listener must not stop the rest */ } });
    if (typeof document !== 'undefined') { document.dispatchEvent(new CustomEvent('opsg:progress', { detail: get() })); refreshAll(); }
  }

  /* ---------- caught up ---------- */
  function isCaughtUp(m) {                               // is the visitor at (or past) the latest release of this medium?
    const L = latest(), s = state;
    if (m === 'manga') return L.ch != null && s.ch != null && s.ch >= L.ch;
    if (m === 'toei') return L.ep != null && s.ep != null && s.ep >= L.ep;
    if (m === 'wit') return L.wit != null && s.wit != null && s.wit >= L.wit;
    if (m === 'live') return L.laS != null && s.laS != null && s.laE != null && (s.laS > L.laS || (s.laS === L.laS && s.laE >= L.laE));
    return false;
  }
  function catchUp(m) {                                  // set one medium to its latest; false if the latest is not known
    const L = latest();
    if (m === 'manga' && L.ch != null) set({ ch: L.ch });
    else if (m === 'toei' && L.ep != null) set({ ep: L.ep });
    else if (m === 'wit' && L.wit != null) set({ wit: L.wit });
    else if (m === 'live' && L.laS != null) set({ laS: L.laS, laE: L.laE });
    else return false;
    return true;
  }

  /* ---------- the spoiler rules ---------- */
  /* visible(reveal): can this item be shown? reveal = { ch, ep, wit, la:[season, episode] } = where it is first revealed.
     Uses the prioritised medium. If an item has no point for that medium (live action / WIT), the manga chapter is used instead. */
  function visible(r) {
    r = r || {}; const s = state; if (!s.spoiler) return true;
    const manga = () => r.ch != null && r.ch <= (s.ch || 0);
    if (s.prio === 'toei' && 'ep' in r) return r.ep != null && r.ep <= (s.ep || 0);
    if (s.prio === 'wit' && r.wit != null) return r.wit <= (s.wit || 0);
    if (s.prio === 'live' && r.la) return r.la[0] < (s.laS || 0) || (r.la[0] === (s.laS || 0) && r.la[1] <= (s.laE || 0));
    return manga();
  }
  function effective() {                                 // for pages that think in "chapter n" / "episode n"
    if (!state.spoiler) return null;
    return state.prio === 'toei' ? { kind: 'ep', n: state.ep || 0 }
         : state.prio === 'manga' ? { kind: 'ch', n: state.ch || 0 }
         : { kind: 'ch', n: state.ch || 0, fallback: true };   // live action / WIT: no data on that page yet -> manga chapter
  }
  function sagaStart(sg) {
    const p = state.prio;
    return p === 'toei' ? { v: sg.ep, cur: state.ep, name: 'Toei episode' } : p === 'wit' ? { v: sg.wit, cur: state.wit, name: 'WIT episode' }
         : p === 'live' && sg.la ? { v: sg.la[0], cur: state.laS, name: 'live-action season' } : { v: sg.ch, cur: state.ch, name: 'Manga chapter' };
  }
  function sagaRevealed(sg) {                            // unknown start = never hidden
    if (!state.spoiler) return true; const x = sagaStart(sg);
    return x.v == null || (x.cur || 0) >= x.v;
  }

  /* ---------- arc glow: read the table, decide if an arc is finished ---------- */
  function parseCell(t) {                                // "45, 48–53 (7)" -> {max:53, open:false}; "1156–1180+ (25 so far)" -> open
    t = (t || '').replace(/\s+/g, ' ').trim();
    if (!/^[\d\s,\u2013\u2014\-+?]+(\(.*\))?$/.test(t)) return null;
    const nums = t.replace(/\(.*\)/, '').match(/\d+/g); if (!nums) return null;
    return { max: Math.max.apply(null, nums.map(Number)), open: /[+?]|so far/i.test(t) };
  }
  function parseLive(t) { const m = (t || '').match(/S(\d+)\s*[\u00b7.\-]?\s*Ep\s*(\d+)(?:\s*[\u2013\-]\s*(\d+))?/i); return m ? { s: +m[1], e: +(m[3] || m[2]) } : null; }
  function rowDone(c) {                                  // prioritised medium first, then manga, Toei, WIT, live action
    const s = state, order = [s.prio, 'manga', 'toei', 'wit', 'live'].filter((m, i, a) => a.indexOf(m) === i);
    for (const m of order) {
      if (m === 'live') { const L = parseLive(c.live); if (!L) continue; return s.laS != null && (L.s < s.laS || (L.s === s.laS && s.laE != null && L.e <= s.laE)); }
      const I = parseCell(c[m]); if (!I) continue; if (I.open) return false;
      const v = { manga: s.ch, toei: s.ep, wit: s.wit }[m]; return v != null && v >= I.max;
    }
    return false;
  }
  function markArcs() {
    const table = document.querySelector('.table-wrap table'); if (!table) return;
    const kinds = [].slice.call(table.querySelectorAll('thead th')).slice(2).map(th => {
      const t = th.textContent; return /toei/i.test(t) ? 'toei' : /wit/i.test(t) ? 'wit' : /manga/i.test(t) ? 'manga' : /live/i.test(t) ? 'live' : null; });
    table.querySelectorAll('tbody').forEach(tb => {
      let all = tb.rows.length > 0;
      [].forEach.call(tb.rows, tr => {
        const ty = tr.querySelector('td.type'); if (!ty) return;
        const c = {}; let i = 0;
        for (let td = ty.nextElementSibling; td; td = td.nextElementSibling) for (let k = 0; k < td.colSpan; k++) { const kd = kinds[i++]; if (kd) c[kd] = td.textContent; }
        const d = rowDone(c); tr.classList.toggle('arc-done', d); if (!d) all = false;
      });
      const g = tb.querySelector('td.group'); if (g) g.classList.toggle('arc-done', all);
    });
  }

  /* ---------- hide future sagas ---------- */
  const slugOf = h => (h || '').split(/[?#]/)[0].split('/').pop().replace(/\.html$/, '');
  const curSlug = typeof location !== 'undefined' ? slugOf(location.pathname) : '';
  const peeked = () => { try { return sessionStorage.getItem('opsg.peek.' + curSlug) === '1'; } catch (e) { return false; } };
  function guards() {
    document.querySelectorAll('a[href]').forEach(a => {
      const sg = bySlug[slugOf(a.getAttribute('href'))]; if (!sg || sg.slug === curSlug) return;
      if (!sagaRevealed(sg)) a.setAttribute('data-opsg-hid', '1'); else a.removeAttribute('data-opsg-hid');
    });
    const old = document.getElementById('opsgGate'), sg = bySlug[curSlug];
    const need = sg && !sagaRevealed(sg) && !peeked();
    if (!need) { if (old) { old.remove(); document.documentElement.style.overflow = ''; } return; }
    if (old) return;
    const x = sagaStart(sg), g = document.createElement('div');
    g.id = 'opsgGate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', 'Spoiler Safety');
    g.innerHTML = '<div class="pg-gate-box"><h2>🛡️ Spoiler Safety is on</h2><p><b>' + sg.name + '</b> starts at ' + x.name + ' ' + x.v +
      ', which is past your progress. This page is hidden so it does not spoil anything.</p><div class="pg-row">' +
      '<button type="button" class="pg-b" data-a="off">Turn off Spoiler Safety</button><button type="button" class="pg-b alt" data-a="peek">Show this page once</button>' +
      '<a class="pg-b alt" href="saga-hub.html">Back to Saga Hub</a></div></div>';
    g.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'off') set({ spoiler: false });
      else { try { sessionStorage.setItem('opsg.peek.' + curSlug, '1'); } catch (er) { /* ignore */ } guards(); }
    });
    document.body.appendChild(g); document.documentElement.style.overflow = 'hidden';
  }

  /* ---------- "Your journey through this saga" black box (saga pages) ----------
     HTML (copy to every saga page, between the picture and the arc table):
       <section class="saga-prog" id="sagaProg" data-saga="East Blue" data-ch="1-100" data-ep="1-61" data-wit="" data-la="S1E1-S2E1"> ... </section>
     data-ch / data-ep / data-wit = "first-last"  ("1126-latest" = up to the newest one).
     data-la = "S1E1-S2E1"  ("S3E1-latest" works too).  Leave a value empty when the saga is not out in that medium yet. */
  const rng = t => { const m = String(t || '').trim().match(/^(\d+)\s*[-\u2013\u2014]\s*(\d+|latest)$/i); return m ? { lo: +m[1], hi: /latest/i.test(m[2]) ? null : +m[2] } : null; };
  const laRng = t => { const m = String(t || '').trim().match(/^S(\d+)\s*E(\d+)\s*[-\u2013\u2014]\s*(?:S(\d+)\s*E(\d+)|latest)$/i); return m ? { lo: [+m[1], +m[2]], hi: m[3] ? [+m[3], +m[4]] : null } : null; };
  const cmpLA = (a, b) => a[0] - b[0] || a[1] - b[1];
  const laTxt = a => 'S' + a[0] + ' \u00b7 E' + a[1];
  const MEDN = { manga: 'manga', toei: 'Toei anime', wit: 'WIT anime', live: 'live action' };
  const MEDL = { manga: 'Manga', toei: 'Toei anime', wit: 'WIT anime', live: 'Live action' };
  function renderSagaBox() {
    const root = document.getElementById('sagaProg'); if (!root) return;
    const f = k => root.querySelector('[data-f="' + k + '"]'), s = state, L = latest(), m = s.prio, saga = root.dataset.saga || 'this saga';
    const R = { manga: rng(root.dataset.ch), toei: rng(root.dataset.ep), wit: rng(root.dataset.wit), live: laRng(root.dataset.la) };
    const cur = { manga: s.ch, toei: s.ep, wit: s.wit }, lat = { manga: L.ch, toei: L.ep, wit: L.wit }, st = {};
    ['manga', 'toei', 'wit'].forEach(k => {
      const r = R[k], hi = r ? (r.hi != null ? r.hi : lat[k]) : null;
      if (!r || hi == null) { st[k] = { na: true }; return; }
      const total = hi - r.lo + 1, p = cur[k];
      st[k] = { lo: r.lo, hi, total, open: r.hi == null, set: p != null };
      if (p != null) { const done = Math.max(0, Math.min(total, p - r.lo + 1)); Object.assign(st[k], { done, pct: done / total * 100, started: p >= r.lo, finished: p >= hi }); }
    });
    const lr = R.live, lhi = lr ? (lr.hi || (L.laS != null ? [L.laS, L.laE] : null)) : null;
    if (!lr || !lhi) st.live = { na: true };
    else {
      st.live = { lo: lr.lo, hi: lhi, open: !lr.hi, set: s.laS != null };
      if (s.laS != null) { const c = [s.laS, s.laE || 0]; Object.assign(st.live, { started: cmpLA(c, lr.lo) >= 0, finished: cmpLA(c, lhi) >= 0 }); }
    }

    f('title').textContent = '\ud83d\udccd Your Journey Through ' + saga + ' (Spoiler Safety ' + (s.spoiler ? 'ON' : 'OFF') + ')';

    /* the four tiles */
    root.querySelectorAll('.sp-tile').forEach(t => {
      const k = t.dataset.m, x = st[k]; let big = '\u2014', em = '';
      if (x.na) em = k === 'wit' ? 'Not released yet' : 'Not out yet';
      else if (!x.set) em = 'Not set';
      else if (k === 'live') { big = 'S' + s.laS + (s.laE != null ? ' \u00b7 E' + s.laE : ''); em = !x.started ? 'Not started' : x.finished ? (x.open ? '\u2714 Caught up' : '\u2714 Finished') : 'In progress'; }
      else { big = x.done + ' / ' + x.total; em = x.done === 0 ? 'Not started' : x.finished ? (x.open ? '\u2714 Caught up' : '\u2714 Finished') : Math.floor(x.pct) + '%'; }
      t.querySelector('b').textContent = big;
      t.querySelector('em').textContent = (k === m ? '\u2605 Priority \u00b7 ' : '') + em;
      t.classList.toggle('prio', k === m);
    });

    /* loading bar + the line under it */
    const x = st[m], pct = !x.na && x.set && m !== 'live' ? x.pct : null;
    f('bar').hidden = pct == null; f('fill').style.width = (pct || 0) + '%'; f('bar').setAttribute('aria-valuenow', Math.floor(pct || 0));
    f('left').textContent = 'Prioritising: ' + MEDL[m] + (pct != null ? ' \u00b7 ' + Math.floor(pct) + '% through ' + saga : '');
    f('right').textContent = x.na ? (m === 'wit' ? 'The WIT anime has not reached this saga yet' : 'Not out in the ' + MEDN[m] + ' yet')
      : m === 'live' ? 'Runs ' + laTxt(x.lo) + ' \u2013 ' + laTxt(x.hi) : { manga: 'Chapters ', toei: 'Toei episodes ', wit: 'WIT episodes ' }[m] + x.lo + '\u2013' + x.hi;

    /* the sentence in the yellow note */
    const need = { manga: 'manga chapter', toei: 'Toei episode', wit: 'WIT episode', live: 'live-action season and episode' }[m];
    const nx = document.querySelector('.saga-pager .pager-link.next strong'), next = nx ? nx.textContent.trim() : '';
    const unit = m === 'manga' ? 'chapter ' : 'episode ';
    let msg;
    if (x.na) msg = 'There is nothing from ' + saga + ' in the ' + MEDN[m] + ' yet, so there is no progress to track here.';
    else if (!x.set) msg = 'Enter your ' + need + ' in \ud83d\udccd My Progress to see how far you are through ' + saga + '.';
    else if (!x.started) msg = 'You have not started ' + saga + ' in the ' + MEDN[m] + ' yet. It begins at ' + (m === 'live' ? laTxt(x.lo) : unit + x.lo) + '.';
    else if (x.finished) msg = x.open ? 'You are caught up to the ' + MEDN[m] + '. ' + saga + ' is the newest saga.'
                                       : 'You have finished ' + saga + ' in the ' + MEDN[m] + '! \u2714' + (next ? ' Next up: ' + next + '.' : '');
    else msg = m === 'live' ? 'You are partway through ' + saga + ' in the live action (you are at ' + laTxt([s.laS, s.laE || 0]) + ').'
             : 'You are ' + Math.floor(x.pct) + '% through ' + saga + ' (' + MEDN[m] + ' ' + unit + cur[m] + ' of ' + x.lo + '\u2013' + x.hi + ').';
    f('note').textContent = msg;
  }
  function wireSagaBox() {
    const b = document.querySelector('#sagaProg [data-a="open"]'); if (!b) return;
    b.addEventListener('click', () => {                                  // open the My Progress panel (bottom-left)
      const pill = document.querySelector('#opsgPg .pg-pill');
      if (pill && pill.getAttribute('aria-expanded') !== 'true') pill.click();
      if (pill) pill.focus();
    });
  }

  /* ---------- the progress bar ---------- */
  const CSS = [
    '[data-opsg-hid]{display:none!important}',
    '.pg{position:fixed;left:16px;bottom:calc(var(--pg-lift,0px) + 16px);z-index:900;font-family:"Space Grotesk",system-ui,sans-serif;color:#141414}',
    '.pg-pill{display:flex;align-items:center;gap:8px;max-width:calc(100vw - 32px);padding:8px 16px;font:inherit;font-weight:700;font-size:.85rem;cursor:pointer;color:#141414;background:#f1c232;border:3px solid #141414;border-radius:999px;box-shadow:4px 4px 0 #141414;transition:transform .2s,box-shadow .2s}',
    '.pg-pill:hover,.pg-pill:focus-visible{transform:translateY(-3px);outline:none;box-shadow:4px 7px 0 #141414,0 0 22px 5px rgba(241,194,50,.75)}',
    '.pg-pill .pg-sum{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.pg-panel{position:absolute;left:0;bottom:calc(100% + 12px);width:min(400px,calc(100vw - 32px));max-height:max(160px,calc(100vh - 110px - var(--pg-lift,0px)));overflow:auto;padding:16px;background:#fff;border:4px solid #141414;border-radius:22px;box-shadow:6px 6px 0 #141414}',
    '.pg-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.pg-head b{font-family:Fraunces,Georgia,serif;font-weight:800;font-size:1.25rem}',
    '.pg-x{width:32px;height:32px;display:grid;place-items:center;padding:0;font:inherit;font-weight:800;cursor:pointer;color:#fff;background:#e02600;border:3px solid #141414;border-radius:50%}',
    '.pg-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 12px;align-items:start}.pg-grid label,.pg-prio{display:grid;gap:3px;font-size:.78rem;font-weight:700}',
    '.pg-med{display:grid;gap:6px;align-content:start}.pg-med>.pg-lbl{font-size:.78rem;font-weight:700}',
    '.pg-two{display:grid;grid-template-columns:1fr 1fr;gap:6px}',
    '.pg-cu{font:inherit;font-weight:700;font-size:.7rem;line-height:1.2;cursor:pointer;color:#141414;padding:5px 8px;background:#d8f3dc;border:2px solid #141414;border-radius:999px;transition:transform .15s}',
    '.pg-cu:hover:not(:disabled){transform:translateY(-2px)}.pg-cu[aria-pressed="true"]{background:#93c47d}.pg-cu:disabled{opacity:.55;cursor:not-allowed;background:#eee}',
    '.pg-panel input,.pg-panel select{box-sizing:border-box;min-width:0;width:100%;padding:7px 12px;font:inherit;font-weight:700;color:#141414;background:#fff7e0;border:3px solid #141414;border-radius:999px}',
    '.pg-panel input:focus-visible,.pg-panel select:focus-visible,.pg-cu:focus-visible{outline:3px solid #f1c232;outline-offset:2px}',
    '.pg-row{display:flex;flex-wrap:wrap;align-items:end;gap:10px;margin-top:12px}.pg-prio{flex:1 1 150px}',
    '.pg-b,.pg-switch{font:inherit;font-weight:700;font-size:.82rem;cursor:pointer;text-decoration:none;color:#141414;padding:6px 16px;background:#f1c232;border:3px solid #141414;border-radius:999px;transition:transform .15s}',
    '.pg-b:hover,.pg-switch:hover{transform:translateY(-2px)}.pg-b.alt{background:#d8f3dc}',
    '.pg-switch[aria-pressed="true"]{background:#93c47d}.pg-switch[aria-pressed="true"]::after{content:" ON ✔"}.pg-switch[aria-pressed="false"]::after{content:" OFF"}',
    '.pg-msg{margin:12px 0 0;font-size:.8rem;font-weight:700}',
    '#opsgGate{position:fixed;inset:0;z-index:800;display:grid;place-items:center;padding:20px;background:rgba(223,246,250,.97)}',
    '.pg-gate-box{max-width:560px;padding:28px;text-align:center;background:#fff;border:4px solid #141414;border-radius:28px;box-shadow:8px 8px 0 #141414}',
    '.pg-gate-box h2{margin-bottom:12px;font-size:1.8rem}.pg-gate-box .pg-row{justify-content:center}',
    'tr.arc-done td{filter:brightness(1.12);box-shadow:inset 0 0 0 9999px rgba(255,236,130,.3),inset 0 0 14px rgba(255,200,0,.95);',
    'background-image:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.65) 50%,transparent 60%);background-size:260% 100%;background-repeat:no-repeat;animation:pg-shine 4.5s ease-in-out infinite}',
    'td.group.arc-done{filter:brightness(1.12);box-shadow:inset 0 0 0 9999px rgba(255,236,130,.3),inset 0 0 14px rgba(255,200,0,.95)}',
    'tr.arc-done td.name::before,tr.arc-done td.sub::before,td.group.arc-done::before{content:"✔ ";font-weight:800}',
    '@keyframes pg-shine{0%{background-position:130% 0}60%,100%{background-position:-30% 0}}',
    '@media(max-width:600px){.pg{left:10px;bottom:calc(var(--pg-lift,0px) + 10px)}.pg-grid{grid-template-columns:1fr 1fr}}',
    '@media(prefers-reduced-motion:reduce){tr.arc-done td{animation:none}.pg-pill,.pg-b,.pg-switch,.pg-cu{transition:none}}',
    '@media print{.pg,#opsgGate{display:none}}'
  ].join('');

  let ui = null;
  const inp = k => '<input type="number" min="0" inputmode="numeric" data-k="' + k + '">';
  function build() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const w = document.createElement('div'); w.className = 'pg'; w.id = 'opsgPg';
    w.innerHTML =
      '<button type="button" class="pg-pill" aria-expanded="false" aria-controls="pgPanel">📍 <span class="pg-sum"></span></button>' +
      '<div class="pg-panel" id="pgPanel" hidden role="group" aria-label="My progress">' +
        '<div class="pg-head"><b>My Progress</b><button type="button" class="pg-x" aria-label="Close progress panel">✕</button></div>' +
        '<div class="pg-grid">' +
          '<div class="pg-med"><label>Manga chapter' + inp('ch') + '</label><button type="button" class="pg-cu" data-cu="manga"></button></div>' +
          '<div class="pg-med"><label>Toei anime episode' + inp('ep') + '</label><button type="button" class="pg-cu" data-cu="toei"></button></div>' +
          '<div class="pg-med"><label>WIT anime episode' + inp('wit') + '</label><button type="button" class="pg-cu" data-cu="wit"></button></div>' +
          '<div class="pg-med"><span class="pg-lbl">Live action</span><div class="pg-two"><label>Season' + inp('laS') + '</label><label>Episode' + inp('laE') + '</label></div>' +
            '<button type="button" class="pg-cu" data-cu="live"></button></div>' +
        '</div>' +
        '<div class="pg-row"><button type="button" class="pg-switch" aria-pressed="false" data-k="spoiler">🛡️ Spoiler Safety</button>' +
          '<label class="pg-prio">Prioritise<select data-k="prio"><option value="manga">Manga</option><option value="toei">Toei anime</option><option value="live">Live action</option><option value="wit">WIT anime</option></select></label></div>' +
        '<div class="pg-row"><button type="button" class="pg-b alt" data-a="clear">Clear my numbers</button></div>' +
        '<p class="pg-msg" role="status"></p></div>';
    document.body.appendChild(w);
    ui = { w, pill: w.querySelector('.pg-pill'), panel: w.querySelector('.pg-panel'), sum: w.querySelector('.pg-sum'), msg: w.querySelector('.pg-msg'),
           inputs: [].slice.call(w.querySelectorAll('input[data-k]')), sel: w.querySelector('select'), sw: w.querySelector('.pg-switch'),
           cu: [].slice.call(w.querySelectorAll('[data-cu]')) };
    const toggle = open => { ui.panel.hidden = !open; ui.pill.setAttribute('aria-expanded', open); };
    ui.pill.addEventListener('click', () => toggle(ui.panel.hidden));
    w.querySelector('.pg-x').addEventListener('click', () => { toggle(false); ui.pill.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ui.panel.hidden) { toggle(false); ui.pill.focus(); } });
    document.addEventListener('pointerdown', e => {                       // click / tap anywhere outside the widget closes the panel
      if (ui.panel.hidden || w.contains(e.target)) return;
      if (e.target.closest('[data-a="open"]')) return;                    // the saga page's "open My Progress" button keeps working
      toggle(false);
    });
    ui.inputs.forEach(i => {                                             // one timer per box, so two quick edits never cancel each other
      let t; const save = () => { clearTimeout(t); set({ [i.dataset.k]: int(i.value) }); };
      i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(save, 350); });
      i.addEventListener('change', save);                                // leaving the box saves at once (nothing is lost if you click away fast)
    });
    ui.sel.addEventListener('change', () => set({ prio: ui.sel.value }));
    ui.sw.addEventListener('click', () => set({ spoiler: !state.spoiler }));
    ui.cu.forEach(b => b.addEventListener('click', () => catchUp(b.dataset.cu)));
    w.querySelector('[data-a="clear"]').addEventListener('click', reset);
  }
  function renderCaughtUp() {                            // the label of every "I'm caught up" button
    const L = latest(), info = {
      manga: { v: L.ch, t: 'Ch ' + L.ch }, toei: { v: L.ep, t: 'Ep ' + L.ep }, wit: { v: L.wit, t: 'Ep ' + L.wit },
      live: { v: L.laS, t: 'S' + L.laS + ' · E' + L.laE } };
    ui.cu.forEach(b => {
      const m = b.dataset.cu, x = info[m], done = isCaughtUp(m);
      b.disabled = x.v == null; b.setAttribute('aria-pressed', done);
      b.textContent = x.v != null ? (done ? '✔ Caught up' : "I'm caught up (" + x.t + ')') : (m === 'wit' ? 'Airs from Feb 2027' : 'Latest not known');
      b.title = x.v != null ? 'Set my progress to the latest: ' + x.t : (m === 'wit' ? 'The WIT anime starts airing in February 2027' : 'The newest number could not be loaded');
    });
  }
  function render() {
    const s = state, bits = [];
    if (s.ch != null) bits.push('Ch ' + s.ch); if (s.ep != null) bits.push('Ep ' + s.ep);
    if (s.wit != null) bits.push('WIT ' + s.wit); if (s.laS != null) bits.push('S' + s.laS + (s.laE != null ? ':E' + s.laE : ''));
    ui.sum.textContent = (bits.length ? bits.join(' · ') : 'Set my progress') + '  🛡️ ' + (s.spoiler ? 'ON' : 'OFF');
    ui.inputs.forEach(i => { if (document.activeElement !== i) i.value = s[i.dataset.k] == null ? '' : s[i.dataset.k]; });
    ui.sel.value = s.prio; ui.sw.setAttribute('aria-pressed', s.spoiler);
    const missing = s.spoiler && ({ manga: s.ch, toei: s.ep, wit: s.wit, live: s.laS }[s.prio]) == null;
    ui.msg.textContent = missing ? 'Spoiler Safety is on. Enter your ' + LABEL[s.prio] + ' to start unlocking things.' : (AD ? 'Synced to your account.' : 'Saved on this device.');
    renderCaughtUp();
  }
  function refreshAll() { if (!ui) return; render(); guards(); markArcs(); renderSagaBox(); }

  window.OPSG_PROGRESS = { get, set, reset, onChange, visible, effective, sagaRevealed: s => sagaRevealed(typeof s === 'string' ? bySlug[s] : s), sagas: SAGAS,
    latest, isCaughtUp, catchUp,
    _test: { parseCell, parseLive, rowDone, clean } };

  /* keep the My Progress pill above the footer: when the footer scrolls into view, lift the pill by the same amount */
  function wireDock() {
    const footer = document.querySelector('body > footer') || document.querySelector('footer');
    if (!footer || !ui) return;
    let raf = 0;
    const dock = () => {
      raf = 0;
      const prev = footer.previousElementSibling;       // the Aztec divider overlaps the footer, so stop above it
      const edge = (prev && prev.classList.contains('redline-divider') ? prev : footer).getBoundingClientRect().top;
      const lift = Math.max(0, window.innerHeight - edge);
      ui.w.style.setProperty('--pg-lift', lift + 'px');
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(dock); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('load', queue);
    dock();
  }

  function init() {
    build(); refreshAll(); wireDock();
    loadLatest();                                                        // elbaph-live.js reports the newest chapter / episode
    wireSagaBox();
    document.addEventListener('opsg:latest', () => { if (ui) { renderCaughtUp(); renderSagaBox(); } });
    if (AD && AD.load) Promise.resolve(AD.load()).then(r => {            // account data: newest wins; nothing online yet = upload what we have
      if (r && (r.updated || 0) > state.updated) { state = clean(r); lsSet(state); emit(); }
      else if ((!r || state.updated > (r.updated || 0)) && AD.save && state.updated) AD.save(get());
    }).catch(() => {});
  }
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init(); }
})();

/* =====================================================================
   hero-progress.js  -  the homepage hero picture follows the visitor's progress.
   Add ONE line on the homepage, right AFTER progress.js:
        <script src="progress.js"></script>
        <script src="hero-progress.js"></script>
   - Spoiler Safety OFF (or nothing entered yet)  ->  the normal picture from style.css
   - Spoiler Safety ON                            ->  the picture of the story stage the visitor has reached
                                                      (in the medium they prioritise in My Progress)
   Needs this small change in style.css (see the .hero rule):  the picture is read from a variable, --hero-img.
   ===================================================================== */
(function () {
  const hero = document.querySelector('.hero'), P = window.OPSG_PROGRESS;
  if (!hero || !P) return;
 
  /* ---------- THE PICTURES ----------
     List the stages IN STORY ORDER. The last stage the visitor has reached wins.
       { saga: 'arabasta', img: '...' }                       a whole saga (its start points come from progress.js)
       { name: 'Baratie', ch: 43, ep: 19, img: '...' }        any stage of your own, e.g. a single arc. Give a manga chapter (ch) AND a
                                                              Toei episode (ep) where it starts; wit: and la: [season, episode] are optional.
     A stage with no img is skipped (the stage before it keeps its picture). Paths are relative to the page, like your other images. */
  const STAGES = [
    // East Blue Saga
    { name: 'Romance Dawn',           ch: 1,    ep: 1,    la: [1, 1],  img: 'OPSG Images/hero-images/East-Blue.jpg' },
    { name: 'Orange Town',            ch: 8,    ep: 4,    la: [1, 2],  img: 'OPSG Images/hero-images/Orange-Town.webp' },
    { name: 'Syrup Village',          ch: 22,   ep: 9,    la: [1, 3],  img: 'OPSG Images/hero-images/Syrup-village.jpg' },
    { name: 'Baratie',                ch: 42,   ep: 19,   la: [1, 5],  img: 'OPSG Images/hero-images/Baratie.webp' },
    { name: 'Arlong Park',            ch: 69,   ep: 31,   la: [1, 7],  img: 'OPSG Images/hero-images/Cocoyasi-Village.webp' },
    { name: 'Loguetown',              ch: 96,   ep: 45,   la: [2, 1],  img: 'OPSG Images/hero-images/Loguetown.jpg' },
    // Arabasta Saga
    { name: 'Reverse Mountain',       ch: 101,  ep: 61,   la: [2, 2],  img: 'OPSG Images/hero-images/Reverse-Mountain.avif' },
    { name: 'Whisky Peak',            ch: 106,  ep: 64,   la: [2, 3],  img: 'OPSG Images/hero-images/Whiskey-Peak.png' },
    { name: 'Little Garden',          ch: 115,  ep: 70,   la: [2, 4],  img: 'OPSG Images/hero-images/Little-Garden.jpg' },
    { name: 'Drum Island',            ch: 130,  ep: 78,   la: [2, 6],  img: 'OPSG Images/hero-images/Kureha-sleigh.jpg' },
    { name: 'Arabasta',               ch: 155,  ep: 92,                img: 'OPSG Images/hero-images/Arabasta Saga Card.jpeg' },
    // Sky Island (Skypiea) Saga
    { name: 'Jaya',                   ch: 218,  ep: 144,               img: 'OPSG Images/hero-images/Jaya.webp' },
    { name: 'Skypiea',                ch: 237,  ep: 153,               img: 'OPSG Images/hero-images/Shandora-ruins.jpg' },
    // Water 7 Saga
    { name: 'Long Ring Long Land',    ch: 303,  ep: 207,               img: 'OPSG Images/hero-images/Long_Ring_Long_Land.webp' },
    { name: 'Water 7',                ch: 322,  ep: 229,               img: 'OPSG Images/hero-images/Water-7.jpg' },
    { name: 'Enies Lobby',            ch: 375,  ep: 264,               img: 'OPSG Images/hero-images/Enies-Lobby.jpg' },
    { name: 'Post Enies Lobby',       ch: 431,  ep: 313,               img: 'OPSG Images/hero-images/Post-Enies-Lobby.webp' },
    // Thriller Bark Saga
    { name: 'Thriller Bark',          ch: 442,  ep: 337,               img: 'OPSG Images/hero-images/Thriller-Bark-Graveyard.jpg' },
    // Marineford War Saga
    { name: 'Sabaody Archipelago',    ch: 490,  ep: 385,               img: 'OPSG Images/hero-images/Sabaody-Archipelago.jpg' },
    { name: 'Amazon Lily',            ch: 514,  ep: 408,               img: 'OPSG Images/hero-images/Amazon-Lily.webp' },
    { name: 'Impel Down',             ch: 525,  ep: 422,               img: 'OPSG Images/hero-images/Impel-Down.webp' },
    { name: 'Marineford',             ch: 550,  ep: 459,               img: 'OPSG Images/hero-images/Marineford-War.webp' },
    { name: 'Post War',               ch: 581,  ep: 490,               img: 'OPSG Images/hero-images/ASL.jpg' },
    // Fish-Man Island Saga
    { name: 'Return to Sabaody',      ch: 598,  ep: 517,               img: 'OPSG Images/hero-images/Sabaody-Archipelago2.jpg' },
    { name: 'Fish-Man Island',        ch: 603,  ep: 523,               img: 'OPSG Images/hero-images/Ryugu-Kingdom.webp' },
    // Dressrosa Saga
    { name: 'Punk Hazard',            ch: 654,  ep: 579,               img: 'OPSG Images/hero-images/Punk-Hazards.webp' },
    { name: 'Dressrosa',              ch: 700,  ep: 629,               img: 'OPSG Images/hero-images/Dressrosa.jpg' },
    // Whole Cake Island Saga
    { name: 'Zou',                    ch: 802,  ep: 751,               img: 'OPSG Images/hero-images/Zou.jpg' },
    { name: 'Whole Cake Island',      ch: 825,  ep: 783,               img: 'OPSG Images/hero-images/Wholecake-Island.webp' },
    { name: 'Reverie',                ch: 903,  ep: 878,               img: 'OPSG Images/hero-images/Empty-Throne.jpg' },
    // Wano Country Saga
    { name: 'Wano Country Act 1',     ch: 909,  ep: 890,               img: 'OPSG Images/hero-images/Kuri.webp' },
    { name: 'Wano Country Act 2',     ch: 925,  ep: 917,               img: 'OPSG Images/hero-images/Udon.webp' },
    { name: 'Wano Country Act 3',     ch: 956,  ep: 959,               img: 'OPSG Images/hero-images/Onigashima.jpg' },
    // Egghead Saga
    { name: 'Egghead',                ch: 1058, ep: 1086,              img: 'OPSG Images/hero-images/Egghead.webp' },
    // Elbaph Saga
    { name: 'Warland Kingdom',        ch: 1126, ep: 1156,              img: 'OPSG Images/hero-images/Walrus-School.webp' },
    { name: 'God Valley Incident',    ch: 1152,                         img: 'OPSG Images/hero-images/God-Valley.png' },
    { name: 'Warland Kingdom Part 2', ch: 1171,                         img: 'OPSG Images/hero-images/Abyss.webp' },
    { name: 'Esperia Kingdom',        ch: 1183,                         img: 'OPSG Images/hero-images/Esperia.jpg' },
    { name: 'Warland Kingdom Part 3', ch: 1186,                         img: 'OPSG Images/hero-images/Luffy-Nika.webp' },
    /* arcs: put them between the sagas, for example
       { name: 'Baratie', ch: 43, ep: 19, img: 'OPSG Images/hero/baratie.jpg' },   (after the East Blue line, before Arabasta) */
  ];
 
  const bySlug = {}; (P.sagas || []).forEach(s => { bySlug[s.slug] = s; });
  const cmpLA = (a, b) => a[0] - b[0] || a[1] - b[1];
  function reached(st, s) {                                      // has the visitor reached this stage, in the medium they prioritise?
    const start = st.saga ? bySlug[st.saga] : st; if (!start) return false;
    if (s.prio === 'toei' && start.ep != null) return start.ep <= (s.ep || 0);
    if (s.prio === 'wit' && start.wit != null) return start.wit <= (s.wit || 0);
    if (s.prio === 'live' && Array.isArray(start.la)) return cmpLA(start.la, [s.laS || 0, s.laE || 0]) <= 0;
    return start.ch != null && start.ch <= (s.ch || 0);          // this stage has no start point in that medium (for example an arc with only "ch"):
  }                                                              // use the manga chapter instead, the same way My Progress does for WIT and live action
  function pick() {                                              // the picture for the visitor's current stage, or null = the normal picture
    const s = P.get();
    if (!s.spoiler) return null;
    let img = null;
    STAGES.forEach(st => { if (st.img && reached(st, s)) img = st.img; });
    return img;
  }
 
  let current;                                                    // the picture asked for last (undefined = nothing yet)
  function apply() {
    const img = pick();
    if (img === current) return;
    current = img;
    if (!img) { hero.style.removeProperty('--hero-img'); return; }
    const url = new URL(img, document.baseURI).href, probe = new Image();
    probe.onload = () => { if (current === img) hero.style.setProperty('--hero-img', 'url("' + url + '")'); };    // only swap once it has loaded: no flash
    probe.onerror = () => { if (current === img) hero.style.removeProperty('--hero-img'); };                    // missing file: keep the normal picture
    probe.src = url;
  }
  P.onChange(apply);
  apply();
})();