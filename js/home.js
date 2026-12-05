// Homepage interactions: About polaroid stack, click-to-copy email address and sticky notes.
// Uses announce() from js/main.js, which loads first.

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ── About polaroid stack: each click moves the top card to the bottom ──
  // The cards ease into their new places through the CSS transform transition (off with reduced motion).
  const stack = document.getElementById('aboutStack');
  const stackCount = document.getElementById('stackCount');
  if (stack && stackCount) {
    const cards = Array.from(stack.querySelectorAll('.stack-card'));
    let top = 0;
    const render = () => {
      cards.forEach((card, i) => { card.dataset.pos = String((i - top + cards.length) % cards.length); });
      const caption = cards[top].querySelector('.stack-caption').textContent.trim();
      stack.setAttribute('aria-label', 'Photo ' + (top + 1) + ' of ' + cards.length + ': ' + caption + '. Show the next photo.');
      stackCount.textContent = (top + 1) + ' / ' + cards.length + ' · click to flip';
    };
    stack.addEventListener('click', () => { top = (top + 1) % cards.length; render(); });
    render();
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
