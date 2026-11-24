// Homepage interactions: split-flap board, About photo stack and sticky notes.
// Uses announce() from js/main.js, which loads first.

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ── Split-flap board: each click flips to the next phrase ──
  const flap = document.getElementById('flap');
  if (flap) {
    const PHRASES = [
      ['MAKING MODELS', 'FAST & STURDY'],
      ['LLM INFERENCE', 'AT GPU SCALE'],
      ['AGENTS THAT', 'CITE SOURCES']
    ];
    const WIDTH = 13;
    const pad = line => line.padEnd(WIDTH).slice(0, WIDTH);
    const label = i => 'Board reads: ' + PHRASES[i].join(' ') + '. Click to flip.';

    const setCell = (cell, ch) => {
      cell.textContent = ch === ' ' ? '' : ch;
      cell.classList.toggle('is-blank', ch === ' ');
    };

    // build 2 rows x 13 tiles, replacing the plain-text fallback
    const cells = PHRASES[0].map(line => {
      const row = document.createElement('span');
      row.className = 'flap-row';
      row.setAttribute('aria-hidden', 'true');
      const rowCells = pad(line).split('').map(ch => {
        const cell = document.createElement('span');
        cell.className = 'flap-cell';
        cell.dataset.ch = ch;
        setCell(cell, ch);
        cell.addEventListener('animationend', () => cell.classList.remove('is-flipping'));
        row.appendChild(cell);
        return cell;
      });
      return { row, rowCells };
    });
    flap.replaceChildren(...cells.map(c => c.row));

    let current = 0;
    flap.addEventListener('click', () => {
      current = (current + 1) % PHRASES.length;
      const lines = PHRASES[current].map(pad);
      flap.setAttribute('aria-label', label(current));
      announce('Board reads: ' + PHRASES[current].join(' '));

      cells.forEach(({ rowCells }, r) => rowCells.forEach((cell, c) => {
        const ch = lines[r][c];
        if (cell.dataset.ch === ch) return;
        cell.dataset.ch = ch;
        if (reduceMotion.matches) { setCell(cell, ch); return; }
        // ripple left to right; the whole board settles in under 300ms
        setTimeout(() => {
          cell.classList.remove('is-flipping');
          void cell.offsetWidth;  // restart the animation
          cell.classList.add('is-flipping');
          setTimeout(() => setCell(cell, ch), 90);  // swap the letter while the tile is edge-on
        }, c * 8 + r * 20);
      }));
    });
  }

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
