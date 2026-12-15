/**
 * Page transitions on request: cross-document View Transitions.
 *
 * Both pages opt in with @view-transition (src/css/base/view-transition.css),
 * but only a navigation started by navigateWithTransition(url) keeps the
 * transition: every other one (links, back/forward, forms) skips it on
 * `pageswap`. Use it after a component's own exit animation, e.g. a tile
 * that grows to full screen before the next page fades in.
 *
 * The new page can be painted before the motion library has hidden its
 * entrance elements (reveal): the fade waits in CSS (animation-delay) and
 * is started here, at the first attach of the new page. Without this script
 * it starts on its own after the delay.
 *
 * No AJAX navigation (Barba, Swup…): Drupal behaviors, libraries and
 * assets expect full page loads.
 *
 * Browsers without support change page as before.
 */

let requested = false;

/** Navigates to `url` keeping the view transition. */
export function navigateWithTransition(url) {
  requested = true;
  window.location.assign(url);
}

/**
 * Starts the waiting animations of the transition (delay → 0). Calling it
 * again is harmless. Returns true when the animations exist.
 */
const start = () => {
  const animations = document.documentElement
    .getAnimations({ subtree: true })
    .filter((animation) => animation.effect?.pseudoElement?.startsWith('::view-transition'));
  animations
    .filter((animation) => animation.effect.getTiming().delay > 0)
    .forEach((animation) => {
      animation.effect.updateTiming({ delay: 0 });
      animation.currentTime = 0;
    });
  return animations.length > 0;
};

/** Called once by motion.js, after the first attach of the page. */
export function initViewTransitions() {
  // Back/forward cache: a restored page starts without a pending request.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) requested = false;
  });
  window.addEventListener('pageswap', (event) => {
    if (!requested) event.viewTransition?.skipTransition();
  });

  // Arrival. This runs at the end of the page: pagereveal may have fired
  // already, and the animations may not exist yet (ready not resolved).
  // Hence: the running transition, pagereveal if still to come, and every
  // frame until the animations are found (fallback, about 1s).
  const whenReady = (transition) => {
    transition?.ready.then(start).catch(() => {});
  };
  whenReady(document.activeViewTransition);
  window.addEventListener('pagereveal', (event) => whenReady(event.viewTransition));
  // Browsers that know activeViewTransition: no transition, nothing to poll.
  if ('activeViewTransition' in document && !document.activeViewTransition) return;
  let frames = 60;
  const poll = () => {
    if (start() || --frames <= 0) return;
    requestAnimationFrame(poll);
  };
  requestAnimationFrame(poll);
}
