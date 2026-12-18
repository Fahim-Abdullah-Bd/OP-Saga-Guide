/* Soundtrack discs.
   - reads the YouTube link of each .media-card (no HTML changes needed)
   - uses the video's thumbnail as the disc picture (or your own: data-thumb="file.jpg" on the card,
     or style="--img:url('file.jpg')" on the .thumb)
   - clicking a disc plays the video in a floating mini player (with a fallback "YouTube" button)       */
(function () {
  /* ===== SETTING =====
     true  = clicking a disc opens the video on YouTube in a new tab (use this when videos are embedding-blocked)
     false = clicking a disc plays it in the floating mini player on the page */
  const OPEN_IN_NEW_TAB = true;

  /* ---------- link parsing (exposed for testing) ---------- */
  const IDRE = /^[\w-]{11}$/;
  function seconds(t) {
    const m = String(t).match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
    return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
  }
  function parse(href) {
    try {
      const u = new URL(href, location.href), host = u.hostname.replace(/^(www|m|music)\./, '');
      let id = '';
      if (host === 'youtu.be') id = u.pathname.slice(1);
      else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        if (u.pathname === '/watch') id = u.searchParams.get('v') || '';
        else { const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/); if (m) id = m[1]; }
      }
      return IDRE.test(id) ? { id, t: seconds(u.searchParams.get('t') || u.searchParams.get('start') || '') } : null;
    } catch (e) { return null; }
  }
  window.SOUNDTRACK_PARSE = parse;

  const cards = [].slice.call(document.querySelectorAll('.media-card'));
  if (!cards.length) return;

  /* ---------- discs + thumbnails ---------- */
  const upgrade = thumb => {                         // sharper picture if the video has a 720p thumbnail
    const im = new Image();
    im.onload = () => { if (im.naturalWidth > 200) thumb.style.setProperty('--img', 'url("' + im.src + '")'); };
    im.src = 'https://i.ytimg.com/vi/' + thumb.dataset.vid + '/maxresdefault.jpg';
  };
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); upgrade(en.target); } }), { rootMargin: '200px' })
    : null;

  cards.forEach(card => {
    const thumb = card.querySelector('.thumb'); if (!thumb) return;
    const v = parse(card.getAttribute('href') || ''); card._v = v;
    if (!thumb.querySelector('.disc-spin')) { const s = document.createElement('span'); s.className = 'disc-spin'; thumb.prepend(s); }
    if (card.dataset.thumb) thumb.style.setProperty('--img', 'url("' + card.dataset.thumb + '")');
    else if (!thumb.style.getPropertyValue('--img') && v) {
      thumb.dataset.vid = v.id;
      thumb.style.setProperty('--img', 'url("https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg")');
      io ? io.observe(thumb) : upgrade(thumb);
    }
    const h = card.querySelector('h4');
    if (v && h) card.setAttribute('aria-label', OPEN_IN_NEW_TAB
      ? 'Watch ' + h.textContent + ' on YouTube (opens in a new tab)' : 'Play preview: ' + h.textContent);
    if (v && OPEN_IN_NEW_TAB) { card.target = '_blank'; card.rel = 'noopener noreferrer'; }
  });

  /* ---------- mini player ---------- */
  let box, titleEl, ytEl, msgEl, frameEl, player = null, plain = null, active = null;

  function build() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'sp'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Soundtrack preview');
    box.innerHTML = '<div class="sp-bar"><span class="sp-title"></span>' +
      '<a class="sp-yt" target="_blank" rel="noopener noreferrer">YouTube ↗</a>' +
      '<button class="sp-close" type="button" aria-label="Close player">✕</button></div>' +
      '<div class="sp-frame"><div id="spPlayer"></div><div class="sp-msg" hidden></div></div>';
    document.body.appendChild(box);
    titleEl = box.querySelector('.sp-title'); ytEl = box.querySelector('.sp-yt');
    msgEl = box.querySelector('.sp-msg'); frameEl = box.querySelector('.sp-frame');
    box.querySelector('.sp-close').addEventListener('click', close);
  }
  const spin = on => { if (active) active.classList.toggle('is-playing', on); };

  function api() {
    return new Promise((res, rej) => {
      if (window.YT && YT.Player) return res();
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api'; s.onerror = rej; document.head.appendChild(s);
      setTimeout(rej, 8000);
    });
  }
  function showError(v) {
    spin(false);
    msgEl.hidden = false;
    msgEl.innerHTML = '<span>This video can’t be played here.</span><a href="https://www.youtube.com/watch?v=' + v.id + '" target="_blank" rel="noopener noreferrer">Watch it on YouTube ↗</a>';
  }
  function fallback(v) {                              // plain iframe if the YouTube API can't load
    if (!plain) {
      plain = document.createElement('iframe');
      plain.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; plain.allowFullscreen = true;
      frameEl.appendChild(plain);
    }
    plain.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0&playsinline=1' + (v.t ? '&start=' + v.t : '');
    spin(true);
  }

  async function play(card) {
    const v = card._v, h = card.querySelector('h4'), eps = card.querySelector('.eps');
    build();
    if (active && active !== card) active.classList.remove('is-playing');
    active = card;
    titleEl.textContent = (h ? h.textContent : 'Preview') + (eps ? ' · ' + eps.textContent : '');
    ytEl.href = 'https://www.youtube.com/watch?v=' + v.id + (v.t ? '&t=' + v.t : '');
    msgEl.hidden = true; box.hidden = false;
    try { await api(); } catch (e) { fallback(v); return; }
    if (!player) {
      player = new YT.Player('spPlayer', {
        host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: v.id,
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, start: v.t || 0 },
        events: {
          onReady: e => e.target.playVideo(),
          onStateChange: e => spin(e.data === 1 || e.data === 3),   // playing / buffering -> disc spins
          onError: () => showError(active._v)
        }
      });
    } else player.loadVideoById({ videoId: v.id, startSeconds: v.t || 0 });
  }
  function close() {
    if (!box) return;
    box.hidden = true; msgEl.hidden = true;
    if (player && player.stopVideo) player.stopVideo();
    if (plain) plain.src = 'about:blank';
    spin(false); active = null;
  }

  document.addEventListener('click', e => {
    if (OPEN_IN_NEW_TAB) return;                                            // normal link: YouTube opens in a new tab
    const card = e.target.closest('.media-card');
    if (!card || cards.indexOf(card) < 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;          // let power users open YouTube in a new tab
    if (!card._v) { if ((card.getAttribute('href') || '#') === '#') e.preventDefault(); return; }
    e.preventDefault(); play(card);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box && !box.hidden) close(); });
})();