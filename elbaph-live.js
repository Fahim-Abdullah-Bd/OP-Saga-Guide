/* Elbaph live logic.
   - Fills every <span data-bind="..."> with numbers.
   - Runs two countdowns: [data-cd="episode"] (AniList, with the data file as fallback)
     and [data-cd="chapter"] (data file). Never shows negative numbers.
     Turn the useAPI:false in the elbaph-data.js to turn off Anilist.
   - Publishes the newest chapter / Toei episode as window.OPSG_LATEST = { ch, ep } and fires the
     "opsg:latest" event whenever it changes (progress.js uses this for its "I'm caught up" buttons).   */
(function () {
  const D = window.ELBAPH_DATA || {};
  let live = {};                       // values that came from AniList
  let lastFetch = 0;
  let apiState = D.useApi ? 'loading' : 'off';   // loading | ok | failed | off
  const WEEK = 7 * 864e5, pad = n => String(n).padStart(2, '0');
  const val = k => (live[k] !== undefined ? live[k] : D[k]);

  /* ---------- 1) numbers on the page ---------- */
  function applyBindings() {
    const lc = val('latestChapter'), le = val('latestEpisode');
    const v = {
      latestChapter: lc, latestEpisode: le, latestVolume: val('latestVolume'),
      chaptersSoFar:      lc - D.firstChapter + 1,
      episodesSoFar:      le - D.firstEpisode + 1,
      volumesSoFar:       val('latestVolume') - D.firstVolume + 1,
      currentArcChapters: lc - D.currentArcStartChapter + 1,
      endingSoFar:        D.endingEpisodesBefore + (le - D.endingResumeEpisode + 1)
    };
    document.querySelectorAll('[data-bind]').forEach(el => {
      const x = v[el.dataset.bind];
      if (x !== undefined && x !== null && !Number.isNaN(x)) el.textContent = x;
    });
    /* share the newest numbers with the rest of the site (progress.js, devil fruit page ...) */
    if (Number.isFinite(lc) && Number.isFinite(le)) {
      window.OPSG_LATEST = { ch: lc, ep: le };
      document.dispatchEvent(new CustomEvent('opsg:latest', { detail: window.OPSG_LATEST }));
    }
  }

  /* ---------- 2) AniList (episodes) ---------- */
  const QUERY = `query ($id: Int) {
    Media(id: $id, type: ANIME) { nextAiringEpisode { episode airingAt } }
    Page(page: 1, perPage: 1) {
      airingSchedules(mediaId: $id, notYetAired: false, sort: TIME_DESC) { episode airingAt }
    }
  }`;
  const iso = sec => new Date(sec * 1000).toISOString();

  async function fetchLive() {
    if (!D.useApi || !D.anilistId) return;
    lastFetch = Date.now();
    try {
      const r = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ query: QUERY, variables: { id: D.anilistId } })
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      const media = j.data && j.data.Media;
      if (!media) throw new Error('no data');
      const n = media.nextAiringEpisode;
      const p = (j.data.Page && j.data.Page.airingSchedules || [])[0];
      const next = {};
      if (n && n.episode > D.firstEpisode) {                // an upcoming episode is scheduled
        next.latestEpisode = n.episode - 1;
        next.nextEpisodeAt = iso(n.airingAt);
        const prevOk = p && p.episode === n.episode - 1 && p.airingAt < n.airingAt;
        next.prevEpisodeAt = iso(prevOk ? p.airingAt : n.airingAt - WEEK / 1000);   // fallback: one week earlier
      } else if (!n) {                                      // nothing scheduled yet (break)
        next.noSchedule = true;
        if (p && p.episode >= D.firstEpisode) { next.latestEpisode = p.episode; next.prevEpisodeAt = iso(p.airingAt); }
      } else {
        throw new Error('unexpected episode number');       // sanity check failed -> use the data file
      }
      live = next; apiState = 'ok';
    } catch (e) {
      apiState = 'failed';                                  // keep the saved schedule
    }
    applyBindings(); tick();
  }

  /* ---------- 3) countdowns ---------- */
  function schedule(nextISO, prevISO, auto) {
    let next = new Date(nextISO), prev = new Date(prevISO), rolled = 0;
    if (!nextISO || isNaN(next)) return null;
    if (auto && Date.now() >= next) {
      rolled = Math.floor((Date.now() - next) / WEEK) + 1;
      prev = new Date(+next + (rolled - 1) * WEEK);
      next = new Date(+next + rolled * WEEK);
    }
    return { next, prev, rolled };
  }

  /* draws one countdown; returns true if its release time has passed */
  function draw(name, s, label, source, note) {
    const root = document.querySelector('[data-cd="' + name + '"]');
    if (!root) return false;
    const f = k => root.querySelector('[data-f="' + k + '"]');
    f('label').textContent  = label || '';
    f('source').textContent = source || '';
    f('note').hidden = !note; f('note').textContent = note || '';
    if (!s) {
      ['days','hours','mins','secs'].forEach(k => f(k).textContent = '--');
      f('when').textContent = 'Release date not announced yet';
      f('fill').style.width = '0%'; f('pct').textContent = '';
      return false;
    }
    const now = Date.now();
    let left = s.next - now, pct, released = false;
    f('when').textContent = s.next.toLocaleString(undefined,
      { weekday:'short', year:'numeric', month:'short', day:'numeric', hour:'numeric', minute:'2-digit', timeZoneName:'short' });
    if (left <= 0) {                                        // never show negative numbers
      left = 0; pct = 100; released = true;
      f('when').textContent = "🎉 It's out! Go check it out.";
    } else {
      const span = s.next - s.prev;
      pct = isNaN(span) || span <= 0 ? 0 : Math.min(100, Math.max(0, (now - s.prev) / span * 100));
    }
    const sec = Math.floor(left / 1000);
    f('days').textContent  = Math.floor(sec / 86400);
    f('hours').textContent = pad(Math.floor(sec % 86400 / 3600));
    f('mins').textContent  = pad(Math.floor(sec % 3600 / 60));
    f('secs').textContent  = pad(sec % 60);
    f('fill').style.width  = pct + '%';
    f('pct').textContent   = Math.floor(pct) + '% loaded';
    f('bar').setAttribute('aria-valuenow', Math.floor(pct));
    return released;
  }

  const SRC = { loading:'Checking AniList…', ok:'Live from AniList ✓', failed:'AniList unavailable – showing the saved schedule', off:'Saved schedule' };

  function tick() {
    /* anime episode */
    const e = schedule(live.noSchedule ? null : val('nextEpisodeAt'), val('prevEpisodeAt'), D.autoWeekly);
    const eLabel = e && !e.rolled ? '(Episode ' + (val('latestEpisode') + 1) + ')' : '';
    const out = draw('episode', e, eLabel, SRC[apiState], D.note);
    if (out && D.useApi && Date.now() - lastFetch > 60000) fetchLive();   // released -> ask AniList for the next one
    /* manga chapter (manual schedule) */
    const c = schedule(D.nextChapterAt, D.prevChapterAt, D.autoWeeklyChapter);
    draw('chapter', c, c && !c.rolled ? '(Chapter ' + (val('latestChapter') + 1) + ')' : '', 'Schedule set manually', D.chapterNote);
  }

  applyBindings(); tick(); setInterval(tick, 1000);
  fetchLive(); setInterval(fetchLive, 10 * 60 * 1000);
})();