/* Floating "go to top" / "go to bottom" buttons.
   To use on any page, add ONE line before </body>:   <script src="scroll-buttons.js"></script>
   The script adds its own styles and buttons, so no CSS or HTML changes are needed. */
(function () {
  if (document.getElementById('sbWrap')) return;
  const css = [
    '.sb-wrap{position:fixed;right:16px;top:50%;transform:translateY(-50%);z-index:400;display:flex;flex-direction:column;gap:12px}',
    '.sb-btn{width:48px;height:48px;display:grid;place-items:center;padding:0;cursor:pointer;color:#141414;background:#f1c232;',
    'border:4px solid #141414;border-radius:50%;box-shadow:4px 4px 0 #141414;transition:transform .2s,box-shadow .2s,background .2s,color .2s}',
    '.sb-btn svg{width:24px;height:24px;display:block}',
    '.sb-btn:hover,.sb-btn:focus-visible{transform:translateY(-3px);background:#e02600;color:#fff;outline:none;',
    'box-shadow:4px 7px 0 #141414,0 0 22px 5px rgba(241,194,50,.75)}',
    '.sb-btn:active{transform:translateY(1px);box-shadow:2px 2px 0 #141414}',
    /* smaller screens: hidden until the page is scrolling (change 1100px if you want a different cut-off) */
    '@media(max-width:1100px){',
    '.sb-wrap{opacity:0;pointer-events:none;transition:opacity .25s ease}',
    '.sb-wrap.sb-show,.sb-wrap:hover,.sb-wrap:focus-within{opacity:1;pointer-events:auto}}',
    '@media(max-width:700px){.sb-wrap{right:10px;gap:10px}.sb-btn{width:42px;height:42px;border-width:3px;opacity:.92}}',
    '@media(prefers-reduced-motion:reduce){.sb-btn,.sb-wrap{transition:none}}',
    '@media print{.sb-wrap{display:none}}'
  ].join('');
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  const arrow = d => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const wrap = document.createElement('div');
  wrap.className = 'sb-wrap'; wrap.id = 'sbWrap';
  wrap.innerHTML =
    '<button type="button" class="sb-btn" data-go="top" aria-label="Scroll to the top of the page" title="Top">' + arrow('M12 19V5M5 12l7-7 7 7') + '</button>' +
    '<button type="button" class="sb-btn" data-go="bottom" aria-label="Scroll to the bottom of the page" title="Bottom">' + arrow('M12 5v14M5 12l7 7 7-7') + '</button>';
  document.body.appendChild(wrap);

  /* show while scrolling, hide 1.5s after the scrolling stops (only has a visible effect on small screens) */
  let hideTimer;
  window.addEventListener('scroll', () => {
    wrap.classList.add('sb-show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => wrap.classList.remove('sb-show'), 1500);
  }, { passive: true });

  wrap.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = b.dataset.go === 'top' ? 0 : Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  });
})();

document.addEventListener("DOMContentLoaded", () => {
  // Only inject the Red Line SVG on elements explicitly marked with .redline-divider--redline
  const redlineDividers = document.querySelectorAll(".redline-divider--redline");
  if (!redlineDividers.length) return;

  redlineDividers.forEach((el, index) => {
    const gradId = `rlCliff-${index}`;
    const shapeId = `rlShape-${index}`;
    const clipId = `rlClip-${index}`;

    el.innerHTML = `
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="#cf4529"/>
            <stop offset="55%"  stop-color="#9c2a18"/>
            <stop offset="100%" stop-color="#4f110a"/>
          </linearGradient>

          <path id="${shapeId}" d="
            M0,200 L0,64 L60,64 L80,48 L170,48 L190,60 L300,60 L320,40 L420,40
            L440,52 L560,52 L578,70 L700,70 L720,50 L840,50 L860,34 L960,34
            L980,56 L1100,56 L1118,42 L1230,42 L1250,62 L1360,62 L1380,50 L1440,50
            L1440,176 L1380,190 L1300,172 L1210,192 L1120,174 L1030,190 L940,172
            L850,192 L760,174 L670,190 L580,172 L490,192 L400,174 L310,190
            L220,172 L130,192 L60,176 L0,186 Z"/>

          <clipPath id="${clipId}"><use href="#${shapeId}"/></clipPath>
        </defs>

        <use href="#${shapeId}" fill="#ea5a3c"/>

        <g clip-path="url(#${clipId})">
          <use href="#${shapeId}" transform="translate(0,44)" fill="url(#${gradId})"
               stroke="#2a0d08" stroke-width="3" vector-effect="non-scaling-stroke"/>

          <g stroke="#3a0f08" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"
             vector-effect="non-scaling-stroke" fill="none">
            <path d="M110,106 L104,152"/>  <path d="M235,110 L246,156"/>
            <path d="M360,98 L352,146"/>   <path d="M470,104 L482,154"/>
            <path d="M630,120 L622,158"/>  <path d="M770,106 L780,152"/>
            <path d="M900,92 L892,142"/>   <path d="M1040,108 L1050,154"/>
            <path d="M1170,98 L1162,148"/> <path d="M1310,112 L1320,156"/>
          </g>
          <g stroke="#ff8a6a" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"
             vector-effect="non-scaling-stroke" fill="none">
            <path d="M125,110 L120,136"/>  <path d="M375,102 L370,128"/>
            <path d="M645,124 L640,144"/>  <path d="M915,96 L910,122"/>
            <path d="M1185,102 L1180,128"/>
          </g>

          <rect x="0" y="130" width="1440" height="70" fill="#2a0707" opacity=".28"/>
        </g>

        <use href="#${shapeId}" fill="none" stroke="#1b0b07" stroke-width="5"
             stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      </svg>
    `;
  });
});
