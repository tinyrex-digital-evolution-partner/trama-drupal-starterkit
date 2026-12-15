/**
 * Smooth scroll to the anchors of the same page, with Lenis.
 *
 * Every link to "#id" of the current page glides to its target instead of
 * jumping (page index, "back to top", the skip link…). The address gets the
 * hash (back returns to the previous one) and the target takes the focus
 * without a second scroll, so keyboard and screen reader users continue
 * from there.
 *
 * Left to the browser: modified clicks (new tab), links that another
 * handler already took (defaultPrevented: tabs, accordions, dialogs), links
 * inside an open dialog or while Lenis is stopped, targets that do not
 * exist. Lenis exists only outside Canvas and without
 * prefers-reduced-motion (motion.js): there the jump stays native.
 *
 * The landing point follows scroll-margin on the target, as a native jump.
 */

// Long enough to see the page passing by; Lenis' default curve.
const DURATION = 1.2;

const focusTarget = (target) => {
  if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) {
    target.setAttribute('tabindex', '-1');
  }
  target.focus({ preventScroll: true });
};

export default function anchorScroll(lenis) {
  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      lenis.isStopped
    ) {
      return;
    }
    const link = event.target.closest('a[href*="#"]');
    if (!link || (link.target && link.target !== '_self') || link.closest('dialog[open]')) {
      return;
    }
    const url = new URL(link.href, window.location.href);
    const here = window.location;
    if (
      !url.hash ||
      url.origin !== here.origin ||
      url.pathname !== here.pathname ||
      url.search !== here.search
    ) {
      return;
    }
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;

    event.preventDefault();
    if (here.hash !== url.hash) window.history.pushState(null, '', url.hash);
    focusTarget(target);
    lenis.scrollTo(target, { duration: DURATION });
  });
}
