// The black cat (easter egg). The drawing is cut off on its left and bottom edges, so it is
// tucked in behind the cards with those edges hidden:
//   - 1240px and up, where the polaroid tucks under the name card: it peeks out of the name
//     card's right side, its bottom edge hidden behind the polaroid's top edge;
//   - narrower screens: it peeks over the education card's top-left corner.
// It is the #catTrigger button, so it still opens the cat dialog (handled in js/main.js).

(() => {
  const button = document.getElementById('catTrigger');
  const img = button && button.querySelector('img');
  const edu = document.querySelector('.card-edu');
  const intro = document.querySelector('.card-intro');
  const polaroid = document.querySelector('.card-polaroid');
  if (!button || !img || !edu || !intro || !polaroid) return;

  const TUCK = 8;  // how far the cut edges go behind the cards
  let wrap = null, frame = null;

  // put the card back exactly where it was
  function unmount() {
    if (!wrap) return;
    const card = wrap.querySelector('.card');
    frame.removeChild(button);
    wrap.before(card);
    wrap.remove();
    wrap = frame = null;
  }

  // The wrapper takes over the card's place in the collage. The frame copies the card's box and
  // rotation, so the cat lines up with the card's edges. The frame sits next to the card (not
  // inside it): a rotated card is its own layer, and multiply would show the drawing's white there.
  function mount(card) {
    const side = card === polaroid;
    const hadFocus = document.activeElement === button;
    wrap = document.createElement('div');
    wrap.className = 'cat-wrap ' + (side ? 'cat-side cat-on-polaroid' : 'cat-peek-top cat-on-edu');
    frame = document.createElement('div');
    frame.className = 'cat-frame';

    if (side) {
      // copy the polaroid's place in the collage, with room above it for the cat
      const cs = getComputedStyle(polaroid);
      wrap.style.width = polaroid.offsetWidth + 'px';
      wrap.style.marginLeft = cs.marginLeft;
      wrap.style.marginTop = Math.max(parseFloat(cs.marginTop), button.offsetHeight + 24) + 'px';
      wrap.style.setProperty('--cat-r', cs.getPropertyValue('--r').trim() || '0deg');
    }

    card.before(wrap);
    wrap.append(card, frame);
    frame.append(button);
    button.style.left = '';
    button.style.bottom = '';

    if (side) {
      // Cut left edge just behind the name card's right edge; cut bottom edge just behind the
      // polaroid's tilted top edge, worked out from its rotation. Measured, then corrected.
      button.style.left = '0px';
      const angle = (parseFloat(getComputedStyle(wrap).getPropertyValue('--cat-r')) || 0) * Math.PI / 180;
      const box = wrap.getBoundingClientRect();  // the wrapper is unrotated: same box as the polaroid
      const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
      const corner = (x, y) => ({ x: cx + x * Math.cos(angle) - y * Math.sin(angle), y: cy + x * Math.sin(angle) + y * Math.cos(angle) });
      const tl = corner(-box.width / 2, -box.height / 2), tr = corner(box.width / 2, -box.height / 2);
      const topEdgeAt = x => tl.y + (tr.y - tl.y) * (x - tl.x) / (tr.x - tl.x);
      for (let pass = 0; pass < 3; pass++) {
        const r = img.getBoundingClientRect();
        const dx = (intro.getBoundingClientRect().right - TUCK) - r.left;
        const dy = (Math.max(topEdgeAt(r.left), topEdgeAt(r.right)) + TUCK - 2) - r.bottom;
        button.style.left = (parseFloat(button.style.left) + dx).toFixed(1) + 'px';
        button.style.bottom = (parseFloat(getComputedStyle(button).bottom) - dy).toFixed(1) + 'px';
      }
    }
    button.classList.add('is-placed');
    if (hadFocus) button.focus({ preventScroll: true });
  }

  // the side spot needs the polaroid tucked under the name card's right edge (the wide layout);
  // otherwise the gap between the cards would show the drawing's cut bottom edge
  function cardsOverlap() {
    const i = intro.getBoundingClientRect(), p = polaroid.getBoundingClientRect();
    return p.left < i.right - 12 && p.right > i.right && p.top < i.bottom;
  }

  function place() {
    unmount();  // measure the untouched layout
    mount(cardsOverlap() ? polaroid : edu);
  }

  // wait for the drawing and the web fonts, because the placement measures the real layout
  const imgLoaded = img.complete ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; });
  const fontsLoaded = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.all([imgLoaded, fontsLoaded]).then(() => {
    place();
    let timer = 0;
    window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(place, 150); });
  });
})();
