# ananya-mh.github.io

My portfolio, served by GitHub Pages at https://ananya-mh.github.io. Plain HTML, CSS and JavaScript: no framework, no build step.

## Run it locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Use a local server rather than opening `index.html` directly, so links like `/resume.pdf` resolve.

## Files

| file | what it does |
|---|---|
| `index.html` | Every page: the homepage sections, the "All projects" list and each project's detail page |
| `css/style.css` | All styles. Colors and fonts are CSS variables at the top (green with slate blue accents) |
| `js/main.js` | Routing, work tabs, scroll-spy, breadcrumbs and previous/next, the cat dialog, the cursor dot |
| `js/home.js` | Split-flap board, About photo flip, sticky notes |
| `portrait.webp` / `portrait.jpg` | Portrait (600 px WebP with JPEG fallback). `img.jpeg` is the unused 400 KB original |
| `cat.gif` | The cat in the easter-egg dialog |
| `design/` | Design-tool exports used as the spec. Ignored by git, so never published |

## Page addresses

The homepage is one scrolling page: `#top`, `#work`, `#about`, `#contact`, `#guestbook`.

- **Work tabs** have shareable addresses: `#work-inference`, `#work-systems`, `#work-agents`, `#work-ml`. Choosing a tab updates the address without adding a browser history entry.
- **All projects:** `#projects`.
- **Detail pages:** `#project-<name>`, for example `#project-flowride`. Opening one adds a history entry, so the browser's back button works. The page's "← Back" link returns to the tab the visitor came from and puts focus back on that project's card.
- **Old addresses** redirect: `#skills` → `#work`, `#research` → `#project-moe-inference`.

## Adding or moving a project

1. **Tab card:** add an `<article class="work-card">` to the right tab panel in `index.html`. Link it to its detail page with `href="#project-<name>"`.
2. **All projects:** add a row to the `#projects` list. The order of this list sets the previous/next order and the breadcrumb area (`data-area`).
3. **Detail page:** copy an existing `<section class="view" hidden id="project-…">`. The breadcrumb and previous/next links fill in automatically.
4. **Area note count:** update the "N projects" number on that area's note under "Jump to an area".

## Things to fill in

- **`resume.pdf`:** add it to the repo root. Every Résumé link points to `/resume.pdf` and will 404 until then (search for `TODO(resume)`).
- **About photos:** slots 2 and 3 in the photo stack are placeholders (`TODO(photos)`). Replace each placeholder `<div class="photo-slot photo-placeholder">` with a `<picture>` like slot 1.

## Accessibility and motion

- **Keyboard:** every control is a real `<a>` or `<button>` with a visible focus ring. The work tabs use tab roles; arrow keys, Home and End move between them, and the focus ring is drawn inside the clipped tab shape.
- **Reduced motion** (`prefers-reduced-motion`) turns off the hover lifts, board flips, photo turn, pop-ins, page fades and the cursor dot.
- **Cursor dot:** only appears for a mouse (`pointer: fine`), never on touch screens.
- **Sticky notes:** kept in memory only, limited to 40 characters, and always inserted as plain text.

## Before publishing: Safari and Firefox checklist

Chrome is tested headless at 1280, 1024, 768, 390 and 320 px. Check these in Safari and Firefox:

- [ ] The header stays at the top and blurs what scrolls under it (Safari uses `-webkit-backdrop-filter`)
- [ ] Scrolling highlights Work, About and Contact in turn
- [ ] "Jump to an area" notes open Work on the right tab, and the address changes to `#work-…`
- [ ] Arrow keys move between tabs, and the focus ring shows inside the tab
- [ ] Open a project, press "← Back" and the browser back button: both return to the card
- [ ] The split-flap board and photo flip animate, and stop with Reduce motion on
- [ ] Cursor dot follows the mouse and grows over links, and is absent on an iPhone
- [ ] Cat sticker opens the dialog; Esc closes it and focus returns to the cat
- [ ] On a phone: no sideways scrolling, and the header fits on one line
