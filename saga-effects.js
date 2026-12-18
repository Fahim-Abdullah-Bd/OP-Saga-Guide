/* =====================================================================
   SAGA CARD HOVER EFFECTS: builds the particle layer for each card
   that has data-effect="wind" | "sand" | "vines".
   To add a new effect later: add one builder below + its CSS block.
   ===================================================================== */
(() => {
  /* repeatable "random" so every page load looks the same */
  const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const r = (i, a, b, salt = 0) => (a + (b - a) * rnd(i + salt * 101)).toFixed(2);
  const pick = (i, arr, salt = 0) => arr[Math.floor(rnd(i + salt * 101) * arr.length)];

  /* ---------- East Blue: wind streaks + blown leaves ---------- */
  function wind() {
    let h = '';
    for (let i = 0; i < 16; i++) {
      h += `<i class="streak" style="--y:${r(i,6,92,1)}%;--w:${r(i,60,150,2)}px;--dur:${r(i,1.1,2.1,3)}s;--d:-${r(i,0,2.1,4)}s"></i>`;
    }
    for (let i = 0; i < 7; i++) {
      const dur = r(i, 2.2, 3.4, 5);
      h += `<i class="leaf" style="--y:${r(i,15,85,6)}%;--c:${pick(i,['#6fbf3f','#9ad04a','#4f9a32'],7)};--sway:${r(i,15,45,8)}px;--dur:${dur}s;--d:-${r(i,0,dur,9)}s"></i>`;
    }
    return h;
  }

  /* ---------- Arabasta: falling sand grains + wind streaks ---------- */
  function sand() {
    let h = '';
    for (let i = 0; i < 40; i++) {
      h += `<i class="grain" style="--x:${r(i,-45,100,1)}%;--s:${r(i,2,4.5,2)}px;--c:${pick(i,['#e6c27a','#d9a95a','#f3dba5','#c99a4d'],3)};--dur:${r(i,1.3,2.5,4)}s;--d:-${r(i,0,2.5,5)}s"></i>`;
    }
    for (let i = 0; i < 6; i++) {
      h += `<i class="streak" style="--y:${r(i,45,95,6)}%;--w:${r(i,80,170,7)}px;--dur:${r(i,1.3,2.3,8)}s;--d:-${r(i,0,2.3,9)}s"></i>`;
    }
    return h;
  }

  /* ---------- Sky Island: vines growing in from the corners ---------- */
  function vines() {
    /* each vine: path + points (x, y, angle) where leaves sprout; viewBox is 400x300 like the card */
    const V = [
      { d: 'M0 300C40 250 10 200 50 160S90 120 60 40'.replace('S90 120 60 40', 'S90 90 60 40'),
        p: [[19,263,-100],[25,226,-30],[50,160,-110],[81,104,-20],[60,40,-120]] },
      { d: 'M400 300C360 260 390 210 350 170S310 100 340 60',
        p: [[381,268,-80],[375,235,-150],[350,170,-70],[349,115,-160],[340,60,-60]] },
      { d: 'M400 0C370 40 330 30 310 70S330 130 300 160',
        p: [[351,35,150],[310,70,100],[309,119,170],[300,160,100]] },
      { d: 'M0 0C30 30 70 20 90 50S70 100 100 120',
        p: [[49,25,30],[90,50,80],[91,89,10],[100,120,80]] }
    ];
    const leafPath = 'M0 0C6 -9 17 -9 24 0C17 9 6 9 0 0Z';
    let paths = '', leaves = '';
    V.forEach((v, vi) => {
      const vd = (vi * 0.12).toFixed(2);
      paths += `<path class="vine back" pathLength="1" d="${v.d}" style="--d:${vd}s"/>`;
      paths += `<path class="vine" pathLength="1" d="${v.d}" style="--d:${vd}s"/>`;
      v.p.forEach(([x, y, a], i) => {
        const delay = (vi * 0.12 + 0.25 + (i + 1) / v.p.length * 0.95).toFixed(2);
        const fill = (i + vi) % 2 ? '#57b24a' : '#3f9a3a';
        leaves += `<g transform="translate(${x} ${y}) rotate(${a})"><path class="leaf" d="${leafPath}" fill="${fill}" style="--d:${delay}s"/></g>`;
        /* the tip of every vine blooms */
        if (i === v.p.length - 1) {
          leaves += `<circle class="bloom" cx="${x}" cy="${y}" r="6" style="--d:${(+delay + 0.2).toFixed(2)}s"/>`;
        }
      });
    });
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${paths}${leaves}</svg>`;
  }

  /* ---------- Water 7: rising water, waves, splashes, ripples ---------- */
  function water() {
    const wave = cls => `<svg class="wv ${cls}" viewBox="0 0 800 40" preserveAspectRatio="none"><path d="M0 20Q50 0 100 20T200 20T300 20T400 20T500 20T600 20T700 20T800 20V40H0Z"/></svg>`;
    let h = `<i class="water">${wave('w1')}${wave('w2')}</i>`;
    for (let i = 0; i < 12; i++) {
      h += `<i class="drop" style="--x:${r(i,8,92,1)}%;--dx:${r(i,-40,40,2)}px;--h:-${r(i,60,130,3)}px;--dur:${r(i,1.1,1.9,4)}s;--d:-${r(i,0,1.9,5)}s"></i>`;
    }
    for (let i = 0; i < 3; i++) {
      h += `<i class="ring" style="--x:${r(i,20,80,6)}%;--y:${r(i,62,88,7)}%;--d:-${r(i,0,2,8)}s"></i>`;
    }
    return h;
  }

  /* ---------- Thriller Bark: webs, bats, eyes and a grin ---------- */
  function creep() {
    const R = [[150,0],[135,55],[95,105],[50,140],[0,150]];
    const web = tf => {
      let p = '';
      R.forEach(([x, y]) => { p += `<path class="web" pathLength="1" d="M0 0L${x} ${y}"/>`; });
      [.3, .55, .8, 1].forEach(f => {
        let d = `M${R[0][0]*f} ${R[0][1]*f}`;
        for (let k = 1; k < R.length; k++) {
          const [x0, y0] = R[k-1], [x1, y1] = R[k];
          d += `Q${((x0+x1)/2*f*.82).toFixed(1)} ${((y0+y1)/2*f*.82).toFixed(1)} ${(x1*f).toFixed(1)} ${(y1*f).toFixed(1)}`;
        }
        p += `<path class="web" pathLength="1" d="${d}"/>`;
      });
      return `<g transform="${tf}">${p}</g>`;
    };
    const eye = (cx, rot) => `<g class="eye"><ellipse cx="${cx}" cy="116" rx="19" ry="10" fill="#d6ff3f" transform="rotate(${rot} ${cx} 116)"/><ellipse cx="${cx}" cy="116" rx="3.5" ry="9" fill="#120016" transform="rotate(${rot} ${cx} 116)"/></g>`;
    let h = `<svg class="scene-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${web('')}${web('translate(400 300) rotate(180)')}
      ${eye(166, 16)}${eye(234, -16)}
      <g class="mouth"><path d="M132 158Q200 252 268 158Q200 196 132 158Z" fill="#14000a" stroke="#e9e9e9" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M137 160Q200 192 263 160" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="5 5"/></g></svg>`;
    for (let i = 0; i < 4; i++) {
      const dur = r(i, 3.2, 4.6, 3);
      h += `<svg class="bat" viewBox="0 0 40 20" style="--y:${r(i,8,70,1)}%;--w:${r(i,26,42,2)}px;--dur:${dur}s;--d:-${r(i,0,dur,4)}s"><path d="M20 10C16 2 8 0 0 4C6 6 6 12 10 14C13 11 16 12 20 18C24 12 27 11 30 14C34 12 34 6 40 4C32 0 24 2 20 10Z"/></svg>`;
    }
    return h;
  }

  /* ---------- Marineford: jagged cracks radiating from the impact ---------- */
  function glass() {
    const cx = 205, cy = 140, N = 11, rays = [];
    let paths = '', wedge = '';
    const pair = (d, dl) => `<path class="cr back" pathLength="1" d="${d}" style="--d:${dl}s"/><path class="cr" pathLength="1" d="${d}" style="--d:${dl}s"/>`;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + (rnd(i + 1) - .5) * .35;
      const len = 260 + rnd(i + 9) * 80, nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2);
      const pts = [[cx, cy]];
      for (let s = 1; s <= 6; s++) {
        const t = s / 6, j = (rnd(i * 13 + s) - .5) * 28;
        pts.push([cx + Math.cos(a) * len * t + nx * j, cy + Math.sin(a) * len * t + ny * j]);
      }
      rays.push(pts);
      const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
      paths += pair(d, (0.5 + i * 0.015).toFixed(3));
    }
    [48, 100, 160].forEach((R, k) => {          /* jagged rings, each with a gap */
      let d = '';
      for (let s = 0; s <= 16; s++) {
        const a = s / 18 * Math.PI * 2 + k;
        const rr = R + (rnd(s * 5 + k * 31) - .5) * 14;
        d += (s ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1);
      }
      paths += pair(d, (0.65 + k * 0.1).toFixed(2));
    });
    for (let i = 0; i < N; i += 2) {            /* glinting shards between cracks */
      const A = rays[i][3], B = rays[(i + 1) % N][3];
      wedge += `<polygon class="shard" points="${cx},${cy} ${A[0].toFixed(1)},${A[1].toFixed(1)} ${B[0].toFixed(1)},${B[1].toFixed(1)}" style="--d:${(0.9 + i * 0.12).toFixed(2)}s"/>`;
    }
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${wedge}${paths}</svg><i class="impact"></i>`;
  }

  /* ---------- Fish-Man Island: bubbles + fish ---------- */
  function deep() {
    let h = '';
    for (let i = 0; i < 20; i++) {
      h += `<i class="bubble" style="--x:${r(i,3,97,1)}%;--s:${r(i,4,13,2)}px;--sway:${r(i,-18,18,3)}px;--dur:${r(i,2.2,4.2,4)}s;--d:-${r(i,0,4.2,5)}s"></i>`;
    }
    for (let i = 0; i < 4; i++) {
      const dur = r(i, 4.5, 7, 6);
      h += `<svg class="fish" viewBox="0 0 40 20" style="--y:${r(i,15,78,7)}%;--w:${r(i,26,48,8)}px;--c:${pick(i,['#ffb347','#ff7a59','#ffe066','#7fe0ff'],9)};--dur:${dur}s;--d:-${r(i,0,dur,10)}s"><path d="M24 2C34 2 40 8 40 10C40 12 34 18 24 18C14 18 10 12 10 10C10 8 14 2 24 2Z"/><path class="tail" d="M12 10L0 2L4 10L0 18Z"/><circle cx="33" cy="8" r="1.5" fill="#fff"/></svg>`;
    }
    return h;
  }

  /* ---------- Dressrosa: theatre curtains + marionette ---------- */
  function puppet() {
    const wood = '#8a4b1f', ink = '#2a1608';
    const arm = (side, sx, hx) => `<g class="arm ${side}"><line x1="${sx}" y1="144" x2="${hx}" y2="172" stroke="${wood}" stroke-width="5" stroke-linecap="round"/><circle cx="${hx}" cy="172" r="4.5" fill="#f6e3c3" stroke="${ink}" stroke-width="2"/></g>`;
    const leg = (side, hx, fx) => `<g class="leg ${side}"><line x1="${hx}" y1="178" x2="${fx}" y2="212" stroke="${wood}" stroke-width="5" stroke-linecap="round"/><circle cx="${(hx + fx) / 2}" cy="196" r="3" fill="#ffd23f" stroke="${ink}" stroke-width="1.5"/><ellipse cx="${fx + (side === 'l' ? -4 : 4)}" cy="215" rx="8" ry="4" fill="${ink}"/></g>`;
    const strings = [[200,104],[158,172],[242,172],[190,198],[210,198]]
      .map(([x, y]) => `<line class="str" x1="${x}" y1="-700" x2="${x}" y2="${y}"/>`).join('');
    return `<i class="spot"></i>
      <svg class="scene-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="rig"><g class="sway">
        ${strings}
        ${arm('l', 188, 160)}${arm('r', 212, 240)}${leg('l', 194, 186)}${leg('r', 206, 214)}
        <rect x="186" y="138" width="28" height="40" rx="6" fill="#f2b705" stroke="${ink}" stroke-width="2.5"/>
        <path d="M200 144L208 158L200 172L192 158Z" fill="#d6246e"/>
        <circle cx="200" cy="122" r="14" fill="#f6e3c3" stroke="${ink}" stroke-width="2.5"/>
        <path d="M186 112L176 90L194 104L200 86L206 104L224 90L214 112Z" fill="#d6246e" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="176" cy="90" r="3" fill="#ffd23f"/><circle cx="200" cy="86" r="3" fill="#ffd23f"/><circle cx="224" cy="90" r="3" fill="#ffd23f"/>
        <circle cx="194" cy="122" r="1.8" fill="${ink}"/><circle cx="206" cy="122" r="1.8" fill="${ink}"/>
        <path d="M194 129Q200 134 206 129" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>
      </g></g></svg>
      <i class="curtain l"></i><i class="curtain r"></i><i class="valance"></i>`;
  }

  /* ---------- Whole Cake Island: chocolate, sprinkles, sparkles ---------- */
  function sweet() {
    const xs = [14, 58, 104, 148, 196, 238, 282, 328, 368];
    const ls = [62, 96, 46, 122, 72, 106, 56, 88, 66];
    let drips = `<g class="drip" style="--d:0s"><rect x="-6" y="-12" width="412" height="30" rx="6" fill="#4b2412" stroke="#2a1308" stroke-width="2"/></g>`;
    xs.forEach((x, i) => {
      const w = 22 + (i % 3) * 3, d = (0.08 + i * 0.07).toFixed(2);
      drips += `<g class="drip" style="--d:${d}s"><rect x="${x}" y="-4" width="${w}" height="${ls[i]}" rx="${w / 2}" fill="#4b2412" stroke="#2a1308" stroke-width="2"/><rect x="${x + 5}" y="8" width="4" height="${ls[i] - 24}" rx="2" fill="rgba(255,255,255,.2)"/></g>`;
    });
    let h = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${drips}</svg>`;
    const cols = ['#ff7eb6', '#7affc9', '#ffe066', '#7fc8ff', '#ffffff', '#c59bff'];
    for (let i = 0; i < 22; i++) {
      h += `<i class="sprinkle" style="--x:${r(i,2,96,1)}%;--c:${pick(i,cols,2)};--rot:${r(i,0,180,3)}deg;--dx:${r(i,-30,30,4)}px;--dur:${r(i,1.6,2.8,5)}s;--d:-${r(i,0,2.8,6)}s"></i>`;
    }
    for (let i = 0; i < 8; i++) {
      h += `<i class="twinkle" style="--x:${r(i,8,90,7)}%;--y:${r(i,10,85,8)}%;--s:${r(i,9,18,9)}px;--d:-${r(i,0,1.6,10)}s"></i>`;
    }
    return h;
  }

  /* ---------- Wano: sakura petals ---------- */
  function sakura() {
    let h = '';
    for (let i = 0; i < 28; i++) {
      const dur = r(i, 3.2, 5.4, 5);
      h += `<i class="petal" style="--x:${r(i,-10,100,1)}%;--s:${r(i,8,15,2)}px;--sw:${r(i,30,80,3)}px;--c:${pick(i,['#ffb7c9','#ffd1dc','#ff9fb8','#fff0f4'],4)};--dur:${dur}s;--d:-${r(i,0,dur,6)}s"></i>`;
    }
    return h;
  }

  /* ---------- Egghead: hologram screens + binary rain ---------- */
  function tech() {
    const bits = (n, seed) => { let s = ''; for (let k = 0; k < n; k++) s += rnd(seed + k) > .5 ? '1' : '0'; return s; };
    let h = '';
    for (let i = 0; i < 12; i++) {
      const digits = Array.from({ length: 22 }, (_, k) => rnd(i * 31 + k) > .5 ? '1' : '0').join('<br>');
      const dur = r(i, 2.4, 4.2, 1);
      h += `<i class="col" style="--x:${(4 + i * 8.1).toFixed(1)}%;--dur:${dur}s;--d:-${r(i,0,dur,2)}s">${digits}</i>`;
    }
    [[20,10,36,24],[62,8,32,22],[64,38,30,24],[8,30,30,18]].forEach(([x, y, w, hh], i) => {
      let rows = '';
      for (let k = 0; k < 5; k++) rows += bits(16, i * 50 + k * 7) + '<br>';
      h += `<i class="screen" style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${hh}%;--d:${(0.25 + i * 0.2).toFixed(2)}s"><u></u>${rows}</i>`;
    });
    return h;
  }

  /* ---------- Elbaph: giant tree branches + Imu's dark flame minions ---------- */
  function branches() {
    /* each branch = list of cubic bezier segments; w = thickness; d = start delay */
    const B = [
      { w: 17, d: 0,   s: [[[-10,95],[50,95],[80,60],[140,62]], [[140,62],[200,64],[210,30],[250,-10]]] },
      { w: 9,  d: .5,  s: [[[95,72],[110,45],[100,22],[125,-8]]] },
      { w: 19, d: .1,  s: [[[410,135],[360,140],[330,100],[280,104]], [[280,104],[230,108],[220,80],[185,55]]] },
      { w: 9,  d: .6,  s: [[[330,108],[345,150],[320,175],[335,210]]] },
      { w: 15, d: .2,  s: [[[410,292],[365,272],[340,232],[300,226]], [[300,226],[260,220],[250,255],[215,310]]] },
      { w: 12, d: .3,  s: [[[-10,225],[35,215],[55,185],[45,145]]] }
    ];
    const pt = (p, t) => { const u = 1 - t; return [0, 1].map(k => u*u*u*p[0][k] + 3*u*u*t*p[1][k] + 3*u*t*t*p[2][k] + t*t*t*p[3][k]); };
    const ang = (p, t) => { const u = 1 - t;
      const dx = 3*u*u*(p[1][0]-p[0][0]) + 6*u*t*(p[2][0]-p[1][0]) + 3*t*t*(p[3][0]-p[2][0]);
      const dy = 3*u*u*(p[1][1]-p[0][1]) + 6*u*t*(p[2][1]-p[1][1]) + 3*t*t*(p[3][1]-p[2][1]);
      return Math.atan2(dy, dx) * 180 / Math.PI; };
    const leafPath = 'M0 0C6 -9 17 -9 24 0C17 9 6 9 0 0Z';
    const greens = ['#5fae4a', '#86c84f', '#e0b84a', '#3f9a3a'];
    let paths = '', leaves = '', n = 0;
    B.forEach((b, bi) => {
      let d = `M${b.s[0][0][0]} ${b.s[0][0][1]}`;
      b.s.forEach(p => { d += `C${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]} ${p[3][0]} ${p[3][1]}`; });
      const st = `--d:${b.d}s;stroke-width:`;
      paths += `<path class="br out" pathLength="1" d="${d}" style="${st}${b.w + 5}"/>`;
      paths += `<path class="br main" pathLength="1" d="${d}" style="${st}${b.w}"/>`;
      paths += `<path class="br hi" pathLength="1" d="${d}" transform="translate(-2 -3)" style="${st}${(b.w * .28).toFixed(1)}"/>`;
      b.s.forEach((p, si) => {
        [.4, .75, 1].forEach((t, k) => {
          const [x, y] = pt(p, t), a = ang(p, t) + (n % 2 ? 55 : -55);
          const frac = (si + t) / b.s.length;
          const delay = (b.d + 0.2 + frac * 1.0).toFixed(2);
          leaves += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><path class="leaf" d="${leafPath}" fill="${greens[(n + bi) % greens.length]}" style="--d:${delay}s"/></g>`;
          n++;
        });
      });
    });
    let h = `<svg class="scene-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${paths}${leaves}</svg>`;
    for (let i = 0; i < 3; i++) {
      const dur = r(i, 3.8, 5.4, 3);
      h += `<svg class="minion" viewBox="0 0 60 80" style="--y:${r(i,10,58,1)}%;--w:${r(i,34,54,2)}px;--dur:${dur}s;--d:-${r(i,0,dur,4)}s"><g class="body">
        <path d="M14 14L10 2L24 10ZM46 14L50 2L36 10Z" fill="#0d0b12"/>
        <path d="M30 6C14 6 6 20 8 36C10 50 16 56 14 66C13 74 20 76 22 68C23 74 31 78 32 70C34 76 42 74 40 66C38 56 52 50 52 36C54 20 46 6 30 6Z" fill="#14111b" stroke="rgba(255,255,255,.2)" stroke-width="1"/>
        <ellipse cx="22" cy="20" rx="6" ry="9" fill="rgba(255,255,255,.09)" transform="rotate(20 22 20)"/>
        <path d="M15 22L27 27L17 31ZM45 22L33 27L43 31Z" fill="#fff"/>
        <path d="M16 40L21 36L25 42L30 36L35 42L39 36L44 40L42 52L37 48L33 54L28 48L24 54L19 48Z" fill="#fff"/>
      </g></svg>`;
    }
    return h;
  }

  const builders = { wind, sand, vines, water, creep, glass, deep, puppet, sweet, sakura, tech, branches };

  /* ---------- mount the effect layer into every card ---------- */
  document.querySelectorAll('.saga-card[data-effect]').forEach(card => {
    const type = card.dataset.effect;
    if (!builders[type]) return;
    const fx = document.createElement('span');
    fx.className = 'fx fx-' + type;
    fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML = builders[type]();
    card.prepend(fx);                 /* first child, so the number + name stay on top */
  });

  /* ---------- touch screens have no hover: play while the card is mostly on screen ---------- */
  if (matchMedia('(hover:none)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => e.target.classList.toggle('is-live', e.isIntersecting));
    }, { threshold: 0.75 });
    document.querySelectorAll('.saga-card[data-effect]').forEach(c => io.observe(c));
  }
})();

/* =====================================================================
   SAGA SIZE CHARTS (two 3D pie charts at the bottom of the Saga Hub)
   - All the arcs are fixed numbers in ARCS below, EXCEPT Elbaph (live: true).
   - Elbaph's numbers are read from the <span data-bind="chaptersSoFar"> and
     <span data-bind="episodesSoFar"> in the chart captions, which elbaph-live.js
     fills in from elbaph-data.js (chapters) and AniList (episodes).
     When those numbers change, the charts redraw by themselves.
   ===================================================================== */
(function () {
  const cards = document.querySelectorAll('[data-pie]');
  if (!cards.length) return;

  /* c = chapters, e = Toei episodes. Same order as the sagas on the page. */
  const ARCS = [
    { n: 'East Blue',        c: 100, e: 61,  col: '#4285f4' },
    { n: 'Arabasta',         c: 117, e: 74,  col: '#ea4335' },
    { n: 'Sky Island',       c: 85,  e: 71,  col: '#fbbc04' },
    { n: 'Water 7',          c: 139, e: 119, col: '#34a853' },
    { n: 'Thriller Bark',    c: 48,  e: 59,  col: '#ff6d01' },
    { n: 'Marineford War',   c: 108, e: 132, col: '#46bdc6' },
    { n: 'Fish-Man Island',  c: 56,  e: 58,  col: '#7baaf7' },
    { n: 'Dressrosa',        c: 148, e: 172, col: '#f07b72' },
    { n: 'Whole Cake Island',c: 107, e: 143, col: '#fcd04f' },
    { n: 'Wano Country',     c: 149, e: 196, col: '#71c287' },
    { n: 'Egghead',          c: 68,  e: 70,  col: '#ff994d' },
    { n: 'Elbaph',           c: 71,  e: 25,  col: '#7fd1de', live: true }   /* c / e here = fallback only */
  ];
  const KEY = { chapter: { f: 'c', bind: 'chaptersSoFar' }, episode: { f: 'e', bind: 'episodesSoFar' } };

  /* geometry (SVG units): a tilted ellipse + a wall of height h underneath */
  const W = 740, H = 390, cx = 370, cy = 190, rx = 185, ry = 112, h = 32;
  const FULL = '0 0 ' + W + ' ' + H, COMPACT = '165 62 410 290';
  const f1 = n => n.toFixed(1);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const darken = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');

  /*PIE-START*/
  function pie(items) {
    const total = items.reduce((s, x) => s + x.v, 0), TAU = Math.PI * 2;
    const P = (a, k = 1, dy = 0) => [cx + rx * k * Math.sin(a), cy - ry * k * Math.cos(a) + dy];
    let a = 0, slices = '', outs = [];
    items.forEach((it, i) => {
      const a0 = a, a1 = a + TAU * it.v / total, am = (a0 + a1) / 2, frac = it.v / total; a = a1;
      const [x0, y0] = P(a0), [x1, y1] = P(a1);
      const top = 'M' + cx + ' ' + cy + 'L' + f1(x0) + ' ' + f1(y0) + 'A' + rx + ' ' + ry + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + f1(x1) + ' ' + f1(y1) + 'Z';
      const s = Math.max(a0, Math.PI / 2), e = Math.min(a1, Math.PI * 1.5);          /* only the front half shows a wall */
      let wall = '';
      if (e > s) {
        const [sx, sy] = P(s), [ex, ey] = P(e);
        wall = 'M' + f1(sx) + ' ' + f1(sy) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + f1(ex) + ' ' + f1(ey) +
               'L' + f1(ex) + ' ' + f1(ey + h) + 'A' + rx + ' ' + ry + ' 0 0 0 ' + f1(sx) + ' ' + f1(sy + h) + 'Z';
      }
      const [vx, vy] = P(am, frac < .045 ? .8 : .62);
      slices += '<g class="slice" data-i="' + i + '" style="--i:' + i + ';--dx:' + (Math.sin(am) * 12).toFixed(1) + 'px;--dy:' + (-Math.cos(am) * 7).toFixed(1) + 'px">' +
        (wall ? '<path class="wall" fill="' + darken(it.col, .72) + '" d="' + wall + '"/>' : '') +
        '<path class="top" fill="' + it.col + '" d="' + top + '"/>' +
        '<text class="pie-val" x="' + f1(vx) + '" y="' + f1(vy + 5) + '" text-anchor="middle">' + it.v + '</text></g>';
      const front = am > Math.PI / 2 && am < Math.PI * 1.5;
      outs.push({ i, n: it.n, pct: (frac * 100).toFixed(1) + '%', right: Math.sin(am) >= 0,
                  rim: P(am, 1, front ? h / 2 : 0), y: P(am, 1.2)[1] });
    });
    /* spread the outside labels so they never overlap */
    [true, false].forEach(side => {
      const g = outs.filter(o => o.right === side).sort((p, q) => p.y - q.y), gap = 38;
      g.forEach((o, k) => { o.y = Math.max(o.y, k ? g[k - 1].y + gap : 26); });                 /* push down */
      for (let k = g.length - 1; k >= 0; k--) g[k].y = Math.min(g[k].y, k < g.length - 1 ? g[k + 1].y - gap : H - 26);   /* then pull back up */
    });
    const labels = outs.map(o => {
      const sg = o.right ? 1 : -1, anchor = o.right ? 'start' : 'end';
      return '<g class="pie-out" data-i="' + o.i + '" style="--i:' + o.i + '">' +
        '<polyline class="pie-lead" points="' + f1(o.rim[0]) + ',' + f1(o.rim[1]) + ' ' + f1(cx + sg * (rx + 16)) + ',' + f1(o.y) + ' ' + f1(cx + sg * (rx + 32)) + ',' + f1(o.y) + '"/>' +
        '<text class="pie-name" x="' + f1(cx + sg * (rx + 38)) + '" y="' + f1(o.y - 2) + '" text-anchor="' + anchor + '">' + esc(o.n) + '</text>' +
        '<text class="pie-pct" x="' + f1(cx + sg * (rx + 38)) + '" y="' + f1(o.y + 15) + '" text-anchor="' + anchor + '">' + o.pct + '</text></g>';
    }).join('');
    return { total, svg: slices + labels };
  }
  /*PIE-END*/

  function render(card) {
    const k = KEY[card.dataset.pie], box = card.querySelector('.pie-svg'), legend = card.querySelector('.pie-legend');
    const liveEl = document.querySelector('[data-bind="' + k.bind + '"]');
    const items = ARCS.map(a => {
      let v = a[k.f];
      if (a.live) { const n = parseInt(liveEl && liveEl.textContent, 10); if (n > 0) v = n; }
      return { n: a.n, col: a.col, live: !!a.live, v };
    });
    const out = pie(items);
    box.innerHTML = '<svg viewBox="' + FULL + '" role="img" aria-label="' + esc(card.dataset.label || 'Pie chart') + '">' + out.svg + '</svg>';
    legend.innerHTML = items.map((it, i) =>
      '<li data-i="' + i + '"' + (it.live ? ' class="live"' : '') + '><i style="background:' + it.col + '"></i><span>' + esc(it.n) + '</span><b>' + it.v +
      '</b><small>' + (it.v / out.total * 100).toFixed(1) + '%</small></li>').join('');
    card.querySelectorAll('[data-total]').forEach(el => el.textContent = out.total);
    setActive(card, card._active == null ? -1 : card._active);
    fit(card);
  }
  function setActive(card, i) {
    card._active = i;
    card.classList.toggle('has-active', i >= 0);
    card.querySelectorAll('[data-i]').forEach(el => el.classList.toggle('on', +el.dataset.i === i));
  }
  function fit(card) {                                  /* narrow card: drop the outside labels, show the legend list instead */
    const box = card.querySelector('.pie-svg'), svg = box.querySelector('svg');
    const compact = box.clientWidth > 0 && box.clientWidth < 460;
    card.classList.toggle('compact', compact);
    if (svg) svg.setAttribute('viewBox', compact ? COMPACT : FULL);
  }

  const canHover = !matchMedia('(hover: none)').matches;
  const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { threshold: .2 }) : null;

  cards.forEach(card => {
    render(card);
    reveal ? reveal.observe(card) : card.classList.add('in');
    if ('ResizeObserver' in window) new ResizeObserver(() => fit(card)).observe(card.querySelector('.pie-svg'));
    else addEventListener('resize', () => fit(card));
    if (canHover) {
      card.addEventListener('pointerover', e => { const t = e.target.closest('[data-i]'); if (t) setActive(card, +t.dataset.i); });
      card.addEventListener('pointerleave', () => setActive(card, -1));
    } else {
      card.addEventListener('click', e => {             /* touch: tap a slice / legend row to highlight it, tap again to clear */
        const t = e.target.closest('[data-i]'), i = t ? +t.dataset.i : -1;
        setActive(card, i === card._active ? -1 : i);
      });
    }
  });

  /* redraw when elbaph-live.js updates the Elbaph numbers (AniList answers a moment after page load) */
  const mo = new MutationObserver(() => cards.forEach(render));
  document.querySelectorAll('[data-bind="chaptersSoFar"],[data-bind="episodesSoFar"]')
    .forEach(el => mo.observe(el, { childList: true, characterData: true, subtree: true }));
})();