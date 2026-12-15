/**
 * Entry of the `motion` library: public pages only, never in Canvas.
 *
 * ThemeHooks attaches it only outside Canvas routes; this file is the second
 * barrier (iframe check) and respects prefers-reduced-motion.
 *
 * Component animations live in components/<name>/<name>.motion.js and export
 * a default function ({ context, gsap, ScrollTrigger, once, tokens, eases }).
 * For a page transition after an exit animation, import
 * navigateWithTransition from src/js/lib/view-transition.js.
 */
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import '../css/view-transition.css';
import { isEditor } from './lib/is-editor.js';
import { prefersReducedMotion } from './lib/reduced-motion.js';
import { motionTokens } from './lib/motion-tokens.js';
import reveal from './lib/reveal.js';
import anchorScroll from './lib/anchor-scroll.js';
import { initViewTransitions } from './lib/view-transition.js';

const animations = import.meta.glob('../../components/**/*.motion.js', {
  eager: true,
  import: 'default',
});

// Same curves as the --ease-* tokens (src/tokens/motion.css).
const EASES = {
  out: '0.2,0.8,0.2,1',
  io: '0.7,0,0.2,1',
  spring: '0.3,1.6,0.5,1',
};

((Drupal, once) => {
  if (isEditor() || prefersReducedMotion()) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger, CustomEase);
  const eases = Object.fromEntries(
    Object.entries(EASES).map(([name, curve]) => [name, CustomEase.create(`trama-${name}`, curve)]),
  );
  const tokens = motionTokens();
  gsap.defaults({ duration: tokens.slow, ease: 'expo.out' });

  const lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  // Links to the anchors of the page glide to them.
  anchorScroll(lenis);

  Drupal.trama = { ...(Drupal.trama || {}), gsap, ScrollTrigger, lenis, eases };

  let first = true;
  Drupal.behaviors.tramaMotion = {
    attach(context) {
      const api = { context, gsap, ScrollTrigger, once, tokens, eases };
      reveal(api);
      Object.values(animations).forEach((animate) => {
        if (typeof animate === 'function') {
          animate(api);
        }
      });
      // After the first attach the entrance elements are hidden: the fade
      // of a page transition can start.
      if (first) {
        first = false;
        initViewTransitions();
      }
    },
  };
})(Drupal, once);
