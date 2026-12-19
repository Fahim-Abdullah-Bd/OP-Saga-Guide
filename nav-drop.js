/* Primary nav helper (same file on every page).
   1) Highlights the CURRENT page in the nav automatically: if the page is an entry of a dropdown
      (a saga, Bounties, SBS Volumes, Fan Art Gallery, Notifications ...) its dropdown button (or the profile icon) is highlighted.
   2) Makes the dropdowns work on touch screens (desktop opens by hover/focus via CSS).
      Tapping a dropdown button opens its list; on a computer, clicking it goes to its page.
   3) Keeps wide dropdowns (the Saga Hub columns) inside the screen.
   4) On phones, turns the nav into a hamburger button that opens a side drawer
      (the button, close button and dark backdrop are created here, so no HTML changes are needed). */
(function () {
var header = document.querySelector('header');
var nav = document.querySelector('header nav');
if (!nav || !header) return;

/* ----- 1) current page highlight ----- */
var fileOf = function (a) {
  try { return decodeURIComponent((a.getAttribute('href') || '').split('#')[0].split('?')[0].split('/').pop()).toLowerCase(); }
  catch (e) { return ''; }
};
var here = ''; try { here = decodeURIComponent(location.pathname.split('/').pop()).toLowerCase(); } catch (e) {}
var drops = [].slice.call(header.querySelectorAll('.nav-drop'));                       // every dropdown, including the profile one
var links = [].slice.call(nav.querySelectorAll(':scope > a'));                          // plain buttons: Home, About Me
var toggles = drops.map(function (d) { return d.querySelector(':scope > .drop-toggle'); });
var items = [].slice.call(header.querySelectorAll('.drop-card a'));

links.concat(toggles).forEach(function (a) { if (a) a.classList.remove('on'); });
items.forEach(function (a) { a.removeAttribute('aria-current'); });

var target = null;
var item = here && items.filter(function (a) { return fileOf(a) === here; })[0];
if (item) {                                         // the page is an entry of a dropdown -> mark it and highlight that dropdown's button
  item.setAttribute('aria-current', 'page');
  var owner = item.closest('.nav-drop');
  target = owner && owner.querySelector(':scope > .drop-toggle');
} else if (here) {                                  // a plain button
  target = links.filter(function (a) { return fileOf(a) === here; })[0];
}
if (!target && (here === '' || here === 'index.html')) {   // homepage opened as "/" or index.html
  target = links.filter(function (a) { return /homepage/.test(fileOf(a)); })[0];
}
if (target) target.classList.add('on');

/* ----- 3) keep wide dropdowns on screen (shift them left when they would run past the right edge) ----- */
var fit = function (d) {
  var m = d.querySelector(':scope > .drop-menu'); if (!m) return;
  m.style.marginLeft = '';
  if (innerWidth <= 700 || d.classList.contains('profile-drop')) return;
  var r = m.getBoundingClientRect(), over = r.right - (document.documentElement.clientWidth - 12);
  if (over > 0) m.style.marginLeft = (-Math.min(over, Math.max(0, r.left - 12))) + 'px';
};

/* ----- 2) dropdowns on touch screens ----- */
drops.forEach(function (d) {
  var t = d.querySelector(':scope > .drop-toggle');
  ['mouseenter', 'focusin'].forEach(function (ev) { d.addEventListener(ev, function () { fit(d); }); });
  t.addEventListener('click', function (e) {
    if (matchMedia('(hover: none)').matches || innerWidth <= 700) { e.preventDefault(); d.classList.toggle('open'); fit(d); }
  });
  document.addEventListener('click', function (e) { if (!d.contains(e.target)) d.classList.remove('open'); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { d.classList.remove('open'); t.focus(); } });
});

/* ----- 4) phones: hamburger button + side drawer ----- */
if (!nav.id) nav.id = 'primaryNav';
var mobile = matchMedia('(max-width:700px)');   /* keep in sync with the CSS breakpoint */

var burger = document.createElement('button');
burger.type = 'button';
burger.className = 'nav-burger';
burger.setAttribute('aria-label', 'Open menu');
burger.setAttribute('aria-expanded', 'false');
burger.setAttribute('aria-controls', nav.id);
burger.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

var closeBtn = document.createElement('button');
closeBtn.type = 'button';
closeBtn.className = 'nav-close';
closeBtn.setAttribute('aria-label', 'Close menu');
closeBtn.textContent = '\u2715';

var backdrop = document.createElement('div');
backdrop.className = 'nav-backdrop';

header.appendChild(burger);
nav.insertBefore(closeBtn, nav.firstChild);
header.appendChild(backdrop);                       /* inside the header: the header is a stacking layer on phones (smart header), and the drawer must stay above its backdrop */

var setMenu = function (open) {
  document.body.classList.toggle('menu-open', open);
  if (open) header.classList.remove('nav-hide');
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (open) {
    document.body.classList.remove('nav-open');                    /* never show both side menus at once */
    drops.forEach(function (d) { if (d.classList.contains('profile-drop')) d.classList.remove('open'); });
  } else nav.querySelectorAll('.nav-drop').forEach(function (d) { d.classList.remove('open'); });
};

burger.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
closeBtn.addEventListener('click', function () { setMenu(false); });
backdrop.addEventListener('click', function () { setMenu(false); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

/* picking a page closes the drawer (a dropdown button only opens its own list) */
nav.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a');
  if (a && !a.classList.contains('drop-toggle')) setMenu(false);
});

/* rotating the phone / resizing to desktop width: reset */
var onChange = function () { if (!mobile.matches) setMenu(false); drops.forEach(fit); };
if (mobile.addEventListener) mobile.addEventListener('change', onChange); else mobile.addListener(onChange);
/* ----- 5) phones: SMART HEADER. The bar slides out of sight while the visitor scrolls DOWN and slides back in as soon as they scroll UP.
        The look of the slide (about 350 ms) is in style.css (.nav-hide). Here is only the decision, with thresholds so it never jitters. ----- */
var HIDE_AFTER = 12, SHOW_AFTER = 8, TOP_ZONE = 90;   /* px scrolled in ONE direction before the bar reacts; it never hides this close to the top */
var lastY = window.pageYOffset || 0, acc = 0, queued = false;
var showBar = function () { header.classList.remove('nav-hide'); };
var smart = function () {
  queued = false;
  var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  var y = Math.min(Math.max(window.pageYOffset || 0, 0), max);        /* ignore the rubber-band bounce at the very top / bottom */
  var d = y - lastY; lastY = y;
  if (!mobile.matches || y <= TOP_ZONE || document.body.classList.contains('menu-open') || header.querySelector('.nav-drop.open')) { acc = 0; showBar(); return; }
  if (d !== 0 && (d > 0) !== (acc > 0)) acc = 0;                      /* the visitor changed direction: count again from zero */
  acc += d;
  if (acc > HIDE_AFTER) { header.classList.add('nav-hide'); acc = 0; }
  else if (acc < -SHOW_AFTER) { showBar(); acc = 0; }
};
window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(smart); } }, { passive: true });
header.addEventListener('focusin', showBar);                          /* keyboard users: tabbing into the bar brings it back */
if (mobile.addEventListener) mobile.addEventListener('change', showBar); else mobile.addListener(showBar);
})();