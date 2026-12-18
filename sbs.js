/* SBS page logic: builds the folder tabs + volume cards from sbs-data.js,
   handles the category filter and the "find a chapter" search. */
(function () {
  const DATA = window.SBS_DATA || [];
  const CAT = { u: 'usual', a: 'art', v: 'voice', b: 'birthday' };
  const GROUPS = [[4, 43], [44, 74], [75, 107], [108, Infinity]];       // the four "drawers"
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dash = s => s.replace(/-/g, '–').replace(/,/g, ', ');
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  /* ----- read the data ----- */
  const vols = new Map(), index = [];
  DATA.forEach(([v, k, ch, c, title, note]) => {
    const s = { cat: CAT[k], ch: ch || '', c: c || 0, title: title || '', note: note || '' };
    if (!vols.has(v)) vols.set(v, []);
    vols.get(v).push(s);
    if (s.ch) s.ch.split(',').forEach(t => {
      const [a, b] = t.split('-').map(Number);
      for (let n = a; n <= (b || a); n++) index.push({ n, v, cat: s.cat });
    });
  });
  index.sort((x, y) => x.n - y.n);
  if (!index.length) return;

  /* ----- stat chips ----- */
  const stat = (k, val) => document.querySelectorAll('[data-stat="' + k + '"]').forEach(e => e.textContent = val);
  stat('volumes', vols.size);
  stat('first', index[0].n); stat('last', index[index.length - 1].n);
  stat('sbs', DATA.filter(r => r[1] === 'u').reduce((a, r) => a + (r[3] || 0), 0));
  stat('voice', DATA.filter(r => r[1] === 'v').length);
  stat('art', DATA.filter(r => r[1] === 'a').length);

  /* ----- cards ----- */
  function slipHTML(s) {
    let h = '<div class="slip" data-cat="' + s.cat + '">';
    if (s.title) h += '<div class="slip-title">' + esc(s.title) + '</div>';
    if (s.ch) h += '<div class="slip-ch"><span>Ch.</span> ' + dash(s.ch) + '</div>';
    const bits = [];
    if (s.c) bits.push(s.cat === 'usual' ? s.c + ' SBS' : s.c + ' pages');
    if (s.note) bits.push(esc(s.note));
    if (bits.length) h += '<div class="slip-meta">' + bits.join(' · ') + '</div>';
    return h + '</div>';
  }
  const cardHTML = v => {
    const sl = vols.get(v);
    return '<article class="sbs-card' + (sl.some(s => s.cat === 'art') ? ' has-art' : '') + '" id="vol-' + v + '" data-vol="' + v + '">' +
      '<header class="sbs-vol"><span>Vol.</span><b>' + v + '</b></header>' + sl.map(slipHTML).join('') + '</article>';
  };

  /* ----- tabs + panels ----- */
  const tabsEl = $('#tabs'), panelsEl = $('#panels'), groups = [];
  GROUPS.forEach(g => {
    const list = [...vols.keys()].filter(v => v >= g[0] && v <= g[1]).sort((a, b) => a - b);
    if (!list.length) return;
    const i = groups.length, first = list[0], last = list[list.length - 1];
    const chs = index.filter(x => x.v >= first && x.v <= last).map(x => x.n);
    const tab = document.createElement('button');
    tab.className = 'tab'; tab.id = 'tab-' + i; tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', 'panel-' + i);
    tab.innerHTML = '<b>Vol. ' + first + '–' + last + '</b><small>Chapters ' + Math.min(...chs) + '–' + Math.max(...chs) + '</small><i></i>';
    const panel = document.createElement('div');
    panel.className = 'panel'; panel.id = 'panel-' + i; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', tab.id);
    panel.innerHTML = '<div class="sbs-grid">' + list.map(cardHTML).join('') + '</div><p class="empty" hidden>No volumes match the selected labels.</p>';
    tabsEl.appendChild(tab); panelsEl.appendChild(panel);
    groups.push({ tab, panel, vols: list, count: tab.querySelector('i'), empty: panel.querySelector('.empty') });
  });

  function show(i) {
    groups.forEach((g, j) => {
      g.panel.hidden = j !== i;
      g.tab.setAttribute('aria-selected', j === i);
      g.tab.tabIndex = j === i ? 0 : -1;
    });
  }
  groups.forEach((g, i) => {
    g.tab.addEventListener('click', () => show(i));
    g.tab.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { const j = (i + d + groups.length) % groups.length; show(j); groups[j].tab.focus(); }
    });
  });

  /* ----- category filter ----- */
  const on = { usual: true, art: true, voice: true, birthday: true };
  const legend = $('#legend');
  const syncLegend = () => legend.querySelectorAll('button[data-filter]').forEach(b => b.setAttribute('aria-pressed', on[b.dataset.filter]));
  function applyFilter() {
    document.querySelectorAll('.slip').forEach(s => s.hidden = !on[s.dataset.cat]);
    document.querySelectorAll('.sbs-card').forEach(c => c.hidden = !c.querySelector('.slip:not([hidden])'));
    groups.forEach(g => {
      const n = g.panel.querySelectorAll('.sbs-card:not([hidden])').length;
      g.count.textContent = n + (n === 1 ? ' volume' : ' volumes');
      g.empty.hidden = n > 0;
    });
  }
  legend.addEventListener('click', e => {
    const b = e.target.closest('button[data-filter]'); if (!b) return;
    on[b.dataset.filter] = !on[b.dataset.filter]; syncLegend(); applyFilter();
  });

  /* ----- find a chapter ----- */
  const input = $('#finder'), msg = $('#finderMsg'); let timer;
  function find() {
    document.querySelectorAll('.found').forEach(e => e.classList.remove('found'));
    const n = parseInt(input.value, 10);
    if (!n) { msg.textContent = ''; return; }
    const hit = index.find(x => x.n === n);
    if (hit) {
      on[hit.cat] = true; syncLegend(); applyFilter();
      show(groups.findIndex(g => g.vols.includes(hit.v)));
      const card = $('#vol-' + hit.v); card.classList.add('found');
      card.scrollIntoView({ behavior: smooth, block: 'center' });
      msg.textContent = 'Chapter ' + n + ' has an SBS in Volume ' + hit.v + ' ✓';
      return;
    }
    const prev = [...index].reverse().find(x => x.n < n), next = index.find(x => x.n > n);
    if (!prev) msg.textContent = 'SBS pages start at chapter ' + next.n + ' (Volume ' + next.v + ').';
    else if (!next) msg.textContent = 'Chapter ' + n + ' is newer than the list. Latest SBS so far: chapter ' + prev.n + ' (Volume ' + prev.v + ').';
    else msg.textContent = 'No SBS in chapter ' + n + '. Nearest: chapter ' + prev.n + ' (Vol. ' + prev.v + ') and chapter ' + next.n + ' (Vol. ' + next.v + ').';
  }
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(find, 400); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(timer); find(); } });

  show(0); applyFilter();
})();
