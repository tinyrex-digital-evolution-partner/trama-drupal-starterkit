# Trama

Starterkit theme for **Drupal CMS 2 / Drupal 11.4+ and Drupal Canvas**.

Trama is not meant to be used as is: generate your own theme from it, then customize the copy.

- **Single-Directory Components** ready for Canvas: `button`, `link`, `heading`, `text`, `image`, `icon`, `badge`, `divider`, `container`, `section`, `grid`, and `card` (a composed example).
- **Design tokens** in one folder (`src/tokens/`): colors, typography, spacing, breakpoints, effects, motion.
- **Typography roles** (`type-display`, `type-h1`…`type-h6`, `type-lead`, `type-body`, `type-small`, `type-caption`, `type-eyebrow`). Each role sets family, fluid size, line height, letter spacing, weight and width (variable fonts). The same roles style the site and CKEditor.
- **Breakpoints** 576 / 992 / 1280 / 1440 / 1920: below 992px the phone layout, from 992px the desktop one.
- **Tailwind CSS v4 + Vite** in build/watch mode. There is no dev server: the asset files have fixed names, so `*.libraries.yml` points straight at them.
- **24 templates** for everything visitors see: layout, error pages, menus, language switcher, breadcrumb, pager, node, teaser → card, fields, media, views, forms, messages.
- **Animations** with GSAP + ScrollTrigger + Lenis: scroll reveals, smooth scroll to anchors, page transitions on request (View Transitions). They run only on the public site, never inside Canvas, and respect `prefers-reduced-motion`.
- **Translatable JS**: `Drupal.t()` strings survive the minified build, so Drupal finds and translates them.
- **WebP and SVG**:
  - responsive WebP `srcset` comes from Canvas (`canvas:image`);
  - icons are inline SVG through the core Icon API (`trama.icons.yml`).
- No jQuery, no theme settings UI: the theme is configured in code.

## Requirements

- Drupal core **^11.4**. `html_cva()` is part of core since 11.4, so the contrib `cva` module is not needed.
- Drupal Canvas (`canvas` module).
- Node.js **22.12+**, only to build the assets.

## Generate your theme

Trama is only needed while generating. Clone it into the site, generate your theme, then remove the clone: the generated theme is independent.

```bash
# 1. Clone a tagged release into the site (from the project root).
git clone --branch 1.1.0 --depth 1 https://github.com/tinyrex-digital-evolution-partner/trama-drupal-starterkit.git web/themes/custom/trama

# 2. Build Trama once: the generator needs node_modules/ and dist/ to exist.
(cd web/themes/custom/trama && npm install && npm run build)

# 3. Generate (path relative to web/).
vendor/bin/dr generate-theme mytheme --name="My theme" --starterkit=trama --path=themes/custom

# 4. Remove the clone, then build and enable the new theme.
rm -rf web/themes/custom/trama
(cd web/themes/custom/mytheme && npm install && npm run build)
drush theme:enable mytheme && drush config:set system.theme default mytheme -y && drush cr
```

With DDEV, prefix the commands with `ddev exec` (the generator runs inside the container). With Mutagen, `ddev mutagen sync` makes the generated files appear on the host.

## Updating a generated theme

Generated themes do not receive Trama updates automatically. Compare `generator: trama:<version>` in your info file with [CHANGELOG.md](CHANGELOG.md) and port the changes you need by hand. Improvements made in a generated theme that are generic belong in Trama: open a pull request here.

The generator renames everything: `trama` becomes `mytheme` in file names, the PHP namespace, component includes (`mytheme:button`), the library names and the icon pack. It also removes `hidden: true` and records the source as `generator: trama:1.1.0`.

## Develop

| Command | What it does |
|---|---|
| `npm run dev` | `vite build --watch`: rebuilds on change; reload the page to see it |
| `npm run build` | Production build into `dist/` |
| `npm run format` | Prettier (Twig + Tailwind class sorting) |

Built files have fixed names:
- `dist/main.css` and `dist/main.js` → `global` library;
- `dist/motion.css` and `dist/motion.js` → `motion` library;
- `dist/ckeditor.css` → CKEditor 5.

## Structure

```
src/tokens/        design tokens (the only place for design values)
src/fonts/         self-hosted fonts (@font-face), imported by main.css and ckeditor.css
src/css/base/      typography roles, elements, .rich-text, media
src/css/drupal/    styles for Drupal markup not owned by templates (forms, messages…)
src/js/main.js     global entry: CSS + components/**/<name>.behavior.js
src/js/motion.js   motion entry: GSAP/Lenis + components/**/<name>.motion.js
src/Hook/          OOP hooks (ThemeHooks)
components/        SDC components
templates/         Drupal template overrides
icons/             SVG icon pack
```

## Conventions

- **Tokens.** Components and templates use semantic tokens only (`bg-surface`, `text-heading`, `px-gutter`). To rebrand, edit `src/tokens/`.
- **Component JavaScript.**
  - Name the file `<name>.behavior.js`, **never** `<name>.js`: core SDC auto-loads `<name>.js` raw, outside Vite.
  - Write a `Drupal.behaviors` entry with `once()`, and select elements with `data-*` attributes.
- **Animations.**
  - `<name>.motion.js` exports a default function `({ context, gsap, ScrollTrigger, once, tokens })`.
  - `data-motion="reveal"` gives a ready-made scroll reveal.
  - Content stays visible without JS.
- **Motion never in Canvas.**
  - The `motion` library is attached by `ThemeHooks` on non-`canvas.*` routes only.
  - Never add it to the info file's `libraries`: Canvas copies those into its preview iframes.
- **Templates.** Copy a core template only to change its structure:
  - for styling only, write CSS in `src/css/drupal/`;
  - for data or classes only, add a preprocess in `ThemeHooks`.
- **Node → component.** `node--teaser.html.twig` shows how to map a node to a component. Copy it per content type.
- **Fonts.**
  - Self-hosted: put the `woff2` files in `src/fonts/` and declare them in `fonts.css`.
  - External: use the `fonts` library example in `trama.libraries.yml`.
  - Preload and preconnect go in the info file under `trama.fonts`.

## License

GPL-2.0-or-later. GSAP and Lenis are npm dependencies with their own licenses: they are installed by `npm install` and bundled into `dist/` at build time, not shipped in this repository.
