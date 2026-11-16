# Changelog

All notable changes to Trama. Generated themes record their source version in `generator: trama:<version>`; use this file to port fixes to them.

## 1.0.0 — 2026-11-16

First release.

- Starterkit for Drupal 11.4+ and Canvas, generated with `vendor/bin/dr generate-theme --starterkit=trama`.
- Design tokens in `src/tokens/` (colors, typography roles, spacing, breakpoints, effects, motion).
- Tailwind CSS v4 + Vite in build/watch mode, with fixed output names.
- 12 SDC components: button, link, heading, text, image, icon, badge, divider, container, section, grid, card.
- 24 templates: layout, 4xx, maintenance, blocks, menus, language switcher, breadcrumb, pager, local tasks, page title, node, teaser → card, taxonomy term, field, media, views, form element, submit → button, status messages.
- `motion` library (GSAP, ScrollTrigger, Lenis): public pages only, never in Canvas, honors reduced motion.
- Icon pack (16 SVG icons) through the core Icon API.
