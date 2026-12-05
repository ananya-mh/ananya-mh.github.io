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
| `js/main.js` | Routing, project tabs, scroll-spy, breadcrumbs, clickable project cards, the cat dialog, the cursor dot |
| `js/home.js` | About polaroid stack, click-to-copy email address, sticky notes |
| `js/cat.js` | Tucks the peeking cat in behind the cards (see below) |
| `portrait.webp` / `portrait.jpg` | Portrait (600 px WebP with JPEG fallback). `img.jpeg` is the unused 400 KB original |
| `assets/about/` | The four About polaroids: 400×480 crops (WebP + JPEG) of the original photos in `assets/` |
| `assets/binder-clip.png` | The binder clip on the name card (a trimmed, display-size copy of `assets/clip.png`) |
| `assets/cat-peek.jpg` | The black cat on the pinboard (a trimmed drawing; white is removed with `mix-blend-mode: multiply`) |
| `cat.gif` | The cat in the easter-egg dialog |
| `design/` | Design-tool exports used as the spec. Ignored by git, so never published |

## Page addresses

The homepage is one scrolling page: `#top` (the pinboard), `#about`, `#work` (Projects), `#experience`, `#contact`, `#guestbook`.

- **Project tabs** have shareable addresses: `#work-ai-infrastructure` (the default), `#work-backend-systems`, `#work-agents-rag`, `#work-applied-ml`. The tabs are filters over one list of cards (three per tab): each card's `data-tags` names the tabs that show it, and a card can be in more than one. "All projects" under the grid lists every project, including ones in no tab. Choosing a tab updates the address without adding a browser history entry.
- **Logo:** the computer-screen logo at the top left of the header links to the top of the homepage from every page.
- **All projects:** `#projects`.
- **Detail pages:** `#project-<name>`, for example `#project-flowride`. Opening one adds a history entry, so the browser's back button works. The page's "← Back" link returns to the tab the visitor came from and puts focus back on that project's card.
- **Old addresses** redirect: `#skills` and `#work-all` → `#work`, `#research` → `#project-moe-inference`, and the old tab addresses `#work-inference`, `#work-systems`, `#work-agents`, `#work-ml` → the renamed tabs.

## Adding or moving a project

1. **Projects card:** add an `<article class="work-card" data-project="<key>" data-tags="…">` to the grid in `#work-panel`. `data-tags` lists its tabs, any of `ai-infrastructure`, `backend-systems`, `agents-rag`, `applied-ml`; the first one is its breadcrumb. Each tab shows its cards in the grid's order, and the numbers are redone automatically. Link it to its detail page with `href="#project-<name>"`. Leave the card out for a project that belongs in no tab.
2. **All projects:** add a row to the `#projects` list with the same `data-project` key. Its area label, filter and breadcrumb come from the card's tags (no card: "More").
3. **Detail page:** copy an existing `<section class="view" hidden id="project-…">`. The breadcrumb fills in automatically.

## Things to fill in

- **`resume.pdf`:** add it to the repo root. Every Resume link points to `/resume.pdf` and will 404 until then (search for `TODO(resume)`).

## The cat

`js/cat.js` places the `#catTrigger` button (it opens the cat dialog). The drawing is cut off on its left and bottom, so those edges are hidden behind cards:

- **1240px and up**, where the polaroid tucks under the name card: it peeks out of the name card's right side, its bottom edge just behind the polaroid's top edge. The polaroid's left tape strip is hidden there so it doesn't cross the cat's eyes.
- **Narrower:** it peeks over the education card's top-left corner.

It re-places itself on resize. The cat's height is `--cat-h` in `css/style.css`.

## Accessibility and motion

- **Keyboard:** every control is a real `<a>` or `<button>` with a visible focus ring. The project tabs use tab roles; arrow keys, Home and End move between them, and the focus ring is drawn inside the clipped tab shape.
- **Reduced motion** (`prefers-reduced-motion`) turns off the hover lifts, the About stack's easing, pop-ins, page fades and the cursor dot.
- **Cursor dot:** only appears for a mouse (`pointer: fine`), never on touch screens.
- **Sticky notes:** kept in memory only, limited to 40 characters, and always inserted as plain text.
- **Copy email** (top-right card): the address is a `<button>` that copies it with `navigator.clipboard.writeText`, shows "Copied ✓" for 2 seconds and announces it. If copying isn't allowed, it falls back to `document.execCommand('copy')`, and failing that leaves the address selected and announces how to copy it.

## Before publishing: Safari and Firefox checklist

Chrome is tested headless at 1280, 1024, 768, 390 and 320 px. Check these in Safari and Firefox:

- [ ] The header stays at the top and blurs what scrolls under it (Safari uses `-webkit-backdrop-filter`)
- [ ] Scrolling highlights Experience, Projects, About and Contact in turn
- [ ] Project tabs filter the grid, and the address changes to `#work-…`
- [ ] The logo goes to the top of the homepage, including from a project page
- [ ] Clicking the email address in the top-right card copies it and shows "Copied ✓" for 2 seconds (Safari asks for clipboard permission the first time on some versions)
- [ ] Arrow keys move between tabs, and the focus ring shows inside the tab
- [ ] Open a project, press "← Back" and the browser back button: both return to the card
- [ ] Clicking the About photo stack moves the top polaroid to the back with an ease (instant with Reduce motion on)
- [ ] Cursor dot follows the mouse and grows over links, and is absent on an iPhone
- [ ] The cat peeks out between the name card and the polaroid with no white box around it (`mix-blend-mode`), and on narrow windows over the education card
- [ ] The cat opens the dialog; Esc closes it and focus returns to the cat
- [ ] On a phone: no sideways scrolling; the header has the logo and Resume on the first row and the nav on the second
