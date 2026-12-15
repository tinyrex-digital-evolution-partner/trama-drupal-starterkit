/**
 * Reads the --motion-* tokens (src/tokens/motion.css) for GSAP, in seconds.
 */
const seconds = (value) => {
  const v = value.trim();
  if (v.endsWith('ms')) return parseFloat(v) / 1000;
  if (v.endsWith('s')) return parseFloat(v);
  return 0;
};

export const motionTokens = () => {
  const style = getComputedStyle(document.documentElement);
  return {
    fast: seconds(style.getPropertyValue('--motion-duration-fast')),
    base: seconds(style.getPropertyValue('--motion-duration-base')),
    medium: seconds(style.getPropertyValue('--motion-duration-medium')),
    slow: seconds(style.getPropertyValue('--motion-duration-slow')),
    distance: style.getPropertyValue('--motion-distance').trim() || '2rem',
  };
};
