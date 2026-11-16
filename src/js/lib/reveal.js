/**
 * Generic scroll reveal: any element with data-motion="reveal" fades in and
 * moves up when it enters the viewport. Children with data-motion-item are
 * staggered. The initial state is set by JS only: without JS (or with reduced
 * motion) the content is simply visible.
 */
export default function reveal({ context, gsap, once, tokens }) {
  once('trama-reveal', '[data-motion="reveal"]', context).forEach((el) => {
    const items = el.querySelectorAll('[data-motion-item]');
    const targets = items.length ? items : [el];
    gsap.from(targets, {
      autoAlpha: 0,
      y: tokens.distance,
      stagger: items.length ? 0.08 : 0,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });
}
