# Changelog

All notable changes to Trama. Generated themes record their source version in `generator: trama:<version>`; use this file to port fixes to them.

## Unreleased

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
