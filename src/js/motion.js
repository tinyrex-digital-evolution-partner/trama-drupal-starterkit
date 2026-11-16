/**
 * Entry of the `motion` library: public pages only, never in Canvas.
 *
 * ThemeHooks attaches it only outside Canvas routes; this file is the second
 * barrier (iframe check) and respects prefers-reduced-motion.
 *
 * Component animations live in components/<name>/<name>.motion.js and export
 * a default function ({ context, gsap, ScrollTrigger, once, tokens }).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { isEditor } from './lib/is-editor.js';
import { prefersReducedMotion } from './lib/reduced-motion.js';
import { motionTokens } from './lib/motion-tokens.js';
import reveal from './lib/reveal.js';

const animations = import.meta.glob('../../components/**/*.motion.js', {
  eager: true,
  import: 'default',
});

((Drupal, once) => {
  if (isEditor() || prefersReducedMotion()) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const tokens = motionTokens();
  gsap.defaults({ duration: tokens.slow, ease: 'expo.out' });

  const lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  Drupal.trama = { ...(Drupal.trama || {}), gsap, ScrollTrigger, lenis };

  Drupal.behaviors.tramaMotion = {
    attach(context) {
      const api = { context, gsap, ScrollTrigger, once, tokens };
      reveal(api);
      Object.values(animations).forEach((animate) => {
        if (typeof animate === 'function') {
          animate(api);
        }
      });
    },
  };
})(Drupal, once);
