/** Small animation helpers shared by the views. */

export const prefersReducedMotion = () =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Tweens a number with an ease-out curve.
 * @returns {() => void} cancel function
 */
export function tweenNumber({ from, to, duration = 420, onUpdate }) {
  const start = performance.now();
  const ease = (t) => 1 - (1 - t) ** 3;
  let raf = 0;
  const frame = (now) => {
    const t = Math.min(1, (now - start) / duration);
    onUpdate(from + (to - from) * ease(t), t === 1);
    if (t < 1) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

/** Re-triggers a one-shot CSS animation bound to `className`. */
export function replayAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth; // force reflow so the animation restarts
  element.classList.add(className);
}
