/**
 * Generic scroll reveal: any element with data-motion="reveal" fades in and
 * moves up when it enters the viewport. Children with data-motion-item are
 * staggered. The initial state is set by JS only: without JS (or with reduced
 * motion) the content is simply visible.
 *
 * - Opacity only, not visibility: hidden links must stay reachable with the
 *   keyboard (focus scrolls to them and starts the reveal).
 * - Only the reveal's own items: items of a nested reveal belong to that
 *   one. Two tweens on the same element leave it stuck at the hidden state.
 * - Elements not rendered at start (closed tabs, collapsed panels) are not
 *   animated: they must show at once when the visitor opens them.
 * - Started by IntersectionObserver (lib/in-view.js), not by ScrollTrigger.
 */
import { inView } from './in-view.js';

const isRendered = (el) => el.getClientRects().length > 0;

export default function reveal({ context, gsap, once, tokens }) {
  once('trama-reveal', '[data-motion="reveal"]', context).forEach((el) => {
    if (!isRendered(el)) return;
    const items = [...el.querySelectorAll('[data-motion-item]')].filter(
      (item) => item.parentElement.closest('[data-motion="reveal"]') === el,
    );
    const targets = items.length ? items : [el];
    gsap.set(targets, { opacity: 0, y: tokens.distance });
    inView([el], () =>
      gsap.to(targets, {
        opacity: 1,
        y: 0,
        stagger: items.length ? 0.08 : 0,
        clearProps: 'opacity,transform',
      }),
    );
  });
}
