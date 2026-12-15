# Changelog

All notable changes to Trama. Generated themes record their source version in `generator: trama:<version>`; use this file to port fixes to them.

## 1.1.0 — 2026-12-15

### Fixed
- `Drupal.t()` and `Drupal.formatPlural()` strings were not found by Drupal's translation parser in the built JS: the minifier renamed the `Drupal` parameter and wrote strings as template literals. `minify.mangle.reserved: ['Drupal']` in `vite.config.js` and the `vite.drupal-strings.js` plugin (rewrites those string arguments as double-quoted strings after minification). Port: copy `vite.drupal-strings.js`, add the plugin and the `minify` option to `vite.config.js`, rebuild.
- Chunks (dynamic imports) carry a hash in their name (`chunks/[name]-[hash].js`): they are loaded without Drupal's version query, so browsers kept an old chunk after a deploy.
- `reveal`: only the reveal's own `data-motion-item` children are animated (a nested reveal left its items stuck hidden); opacity instead of `autoAlpha`, so hidden links stay reachable with the keyboard; elements not rendered at start (closed tabs) are skipped; started by `IntersectionObserver` (`src/js/lib/in-view.js`) instead of ScrollTrigger `once` triggers, whose positions are wrong while the page grows and whose refresh could throw.
- `link` and `button` (auto width) keep their natural width in a flex column (`w-fit`) instead of stretching.
- Links, buttons and `summary` show the pointer cursor (Tailwind preflight gives buttons the default arrow).
- Form items shown by `#states` (inline `display: block`) keep their flex layout.

### Added
- Smooth scroll to same-page anchors with Lenis (`src/js/lib/anchor-scroll.js`): hash in the address, focus moved to the target; modified clicks, dialogs and handled links are left to the browser.
- Page transitions on request (`src/js/lib/view-transition.js`, `src/css/view-transition.css`): cross-document View Transitions, kept only for navigations started by `navigateWithTransition(url)`; the fade waits for the entrance animations of the new page. Part of the `motion` library, so never in Canvas.
- Easing tokens `--ease-out`, `--ease-io`, `--ease-spring` and `--motion-duration-medium`; the same curves as GSAP eases, passed to component animations as `eases` (and in `Drupal.trama.eases`).
- `src/js/lib/breakpoints.js`: the breakpoints as media queries for `matchMedia`, the only copy outside `src/tokens/breakpoints.css`.
- Font width per typography role (`--text-<role>--font-stretch`, applied by the `type-*` utilities; 100% by default) and the `type-caption` role.
- `layout-grid` utility (12 columns, gap `--spacing-grid`).
- Template suggestions for taxonomy terms per view mode (`taxonomy-term--VIEW-MODE`, `taxonomy-term--VOCABULARY--VIEW-MODE`), as for nodes.
- The page title block is not printed on the front page (`hidden` in `block.html.twig`), which opens with its own heading.

### Changed
- Breakpoints: 576 / 992 / 1280 / 1440 / 1920 (were 390 / 768 / 1024 / 1440 / 1920). `md` (992px) is the switch between the phone layout and the desktop one. In CSS use `@variant md` / `max-md`, never a width in `@media`. Port: `src/tokens/breakpoints.css`, `<theme>.breakpoints.yml`, the `sizes` of `card`.
- Removed the light/dark mechanism: no `data-theme` on `<html>`, no semantic tokens redefined on `[data-theme='dark']`, no `theme` prop on the Section component. One color scheme; areas with their own colors get dedicated semantic tokens. Port: delete the `[data-theme]` blocks from `src/tokens/colors.css`, the `theme` prop and its `data-theme` attribute from `section`, and the attribute in `html.html.twig`.

## 1.0.0 — 2026-11-16

First release.

- Starterkit for Drupal 11.4+ and Canvas, generated with `vendor/bin/dr generate-theme --starterkit=trama`.
- Design tokens in `src/tokens/` (colors, typography roles, spacing, breakpoints, effects, motion).
- Tailwind CSS v4 + Vite in build/watch mode, with fixed output names.
- 12 SDC components: button, link, heading, text, image, icon, badge, divider, container, section, grid, card.
- 24 templates: layout, 4xx, maintenance, blocks, menus, language switcher, breadcrumb, pager, local tasks, page title, node, teaser → card, taxonomy term, field, media, views, form element, submit → button, status messages.
- `motion` library (GSAP, ScrollTrigger, Lenis): public pages only, never in Canvas, honors reduced motion.
- Icon pack (16 SVG icons) through the core Icon API.
