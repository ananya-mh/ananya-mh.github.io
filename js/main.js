// ── Routing ──
// The homepage is one scrolling page: #top, #experience, #work, #about, #contact, #guestbook.
// Each project tab has its own address (#work-ai-infrastructure, #work-backend-systems,
// #work-agents-rag, #work-applied-ml).
// "All projects" (#projects) and the project detail pages (#project-*) are separate views,
// shown one at a time in place of the homepage. Opening a view adds a history entry, so the
// browser's back button returns to where the visitor was.

const homeView = document.getElementById('home-view');
const views = Array.from(document.querySelectorAll('.view'));
const navLinks = Array.from(document.querySelectorAll('.pill-nav a[data-nav]'));
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const HOME_SECTIONS = ['top', 'experience', 'work', 'about', 'contact', 'guestbook'];
const SPY_SECTIONS = ['about', 'work', 'experience', 'contact'];  // sections with a nav item
const AREAS = tabs.map(t => t.dataset.area);  // ai-infrastructure, backend-systems, agents-rag, applied-ml
// old addresses that no longer exist
const REDIRECTS = {
  home: 'top', skills: 'work', 'work-all': 'work', research: 'project-moe-inference',
  // the tabs before they were renamed
  'work-inference': 'work-ai-infrastructure', 'work-systems': 'work-backend-systems',
  'work-agents': 'work-agents-rag', 'work-ml': 'work-applied-ml',
};
const SITE_TITLE = 'Ananya Hegde';

let lastCard = null;  // the project link a detail view was opened from

// the router restores scroll positions itself
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// Polite screen-reader announcement, shared with js/home.js.
function announce(message) {
  const el = document.getElementById('announcer');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = message; }, 50);
}

function focusEl(el) {
  if (!el) return;
  if (!el.matches('a[href], button, input, [tabindex]')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

// ── Sticky header: sections scroll to just below it ──

const header = document.getElementById('siteHeader');
function measureHeader() {
  document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
}
measureHeader();
if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
else window.addEventListener('resize', measureHeader);

// On the narrowest phones the nav pill scrolls sideways; mark when it overflows (for the edge
// fade) and keep the current item in view.
const navPill = document.querySelector('.pill-nav');
function checkNavOverflow() {
  const over = navPill.scrollWidth > navPill.clientWidth + 1;
  navPill.classList.toggle('is-overflowing', over);
  navPill.classList.toggle('at-end', over && navPill.scrollLeft + navPill.clientWidth >= navPill.scrollWidth - 2);
}
navPill.addEventListener('scroll', checkNavOverflow, { passive: true });
if ('ResizeObserver' in window) new ResizeObserver(checkNavOverflow).observe(navPill);
else window.addEventListener('resize', checkNavOverflow);
checkNavOverflow();

function setNavCurrent(id, value) {
  navLinks.forEach(a => {
    if (a.dataset.nav === id) {
      a.setAttribute('aria-current', value);
      if (navPill.scrollWidth > navPill.clientWidth + 1) {
        const left = a.offsetLeft - (navPill.clientWidth - a.offsetWidth) / 2;
        navPill.scrollTo({ left: Math.max(0, left), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
    } else a.removeAttribute('aria-current');
  });
}

// ── Project tabs: four filters over one list of cards ──
// Each card lists its tabs in data-tags (e.g. "ai-infrastructure backend-systems"); a tab shows the
// cards carrying its tag, in the list's order. The first tag is the card's home tab (breadcrumbs, Back).
// "All projects" below the grid lists everything, including projects in no tab.

const workPanel = document.getElementById('work-panel');
const workCards = Array.from(workPanel.querySelectorAll('.work-card'));
const tagsOf = card => (card ? card.dataset.tags || '' : '').split(/\s+/).filter(Boolean);
const cardFor = key => workCards.find(c => c.dataset.project === key);

function showCards(area) {
  let n = 0;
  workCards.forEach(card => {
    const show = tagsOf(card).includes(area);
    card.hidden = !show;
    if (show) card.querySelector('.work-card-num').textContent = 'No. ' + String(++n).padStart(2, '0');
  });
}

// Cards and board keep one size across tabs: every card takes the height of the tallest card,
// then the board takes the height of its tallest tab, both at the current width.
// Each tab's cards are laid out in turn and measured within one frame, so nothing flickers.
function sizeBoard() {
  const current = currentTab().dataset.area;
  workPanel.style.minHeight = '';
  workCards.forEach(card => { card.style.minHeight = ''; });
  let tallestCard = 0;
  AREAS.forEach(area => {
    showCards(area);
    workCards.forEach(card => { if (!card.hidden) tallestCard = Math.max(tallestCard, card.offsetHeight); });
  });
  workCards.forEach(card => { card.style.minHeight = tallestCard + 'px'; });
  let tallest = 0;
  AREAS.forEach(area => {
    showCards(area);
    tallest = Math.max(tallest, workPanel.offsetHeight);
  });
  showCards(current);
  workPanel.style.minHeight = tallest + 'px';
}

function selectTab(area, { focus = false, updateUrl = false } = {}) {
  const tab = tabs.find(t => t.dataset.area === area);
  if (!tab) return;
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  // the panel takes the tab's colour; cards outside the area are hidden and the rest renumbered
  AREAS.forEach(a => workPanel.classList.toggle('panel-' + a, a === area));
  workPanel.setAttribute('aria-labelledby', tab.id);
  showCards(area);
  if (focus) tab.focus();
  // shareable address, without adding history entries
  if (updateUrl && !homeView.hidden) history.replaceState({ y: null }, '', '#work-' + area);
}

function currentTab() {
  return tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
}

tabs.forEach(t => t.addEventListener('click', () => selectTab(t.dataset.area, { updateUrl: true })));

document.querySelector('[role="tablist"]').addEventListener('keydown', e => {
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  let next = null;
  if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
  else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
  else if (e.key === 'Home') next = tabs[0];
  else if (e.key === 'End') next = tabs[tabs.length - 1];
  if (!next) return;
  e.preventDefault();
  selectTab(next.dataset.area, { focus: true, updateUrl: true });
});

selectTab(currentTab().dataset.area);

// re-measure when the board's width changes (window resize, zoom) and once the web fonts are in
{
  let lastWidth = 0;
  const onResize = () => {
    const w = workPanel.clientWidth;
    if (!w || w === lastWidth) return;
    lastWidth = w;
    sizeBoard();
  };
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(workPanel);
  else window.addEventListener('resize', onResize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { lastWidth = 0; onResize(); });
}

// ── All projects labels and breadcrumbs, from each project's card tags ──
// A project with no card (or no tags) is in no tab: its area is "more" and its breadcrumb is "All projects".

const AREA_LABELS = Object.fromEntries(tabs.map(t => [t.dataset.area, t.textContent.trim()]));
AREA_LABELS.more = 'More';
const allItems = Array.from(document.querySelectorAll('#projects .all-item'));
allItems.forEach(li => {
  const tags = tagsOf(cardFor(li.dataset.project));
  li.dataset.tags = tags.join(' ');
  li.dataset.area = tags[0] || 'more';
  const label = li.querySelector('.all-area');
  if (label) label.textContent = AREA_LABELS[li.dataset.area];
});
const projectOrder = allItems
  .map(li => {
    const link = li.querySelector('h3 a[href^="#project-"]');
    return link && document.getElementById(link.getAttribute('href').slice(1))
      ? { id: link.getAttribute('href').slice(1), area: li.dataset.area, title: link.textContent.trim() }
      : null;
  })
  .filter(Boolean);
const entryFor = id => projectOrder.find(p => p.id === id);

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (text !== undefined) node.textContent = text;
  return node;
}

projectOrder.forEach(entry => {
  const view = document.getElementById(entry.id);
  const heading = view.querySelector('h2');
  const title = heading ? heading.textContent.trim() : entry.title;

  const crumbs = view.querySelector('[data-crumbs]');
  if (crumbs) {
    const ol = el('ol');
    const work = el('li'); work.append(el('a', { href: '#work' }, 'Projects'));
    const area = el('li');
    if (entry.area === 'more') area.append(el('a', { href: '#projects' }, 'All projects'));
    else area.append(el('a', { href: '#work-' + entry.area }, AREA_LABELS[entry.area]));
    const here = el('li', { 'aria-current': 'page' }, title);
    ol.append(work, area, here);
    crumbs.append(ol);
  }
});

// ── All projects: filter the list by area ──
// The pressed chip is a toggle group (aria-pressed). The result is announced to screen readers only.
{
  const chips = Array.from(document.querySelectorAll('.filter-chip'));
  const applyFilter = (area, speak) => {
    let shown = 0;
    allItems.forEach(li => {
      const tags = li.dataset.tags ? li.dataset.tags.split(' ') : [];
      const match = area === 'all' || (area === 'more' ? tags.length === 0 : tags.includes(area));
      li.hidden = !match;
      if (match) shown++;
    });
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.filter === area)));
    if (speak) announce('Showing ' + shown + (shown === 1 ? ' project.' : ' projects.'));
  };
  chips.forEach(c => c.addEventListener('click', () => applyFilter(c.dataset.filter, true)));
  if (chips.length) applyFilter('all');
}

// ── Router ──

function resolve(hash) {
  let id = String(hash || '').replace(/^#/, '');
  try { id = decodeURIComponent(id); } catch (e) { /* keep raw */ }
  id = REDIRECTS[id] || id;
  const tabMatch = /^work-(.+)$/.exec(id);
  if (tabMatch && AREAS.includes(tabMatch[1])) return { section: 'work', tab: tabMatch[1] };
  const view = views.find(v => v.id === id);
  if (view) return { view };
  if (HOME_SECTIONS.includes(id) && document.getElementById(id)) return { section: id };
  return { section: 'top' };
}

function urlFor(route) {
  if (route.view) return '#' + route.view.id;
  if (route.tab) return '#work-' + route.tab;
  return route.section === 'top' ? location.pathname + location.search : '#' + route.section;
}

function render(route, { focus = true, smooth = false, restoreY = null } = {}) {
  const wasHome = !homeView.hidden;
  homeView.hidden = !!route.view;
  views.forEach(v => { v.hidden = v !== route.view; });
  if (route.tab) selectTab(route.tab);

  if (route.view) {
    setNavCurrent('work', 'page');
    const heading = route.view.querySelector('h2, h1');
    document.title = (heading ? heading.textContent.trim() + ' · ' : '') + SITE_TITLE;
    window.scrollTo(0, restoreY !== null ? restoreY : 0);
    if (focus) focusEl(heading);
    return;
  }

  document.title = SITE_TITLE;
  if (!wasHome) setNavCurrent(null);  // the scroll-spy takes over again
  if (restoreY !== null) { window.scrollTo(0, restoreY); return; }
  const behavior = smooth && wasHome && !reduceMotion.matches ? 'smooth' : 'auto';
  if (route.section === 'top') {
    if (focus) focusEl(document.querySelector('#top h1'));
    window.scrollTo({ top: 0, behavior });
  } else {
    const section = document.getElementById(route.section);
    // a tab address puts focus on that tab; other sections focus their heading
    if (focus) focusEl(route.tab ? currentTab() : (section.querySelector('h2') || section));
    section.scrollIntoView({ behavior, block: 'start' });
  }
}

function go(hash, { focusTarget = null } = {}) {
  const route = resolve(hash);
  const onHome = !homeView.hidden;
  const openView = views.find(v => !v.hidden);
  if (route.view) {
    // remember the scroll position so "back" lands in the same place
    history.replaceState(Object.assign({}, history.state, { y: window.scrollY }), '', location.href);
    const from = onHome ? 'home' : (openView && openView.id === 'projects' ? 'projects' : 'view');
    history.pushState({ view: route.view.id, from }, '', urlFor(route));
  } else if (onHome) {
    history.replaceState({ y: null }, '', urlFor(route));
  } else {
    history.pushState({ y: null }, '', urlFor(route));
  }
  render(route, { smooth: true, focus: !focusTarget });
  if (focusTarget) {
    focusEl(focusTarget);
    focusTarget.scrollIntoView({ block: 'center' });
  }
}

// "← Back": through history when the view was opened from the homepage or the list;
// otherwise (direct link, or after previous/next) to the project's own tab, with focus on its card.
function goBack() {
  const state = history.state || {};
  if (state.from === 'home' || state.from === 'projects') { history.back(); return; }
  const view = views.find(v => !v.hidden);
  const entry = view && entryFor(view.id);
  if (!entry) { go('#work'); return; }
  if (entry.area === 'more') {
    lastCard = document.querySelector('#projects h3 a[href="#' + entry.id + '"]');
    go('#projects', { focusTarget: lastCard });
  } else {
    lastCard = document.querySelector('#work a[href="#' + entry.id + '"]');
    go('#work-' + entry.area, { focusTarget: lastCard });
  }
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

  if (a.classList.contains('back-link')) { goBack(); return; }
  if (href.startsWith('#project-') && a.closest('#work, #projects')) lastCard = a;
  go(href);
});

window.addEventListener('popstate', e => {
  const route = resolve(location.hash);
  const state = e.state || {};
  const y = typeof state.y === 'number' ? state.y : null;
  // a typed-in old address (e.g. #skills) is rewritten to where it now lives
  if (route.section !== 'top' && urlFor(route) !== location.hash) {
    history.replaceState(state, '', urlFor(route));
  }
  render(route, { focus: y === null, restoreY: y });
  if (y !== null) {
    // Chrome resets focus and scroll after a history traversal settles, so re-apply them
    const card = lastCard;
    setTimeout(() => {
      window.scrollTo(0, y);
      if (card && card.isConnected && card.offsetParent) focusEl(card);
    }, 0);
  }
});

// ── Scroll-spy: highlight the nav item for the section in view ──

if ('IntersectionObserver' in window) {
  const inBand = new Set();
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) inBand.add(en.target.id); else inBand.delete(en.target.id); });
    if (homeView.hidden) return;
    setNavCurrent(SPY_SECTIONS.find(id => inBand.has(id)) || null, 'location');
  }, { rootMargin: '-35% 0px -64% 0px' });  // a thin band a third of the way down the screen
  SPY_SECTIONS.forEach(id => spy.observe(document.getElementById(id)));
}

// ── Initial load: honour the address (including old #skills / #research links) ──

const initialRoute = resolve(location.hash);
history.replaceState(
  initialRoute.view ? { view: initialRoute.view.id, from: 'direct' } : { y: null },
  '', urlFor(initialRoute));
render(initialRoute, { focus: false });

// fonts and images can shift the layout after first paint; re-align a deep link once,
// unless the visitor has already started scrolling
if (!initialRoute.view && initialRoute.section !== 'top') {
  let moved = false;
  const stop = () => { moved = true; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => window.addEventListener(t, stop, { once: true, passive: true }));
  window.addEventListener('load', () => {
    if (!moved) document.getElementById(initialRoute.section).scrollIntoView({ block: 'start' });
  }, { once: true });
}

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

// ── Project cards: a click anywhere on a card opens its Details page ──
// Keyboard and screen-reader users keep the card's own Details link; this only widens the mouse/touch target.
// Clicks on the card's links, and clicks that end a text selection, are left alone.
document.querySelectorAll('.work-card, .all-item').forEach(card => {
  const details = card.querySelector('a[href^="#project-"]');
  if (!details) return;  // no Details page (Code link only): card stays as it is
  card.classList.add('card-clickable');
  card.addEventListener('click', e => {
    if (e.button !== 0 || e.target.closest('a, button')) return;
    if (String(window.getSelection())) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) { window.open(details.href, '_blank', 'noopener'); return; }
    details.click();
  });
});

// ── Cursor dot: mouse pointers only, off with reduced motion ──
// Positioned with transform in requestAnimationFrame; grows over interactive elements.

(function cursorDot() {
  const dot = document.getElementById('cursorDot');
  if (!dot) return;
  const enabledQuery = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
  const HOT = 'a[href], button, input, label, select, textarea, [role="tab"]';
  let x = 0, y = 0, frame = 0, enabled = false;

  const draw = () => { frame = 0; dot.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)'; };
  const onMove = e => {
    if (e.pointerType && e.pointerType !== 'mouse') { dot.classList.remove('is-visible'); return; }
    x = e.clientX; y = e.clientY;
    dot.classList.add('is-visible');
    dot.classList.toggle('is-hot', !!(e.target.closest && e.target.closest(HOT)));
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const onLeave = e => { if (!e.relatedTarget) dot.classList.remove('is-visible'); };

  const apply = () => {
    if (enabledQuery.matches === enabled) return;
    enabled = enabledQuery.matches;
    document.documentElement.classList.toggle('has-cursor-dot', enabled);
    if (enabled) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('mouseout', onLeave);
    } else {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseout', onLeave);
      dot.classList.remove('is-visible');
    }
  };
  apply();
  if (enabledQuery.addEventListener) enabledQuery.addEventListener('change', apply);
  else enabledQuery.addListener(apply);
})();
