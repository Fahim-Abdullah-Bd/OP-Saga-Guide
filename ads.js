/* =====================================================================
   ads.js  -  the Advertisement box (Google AdSense), styled like the rest of the site.
   Add ONE line before </body> on every page that should show ads (after the other scripts):
        <script src="ads.js"></script>

   WHERE THE BOX GOES
     The box lives in its own section, with a Red Line Divider above it and below it.
     - Pages with a Key Point section (<section class="keypoint">): the section is placed right above it automatically.
       You paste nothing.
     - Any page (arc / saga pages too): paste this line in the HTML, between two sections, and the ad section appears exactly there:
           <div class="ad-slot"></div>
       The dividers are added for you where the neighbouring sections do not already have one.
       If a page has its own <div class="ad-slot">, the automatic one is NOT added.
     - A page that must never show ads:  <body data-ads="off">

   OPTIONAL SETTINGS, written INSIDE the pasted tag, like this:
           <div class="ad-slot" data-bg="pink" data-slot="1234567890"></div>
       data-bg    colour of the strip around the box: "cyan" (default), "pink" or "none"
       data-slot  a different AdSense ad unit ID for this one box (otherwise DEFAULT_SLOT below is used)
       You can leave both out:  <div class="ad-slot"></div>  is enough.

   BEFORE YOU GO LIVE: fill in CLIENT and DEFAULT_SLOT below (both come from your AdSense account).
   Until CLIENT is filled in, visitors see nothing at all; on your own computer (file://, localhost) you see a grey
   "Ad space" preview box so you can check the design.

   AdSense setup:
    Site verification: AdSense wants its verification snippet in the <head> of the page it checks. Paste it there on your homepage at least. ads.js notices it and won't load a second copy.
    ads.txt: add one at your site root. AdSense gives you the exact line.
    Privacy policy: you'll need a page for it.
    EU and UK visitors: they need Google's consent message. It's set up in AdSense under Privacy & messaging.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- SETTINGS: edit these ---------- */
  const CLIENT = '';              // your AdSense publisher ID, e.g. 'ca-pub-1234567890123456'
  const DEFAULT_SLOT = '';        // the ad unit ID (10 digits) of a "Display ad" you created in AdSense
  const TEST_MODE = false;        // true = Google test ads (use while you are building, so you never click real ads)
  const AUTO_ABOVE_KEYPOINT = true;
  const LABEL = 'Advertisement';

  if (document.body.dataset.ads === 'off') return;

  /* ---------- which boxes does this page get? ---------- */
  let slots = [...document.querySelectorAll('.ad-slot')];
  if (!slots.length && AUTO_ABOVE_KEYPOINT) {
    const kp = document.querySelector('section.keypoint');
    if (kp) {
      const s = document.createElement('div');
      s.className = 'ad-slot';
      kp.parentNode.insertBefore(s, kp);
      slots = [s];
    }
  }
  if (!slots.length) return;

  const live = !!CLIENT;
  const preview = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.|10\.)/.test(location.hostname);
  if (!live && !preview) { slots.forEach(s => s.remove()); return; }   // nothing to show visitors until AdSense is connected

  /* ---------- look (same cartoon style as the cards: thick outline, offset shadow, pill label) ---------- */
  const st = document.createElement('style');
  st.textContent = [
    '.ad-zone{padding:84px 4%}',                                      /* a red line divider covers 48px of the section above and below it */
    '.ad-zone.ad-cyan{background:var(--cyan,#dff6fa)}.ad-zone.ad-pink{background:var(--pink,#fce4ec)}.ad-zone.ad-none{background:none}',
    '.ad-zone[hidden]{display:none}',
    '.ad-box{max-width:970px;margin:0 auto;padding:16px 16px 14px;text-align:center;background:#fff7e0;border:4px solid var(--ink,#141414);border-radius:24px;box-shadow:6px 6px 0 var(--ink,#141414)}',
    '.ad-frame{min-height:120px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff;border:3px dashed rgba(20,20,20,.35);border-radius:14px}',
    '.ad-frame ins.adsbygoogle{display:block;width:100%;min-height:100px}',
    '.ad-ph{padding:22px;font-weight:700;color:#555}.ad-ph small{display:block;margin-top:4px;font-weight:500;font-size:.8rem}',
    '.ad-label{display:inline-block;margin:12px 0 0;padding:2px 14px;font-size:.72rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#f1c232;background:var(--ink,#141414);border-radius:999px}',
    '@media(max-width:700px){.ad-zone{padding:72px 5%}.ad-box{padding:12px 10px;border-width:3px;border-radius:20px;box-shadow:4px 4px 0 var(--ink,#141414)}.ad-frame{min-height:100px}}',
    '@media print{.ad-zone{display:none}}'
  ].join('');
  document.head.appendChild(st);

  /* ---------- the AdSense script (loaded once; skipped if you already pasted it in <head>) ---------- */
  function loadAdsense() {
    if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
    const s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(CLIENT);
    document.head.appendChild(s);
  }

  /* ---------- build every box ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let anyReal = false;
  slots.forEach(slot => {
    const bg = ['pink', 'cyan', 'none'].includes(slot.dataset.bg) ? slot.dataset.bg : 'cyan';
    const unit = slot.dataset.slot || DEFAULT_SLOT, real = live && !!unit;
    if (!real && !preview) { slot.remove(); return; }
    const zone = document.createElement('section');
    zone.className = 'ad-zone ad-' + bg;
    zone.setAttribute('aria-label', LABEL);
    zone.innerHTML = '<div class="ad-box"><div class="ad-frame">' +
      (real ? '<ins class="adsbygoogle" data-ad-client="' + esc(CLIENT) + '" data-ad-slot="' + esc(unit) + '" data-ad-format="auto" data-full-width-responsive="true"' + (TEST_MODE ? ' data-adtest="on"' : '') + '></ins>'
            : '<div class="ad-ph">Ad space<small>Preview only. Fill in CLIENT and DEFAULT_SLOT in ads.js to show real ads.</small></div>') +
      '</div><p class="ad-label">' + LABEL + '</p></div>';
    slot.replaceWith(zone);
    const added = [];                                              // red line dividers added around the section (only where there is none yet)
    const isDivider = el => !!el && el.classList.contains('redline-divider');
    const divider = () => { const d = document.createElement('div'); d.className = 'redline-divider'; d.setAttribute('aria-hidden', 'true'); added.push(d); return d; };
    if (!isDivider(zone.previousElementSibling)) zone.before(divider());
    if (!isDivider(zone.nextElementSibling)) zone.after(divider());
    if (real) {
      anyReal = true;
      const ins = zone.querySelector('ins');
      new MutationObserver(() => { if (ins.getAttribute('data-ad-status') === 'unfilled') { zone.hidden = true; added.forEach(d => d.remove()); } })   // no ad to show: hide the empty section
        .observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
    }
  });
  if (anyReal) {
    loadAdsense();
    document.querySelectorAll('ins.adsbygoogle').forEach(() => { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ad blocker etc. */ } });
  }
})();