// Homepage interactions: About photo stack and sticky notes.
// Uses announce() from js/main.js, which loads first.

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ── About photo stack: "Flip" cycles the three slots ──
  const photoTop = document.getElementById('photoTop');
  const flipBtn = document.getElementById('photoFlip');
  if (photoTop && flipBtn) {
    const slots = Array.from(photoTop.querySelectorAll('.photo-slot'));
    const caption = document.getElementById('photoCaption');
    const count = document.getElementById('photoCount');
    const ROTATIONS = [-1.5, 1.5, -0.5];  // per slot, from the design
    let shown = 0;

    const show = n => {
      slots.forEach((slot, k) => { slot.hidden = k !== n; });
      caption.textContent = slots[n].dataset.caption;
      photoTop.style.setProperty('--r', ROTATIONS[n % ROTATIONS.length] + 'deg');
      count.textContent = (n + 1) + ' / ' + slots.length + ' · click to flip →';
    };

    photoTop.addEventListener('animationend', () => photoTop.classList.remove('is-turning'));
    flipBtn.addEventListener('click', () => {
      shown = (shown + 1) % slots.length;
      if (reduceMotion.matches) { show(shown); return; }
      // turn the photo edge-on, swap it at the midpoint (200ms total)
      photoTop.classList.remove('is-turning');
      void photoTop.offsetWidth;
      photoTop.classList.add('is-turning');
      const target = shown;
      setTimeout(() => show(target), 100);
    });
  }

  // ── Email address: click to copy ──
  // Success shows "Copied ✓" for 2 seconds and is announced. If the browser can't copy, the
  // address is left selected for a manual copy and the announcement says how; no pill.
  const copyBtn = document.getElementById('copyEmail');
  const copiedPill = document.getElementById('copiedPill');
  if (copyBtn && copiedPill) {
    const address = copyBtn.dataset.copy;
    let hideTimer = 0;

    const showCopied = () => {
      copiedPill.hidden = false;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { copiedPill.hidden = true; }, 2000);
      announce('Email address copied.');
    };
    const selectAddress = () => {
      const range = document.createRange();
      range.selectNodeContents(copyBtn);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    };
    // older browsers: copy the selected text
    const legacyCopy = () => {
      try { selectAddress(); return document.execCommand('copy'); } catch (e) { return false; }
    };

    copyBtn.addEventListener('click', async () => {
      copiedPill.hidden = true;
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(address);
        showCopied();
      } catch (e) {
        if (legacyCopy()) { window.getSelection().removeAllRanges(); showCopied(); return; }
        selectAddress();  // manual fallback
        announce('Couldn’t copy automatically. The address is selected: press Ctrl+C, or ⌘C on a Mac, to copy it.');
      }
    });
  }

  // ── Sticky notes: front-end only, kept in memory, cleared on reload ──
  const toggle = document.getElementById('noteToggle');
  const form = document.getElementById('noteForm');
  const input = document.getElementById('note-input');
  const list = document.getElementById('notes');
  if (toggle && form && input && list) {
    const MAX_NOTES = 8;
    const MAX_LENGTH = 40;

    const setOpen = open => {
      form.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) input.focus();
    };

    toggle.addEventListener('click', () => setOpen(form.hidden));

    form.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); toggle.focus(); }
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const text = input.value.trim().slice(0, MAX_LENGTH);
      if (!text) { input.focus(); return; }

      // always inserted as text, never as HTML
      const note = document.createElement('li');
      note.className = 'note';
      const body = document.createElement('p');
      body.className = 'note-text';
      body.textContent = text;
      const by = document.createElement('p');
      by.className = 'note-by';
      by.textContent = '— a visitor';
      note.append(body, by);
      list.appendChild(note);
      while (list.children.length > MAX_NOTES) list.firstElementChild.remove();

      input.value = '';
      setOpen(false);
      toggle.focus();
      announce('Note added to the board.');
    });
  }
})();
