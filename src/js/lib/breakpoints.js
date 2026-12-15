/**
 * Media queries of the theme breakpoints, for matchMedia.
 * Same values as src/tokens/breakpoints.css: CSS cannot export them to JS
 * without a computed style read, so they are repeated here, only here.
 *
 * Usage: window.matchMedia(DESKTOP).matches
 */

/** Desktop layout (md, 992px). Below it: the phone layout. */
export const DESKTOP = '(min-width: 62rem)';

/** Desktop with a pointer that hovers (hover effects). */
export const DESKTOP_HOVER = `${DESKTOP} and (hover: hover)`;

/** Wide screens (lg, 1280px). */
export const WIDE = '(min-width: 80rem)';
