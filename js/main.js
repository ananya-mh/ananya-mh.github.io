// ── Routing ──
// The homepage is one scrolling page: #top, #about, #work, #contact.
// Project detail pages are separate views (.view), shown one at a time in place of it.
// Opening a view adds a history entry, so the browser's back button returns to the homepage.

const homeView = document.getElementById('home-view');
const views = Array.from(document.querySelectorAll('.view'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const HOME_SECTIONS = ['top', 'about', 'work', 'contact'];
const REDIRECTS = { home: 'top', skills: 'work' };  // old addresses that no longer exist
const SITE_TITLE = 'Ananya Hegde';
// the router restores scroll positions itself
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let lastCard = null;  // the project card a detail view was opened from

// Polite screen-reader announcement, shared with js/home.js.
function announce(message) {
  const el = document.getElementById('announcer');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = message; }, 50);
}

function resolve(hash) {
  let id = String(hash || '').replace(/^#/, '');
  try { id = decodeURIComponent(id); } catch (e) { /* keep raw */ }
  id = REDIRECTS[id] || id;
  const view = views.find(v => v.id === id);
  if (view) return { view };
  if (HOME_SECTIONS.includes(id) && document.getElementById(id)) return { section: id };
  return { section: 'top' };
}

function urlFor(route) {
  if (route.view) return '#' + route.view.id;
  return route.section === 'top' ? location.pathname + location.search : '#' + route.section;
}

function focusEl(el) {
  if (!el) return;
  if (!el.matches('a[href], button, input, [tabindex]')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

function render(route, { focus = true, smooth = false, restoreY = null } = {}) {
  const wasHome = !homeView.hidden;
  homeView.hidden = !!route.view;
  views.forEach(v => { v.hidden = v !== route.view; });

  // "Home" is current on the homepage, "Work" while a project view is open
  document.querySelectorAll('.pill-nav a[data-nav]').forEach(a => {
    const current = route.view ? a.dataset.nav === 'work' : a.dataset.nav === 'top';
    if (current) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  if (route.view) {
    const heading = route.view.querySelector('h2, h1');
    document.title = (heading ? heading.textContent.trim() + ' · ' : '') + SITE_TITLE;
    window.scrollTo(0, 0);
    if (focus) focusEl(heading);
    return;
  }

  document.title = SITE_TITLE;
  if (restoreY !== null) { window.scrollTo(0, restoreY); return; }
  const behavior = smooth && wasHome && !reduceMotion.matches ? 'smooth' : 'auto';
  if (route.section === 'top') {
    if (focus) focusEl(document.querySelector('#top h1'));
    window.scrollTo({ top: 0, behavior });
  } else {
    const section = document.getElementById(route.section);
    if (focus) focusEl(section.querySelector('h2') || section);
    section.scrollIntoView({ behavior, block: 'start' });
  }
}

function go(hash) {
  const route = resolve(hash);
  const onHome = !homeView.hidden;
  if (route.view) {
    // remember where the homepage was scrolled so "back" lands in the same place
    if (onHome) history.replaceState({ y: window.scrollY }, '', location.href);
    history.pushState({ view: route.view.id, fromHome: onHome }, '', urlFor(route));
  } else if (onHome) {
    history.replaceState({ y: null }, '', urlFor(route));
  } else {
    history.pushState({ y: null }, '', urlFor(route));
  }
  render(route, { smooth: true });
}

document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;

  if (a.classList.contains('skip-link')) {
    e.preventDefault();
    const visible = homeView.hidden ? views.find(v => !v.hidden) : homeView;
    focusEl(visible && visible.querySelector('h1, h2'));
    return;
  }

  const href = a.getAttribute('href');
  if (href === '#') return;
  e.preventDefault();

  // "← back" returns through history when the view was opened from the homepage
  if (a.classList.contains('back-link') && history.state && history.state.fromHome) {
    history.back();
    return;
  }
  const card = a.closest('[data-card]');
  if (card) lastCard = card;
  go(href);
});

window.addEventListener('popstate', e => {
  const route = resolve(location.hash);
  const y = e.state && typeof e.state.y === 'number' ? e.state.y : null;
  const restoring = !route.view && y !== null;
  // a typed-in old address (e.g. #skills) is rewritten to where it now lives
  if (urlFor(route) !== location.hash && route.section !== 'top') {
    history.replaceState(e.state, '', urlFor(route));
  }
  render(route, { focus: !restoring, restoreY: restoring ? y : null });
  // returning from a detail view: put focus back on the card it was opened from.
  // Deferred because Chrome resets focus after a history traversal settles.
  if (restoring && lastCard && lastCard.isConnected) {
    const card = lastCard;
    setTimeout(() => {
      if (card.offsetParent) focusEl(card);
      window.scrollTo(0, y);
    }, 0);
  }
});

// initial load: honour the address (including old #skills links) without animating
const initialRoute = resolve(location.hash);
history.replaceState(
  initialRoute.view ? { view: initialRoute.view.id, fromHome: false } : { y: null },
  '', urlFor(initialRoute));
render(initialRoute, { focus: false });

// ── Project list (temporary until the work tabs in step 3) ──

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.project-item').forEach(item => {
      const cats = item.dataset.category || '';
      item.classList.toggle('hidden', filter !== 'all' && !cats.split(' ').includes(filter));
    });
  });
});

// Only cards whose detail view exists are interactive.
document.querySelectorAll('.project-item[data-project]').forEach(item => {
  if (!document.getElementById(item.dataset.project)) return;
  const name = item.querySelector('.project-name');
  item.classList.add('is-linked');
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'link');
  if (name) item.setAttribute('aria-label', name.textContent.trim() + ': view details');
  const open = () => { lastCard = item; go('#' + item.dataset.project); };
  item.addEventListener('click', open);
  item.addEventListener('keydown', e => {
    if (e.target === item && e.key === 'Enter') { e.preventDefault(); open(); }
  });
});

document.querySelectorAll('.github-link').forEach(link => {
  link.addEventListener('click', e => e.stopPropagation());
});

// ── Cat dialog: Esc closes, Tab stays inside, focus returns on close ──

const catPopup = document.getElementById('catPopup');
const catBox = catPopup.querySelector('.popup-box');
const popupOk = document.getElementById('popupOk');
let catReturnFocus = null;

function openCat() {
  catReturnFocus = document.activeElement;
  catPopup.classList.add('open');
  popupOk.focus();
}

function closeCat() {
  if (!catPopup.classList.contains('open')) return;
  catPopup.classList.remove('open');
  if (catReturnFocus && catReturnFocus.focus) catReturnFocus.focus();
}

document.getElementById('catTrigger').addEventListener('click', openCat);
document.getElementById('popupClose').addEventListener('click', closeCat);
popupOk.addEventListener('click', closeCat);
catPopup.addEventListener('click', e => { if (e.target === catPopup) closeCat(); });

catPopup.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); closeCat(); return; }
  if (e.key !== 'Tab') return;
  const items = catBox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
