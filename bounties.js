/* Bounties page: builds the wanted posters from bounty-data.js, and handles
   search (name OR bounty range), the active/revoked filter and sorting. */
(function () {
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

  const grid = document.querySelector('#board');
  if (!grid) return;

  /* ---------- data + posters ---------- */
  const DATA = window.BOUNTY_DATA || [], DIR = window.BOUNTY_IMG_DIR || '';
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => n.toLocaleString('en-US');
  const short = n => n >= 1e9 ? +(n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'K' : String(n);
  const FINE = 'Because this work is a fiction, any resemblance to actual persons, living or dead, or real organizations is purely coincidental.';
  const FINE_CG = 'Bounty issued by the Cross Guild. Subject may be delivered either dead or alive.';
  const CROWN = '<svg class="ico crown" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 24L6 8L14 16L20 4L26 16L34 8L37 24Z" fill="#e3b341" stroke="#6b4e00" stroke-width="2" stroke-linejoin="round"/></svg>';
  const STAR = '<span class="ico star" aria-hidden="true">★</span>';

  const rows = DATA.map(([name, amount, st, img, x]) => Object.assign({ name, amount, revoked: st === 'r', img: img || '' }, x || {}))
                   .sort((a, b) => b.amount - a.amount);

  const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] || 'th'));   // 1st, 2nd, 3rd, 4th...

  /* back of a poster: Current Bounty on top, then past bounties high -> low (the lowest one is the 1st bounty) */
  function backHTML(r) {
    let h = '<div class="poster face back" aria-hidden="true">';
    if (r.cg) {
      const label = r.cg.n + ' ' + r.cg.kind + (r.cg.n > 1 ? 's' : '');
      h += '<h3 class="b-title">CROSS GUILD</h3><p class="b-name">' + esc(r.title || r.name) + '</p><ul class="b-list">' +
           '<li><span>Rank</span><b>' + esc(r.cg.rank) + '</b></li>' +
           '<li><span>Marks</span><b>' + esc(label) + '</b></li>' +
           (r.cg.def ? '<li><span>Default for this rank</span><b>฿' + fmt(r.cg.def) + '</b></li>' : '') +
           '<li class="cur"><span>This bounty</span><b>฿' + fmt(r.amount) + '</b></li></ul>' +
           '<p class="b-note">A special bounty set by the Cross Guild. It does not follow the default rank rule.</p>';
    } else {
      const past = (r.past || []).map(p => typeof p === 'number' ? { a: p } : { a: p[0], n: p[1] }).sort((x, y) => y.a - x.a);
      h += '<h3 class="b-title">PAST BOUNTIES</h3><p class="b-name">' + esc(r.title || r.name) + '</p><ul class="b-list">' +
           '<li class="cur"><span>Current Bounty' + (r.min ? ' (at least)' : '') + '</span><b>฿' + fmt(r.amount) + '</b></li>' +
           past.map((p, i) => '<li><span>' + ordinal(past.length - i) + ' Bounty</span><b>฿' + fmt(p.a) + (p.n ? '<small>' + esc(p.n) + '</small>' : '') + '</b></li>').join('') +
           '</ul>' + (r.note ? '<p class="b-note">' + esc(r.note) + '</p>' : '');
    }
    return h + '<p class="b-hint">↻ Tap to flip back</p></div>';
  }

  const cards = rows.map(r => {
    const flippable = !!(r.cg || (r.past && r.past.length));
    const el = document.createElement('article');
    el.className = 'pcard' + (r.revoked ? ' revoked' : '') + (r.cg ? ' cg' : '') + (r.style === 'brook' ? ' brook' : '') + (flippable ? ' flippable' : '');
    el.setAttribute('aria-label', r.name + ', bounty ' + (r.min ? 'at least ' : '') + fmt(r.amount) + ' Berries' + (r.revoked ? ', revoked' : ''));
    const photo = r.img ? '<img src="' + esc(DIR + r.img) + '" alt="' + esc(r.name) + '" loading="lazy">' : '<span class="q" aria-hidden="true">?</span>';
    const hint = flippable ? '<span class="flip-hint" aria-hidden="true">↻ ' + (r.cg ? 'Details' : 'Past bounties') + '</span>' : '';
    const icons = r.cg ? Array(r.cg.n).fill(r.cg.kind === 'crown' ? CROWN : STAR).join('') : '';
    el.innerHTML =
      '<div class="flip"><div class="poster face front">' +
        '<h3 class="p-wanted">' + (r.cg ? 'REWARD' : 'WANTED') + '</h3>' +
        '<div class="photo-wrap"><div class="p-photo">' + photo + '</div>' + hint + '</div>' +
        (r.cg ? '<div class="p-rank">' + icons + '</div>'
              : '<p class="p-dead">' + (r.style === 'brook' ? 'DEAD <small>or</small> ALIVE' : 'DEAD OR ALIVE') + '</p>') +
        '<h4 class="p-name"><span>' + esc(r.title || r.name) + '</span></h4>' +
        '<p class="p-amount">' + (r.min ? '<span class="p-min">at least</span> ' : '') + '฿' + fmt(r.amount) + '-</p>' +
        '<div class="p-foot"><p class="p-fine">' + (r.cg ? FINE_CG : FINE) + '</p>' + (r.cg ? '' : '<p class="p-marine">MARINE</p>') + '</div>' +
        (r.revoked ? '<span class="stamp">REVOKED</span>' : '') +
      '</div>' + (flippable ? backHTML(r) : '') + '</div>';
    const img = el.querySelector('img');                                 // missing image -> question mark
    if (img) img.addEventListener('error', () => { img.parentNode.innerHTML = '<span class="q" aria-hidden="true">?</span>'; });
    if (flippable) { el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-pressed', 'false'); }
    el._r = r; el._n = norm(r.name + ' ' + (r.title || ''));
    return el;
  });
  grid.append(...cards);

  /* ---------- flipping ---------- */
  function flip(c) {
    const on = c.classList.toggle('flipped');
    c.setAttribute('aria-pressed', on);
    c.querySelector('.front').setAttribute('aria-hidden', on);
    c.querySelector('.back').setAttribute('aria-hidden', !on);
  }
  grid.addEventListener('click', e => { const c = e.target.closest('.pcard.flippable'); if (c) flip(c); });
  grid.addEventListener('keydown', e => {
    const c = e.target.closest && e.target.closest('.pcard.flippable');
    if (c && c === e.target && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(c); }
  });

  /* ---------- stat chips ---------- */
  const stat = (k, v) => document.querySelectorAll('[data-stat="' + k + '"]').forEach(e => e.textContent = v);
  stat('total', rows.length);
  stat('active', rows.filter(r => !r.revoked).length);
  stat('revoked', rows.filter(r => r.revoked).length);
  if (rows[0]) stat('top', rows[0].name + ' ฿' + short(rows[0].amount));

  /* ---------- filtering + sorting ---------- */
  const input = $('#q'), sortSel = $('#sort'), count = $('#count'), empty = $('#empty');
  const legends = [$('#status'), $('#issuer')].filter(Boolean);        // status (active/revoked) + issuer (Marine/Cross Guild)
  const on = { active: true, revoked: true, marine: true, cg: true };
  const syncStatus = () => legends.forEach(l => l.querySelectorAll('button[data-filter]').forEach(b => b.setAttribute('aria-pressed', on[b.dataset.filter])));

  function apply() {
    const p = parse(input.value);
    let shown = 0;
    cards.forEach(c => {
      const r = c._r;
      let ok = (r.revoked ? on.revoked : on.active) && (r.cg ? on.cg : on.marine);
      if (ok && p.text) ok = c._n.includes(p.text);
      if (ok && p.range) ok = r.amount >= p.range.min && r.amount <= p.range.max;
      c.hidden = !ok; if (ok) shown++;
    });
    count.textContent = 'Showing ' + shown + ' of ' + rows.length + ' bounties';
    empty.hidden = shown > 0;
  }
  function order() {
    const v = sortSel.value;
    const sorted = [...cards].sort((a, b) =>
      v === 'low' ? a._r.amount - b._r.amount : v === 'az' ? a._r.name.localeCompare(b._r.name) : b._r.amount - a._r.amount);
    grid.append(...sorted);
  }
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 150); });
  sortSel.addEventListener('change', order);
  legends.forEach(l => l.addEventListener('click', e => {
    const b = e.target.closest('button[data-filter]'); if (!b) return;
    on[b.dataset.filter] = !on[b.dataset.filter]; syncStatus(); apply();
  }));
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { input.value = b.dataset.q; apply(); input.focus(); }));

  apply();
})();