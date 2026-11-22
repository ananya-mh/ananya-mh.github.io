const links = document.querySelectorAll('a[data-section]');
const sections = document.querySelectorAll('section');

function show(id) {
  if (!document.getElementById(id)) id = 'home';
  sections.forEach(s => s.classList.remove('visible'));
  links.forEach(l => l.classList.remove('active'));
  document.getElementById(id).classList.add('visible');
  // highlight nav for main sections, highlight "work" for project detail pages
  const navId = id.startsWith('project-') ? 'work' : id;
  document.querySelectorAll(`[data-section="${navId}"]`).forEach(l => l.classList.add('active'));
  history.replaceState(null, '', id === 'home' ? location.pathname : '#' + id);
  window.scrollTo(0, 0);
  return document.getElementById(id);
}

// After an in-page navigation, move focus into the new view so keyboard and
// screen-reader users aren't left on an element that just got hidden.
function focusView(section, target) {
  const el = target || section.querySelector('h2') || section.querySelector('h1, .section-label');
  if (!el) return;
  if (!el.matches('a, button, [tabindex]')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

links.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const section = show(link.dataset.section);
    // nav links stay visible; links inside a view (e.g. "selected projects →") get hidden
    if (!link.closest('nav')) focusView(section);
  });
});

// restore section from hash on load
const initial = window.location.hash.replace('#', '') || 'home';
show(initial);

// work filters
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

// project detail navigation
// Only cards whose detail section exists are made interactive; others stay plain list items.
let lastCard = null;
document.querySelectorAll('.project-item[data-project]').forEach(item => {
  if (!document.getElementById(item.dataset.project)) return;
  const name = item.querySelector('.project-name');
  item.classList.add('is-linked');
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'link');
  if (name) item.setAttribute('aria-label', name.textContent.trim() + ': view details');
  const open = () => { lastCard = item; focusView(show(item.dataset.project)); };
  item.addEventListener('click', open);
  item.addEventListener('keydown', e => {
    if (e.target === item && e.key === 'Enter') { e.preventDefault(); open(); }
  });
});

document.querySelectorAll('.github-link').forEach(link => {
  link.addEventListener('click', e => e.stopPropagation());
});

document.querySelectorAll('.back-to-work').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const work = show('work');
    // return focus to the card the visitor came from, if it's still visible
    focusView(work, lastCard && !lastCard.classList.contains('hidden') ? lastCard : null);
  });
});

// cat popup (modal dialog: Esc closes, Tab is trapped inside, focus returns on close)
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

document.getElementById('catTrigger').addEventListener('click', e => {
  e.preventDefault();
  openCat();
});

document.getElementById('popupClose').addEventListener('click', closeCat);
popupOk.addEventListener('click', closeCat);

catPopup.addEventListener('click', e => {
  if (e.target === catPopup) closeCat();
});

catPopup.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); closeCat(); return; }
  if (e.key !== 'Tab') return;
  const items = catBox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
