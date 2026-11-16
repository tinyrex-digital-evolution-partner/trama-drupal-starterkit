/**
 * TRUE when the user asked the OS to reduce motion.
 */
export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
