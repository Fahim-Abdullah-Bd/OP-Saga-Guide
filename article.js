/* =====================================================================
   article.js  -  makes the pictures in your writing (<figure class="pic">, see article.css) behave:
     - clicking a picture (or its ⤢ button) opens it full size in the same floating viewer as the other pages
     - a picture that cannot be found shows a "?" in its frame instead of a broken-image icon
     - pictures load only when you scroll near them
   Add ONE line before </body>:   <script src="article.js"></script>
   ===================================================================== */
(function () {
  'use strict';
  const figs = [...document.querySelectorAll('.pic')];
  if (!figs.length) return;

  /* ---------- viewer ---------- */
  const lb = document.createElement('div');
  lb.className = 'ar-lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Full size viewer');
  lb.innerHTML = '<div class="ar-lb-box"><button class="ar-lb-close" type="button" aria-label="Close viewer">✕</button><div class="ar-lb-media"></div><p class="ar-lb-cap"></p></div>';
  document.body.appendChild(lb);
  let opener = null;
  function openViewer(fig, from) {
    const m = fig.querySelector(':scope > img'); if (!m) return;
    const el = document.createElement('img'); el.alt = m.alt; el.src = m.currentSrc || m.src;
    const cap = fig.querySelector('figcaption');
    lb.querySelector('.ar-lb-media').replaceChildren(el);
    lb.querySelector('.ar-lb-cap').textContent = cap ? cap.textContent : m.alt;
    opener = from; lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.ar-lb-close').focus();
  }
  function closeViewer() {
    if (lb.hidden) return;
    lb.hidden = true; lb.querySelector('.ar-lb-media').replaceChildren();
    document.body.style.overflow = '';
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
  }
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.ar-lb-close')) closeViewer(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'Tab') {                                    // keep keyboard focus inside the window
      const f = [...lb.querySelectorAll('button')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ---------- each picture ---------- */
  figs.forEach(fig => {
    const img = fig.querySelector(':scope > img'); if (!img) return;
    if (!img.hasAttribute('loading')) img.loading = 'lazy';
    const zoomOn = fig.dataset.zoom !== 'off';
    let btn = null;
    if (zoomOn) {
      btn = document.createElement('button');
      btn.className = 'pic-zoom'; btn.type = 'button'; btn.textContent = '⤢';
      btn.setAttribute('aria-label', 'View ' + (img.alt || 'the picture') + ' full size');
      btn.addEventListener('click', () => openViewer(fig, btn));
      img.after(btn);
      img.addEventListener('click', () => openViewer(fig, btn));
    }
    const broken = () => {                                         // picture not found: a "?" in the same frame
      const m = document.createElement('div');
      m.className = 'pic-missing'; m.setAttribute('role', 'img'); m.setAttribute('aria-label', 'Picture not found'); m.textContent = '?';
      img.replaceWith(m); if (btn) btn.remove();
    };
    img.addEventListener('error', broken);
    if (img.complete && img.getAttribute('src') && img.naturalWidth === 0 && img.currentSrc) broken();   // it failed before this script ran
  });
})();
