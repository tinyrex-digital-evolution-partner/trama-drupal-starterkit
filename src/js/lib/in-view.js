/**
 * Runs a callback once, when elements really enter the viewport.
 *
 * IntersectionObserver, not ScrollTrigger: positions cached by ScrollTrigger
 * are wrong while the page is still growing (lazy content, scroll restored
 * by a reload), and `once` triggers that kill themselves during a refresh
 * make ScrollTrigger.refresh() throw. ScrollTrigger stays for the animations
 * scrubbed over the scroll.
 *
 * The callback gets the elements that entered together, in the order they
 * were observed. Elements above the viewport after a reload wait until the
 * visitor scrolls up to them.
 */

// As soon as the top of the element passes 85% of the viewport.
export const DEFAULT_VIEW = { rootMargin: '0px 0px -15% 0px' };

export function inView(elements, callback, options = DEFAULT_VIEW) {
  const observer = new IntersectionObserver((entries) => {
    const entered = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
    if (!entered.length) return;
    entered.forEach((el) => observer.unobserve(el));
    callback(entered);
  }, options);
  elements.forEach((el) => observer.observe(el));
}
