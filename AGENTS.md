# Agent guidance — Trama theme

Read `README.md` first. Rules that MUST hold in this theme (and in themes generated from it):

- Design values live only in `src/tokens/`. Templates and components use semantic tokens (`bg-surface`, `text-heading`, `px-gutter`, `type-h2`…), never raw colors or repeated magic numbers.
- Typography: element/role mapping is in `src/css/base/typography.css` (role utilities) and `elements.css`. Do not style headings anywhere else.
- Components (SDC, Canvas):
  - every prop and slot has a `title`;
  - required props have `examples`;
  - variants use `html_cva()` with class names written in full;
  - NEVER pass render arrays or markup to string props.
- Component JS files: `<name>.behavior.js` (always loaded) or `<name>.motion.js` (public pages only). NEVER `<name>.js`, which core loads raw.
- JS: vanilla ES modules, `Drupal.behaviors` + `once()`, `data-*` selectors, no jQuery, libraries from npm only.
- Translatable JS strings: `Drupal.t('literal')` / `Drupal.formatPlural(n, '…', '…')` with plain string literals, never template literals with `${…}`; placeholders go in the args object. The build keeps them readable by Drupal (`vite.drupal-strings.js`).
- Breakpoints: values only in `src/tokens/breakpoints.css`. In CSS use `@variant md { … }` / `max-md`, never a width in `@media`; in JS import from `src/js/lib/breakpoints.js`.
- Page transitions: only `navigateWithTransition(url)` (`src/js/lib/view-transition.js`); no AJAX navigation (Barba, Swup…).
- `motion` library: NEVER in the info file `libraries` key. It is attached by `ThemeHooks::pageAttachmentsAlter()` on non-`canvas.*` routes.
- Templates:
  - override only to change structure;
  - styling only → `src/css/drupal/`; data or classes only → preprocess in `ThemeHooks`;
  - keep core accessibility (skip link, `aria-current`, labelled `<nav>`, message roles);
  - `html.html.twig` MUST keep `page_top`, `page_bottom` and the four placeholders.
- In this starterkit: no brand, no project-specific strings; UI strings in English with `|t`. Always write `trama:` / `Drupal\trama\`, which the generator rewrites.
- After changes: `npm run build` must pass; PHPCS (Drupal, DrupalPractice) must be clean; check `/admin/appearance/component/status`.
