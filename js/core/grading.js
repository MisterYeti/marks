/**
 * Grading maths — pure functions, no DOM.
 * Runs in the browser and in Node (`node --test`).
 */

const EPSILON = 1e-9;

/**
 * Rounding strategies (Strategy pattern).
 * `toSteps` maps a quotient (value / step) to an integer number of steps.
 * A strategy without `toSteps` keeps the exact value.
 */
export const ROUNDING_MODES = Object.freeze({
  nearest: Object.freeze({
    label: 'To the nearest',
    summary: 'to the nearest',
    toSteps: (q) => Math.floor(q + 0.5 + EPSILON),
  }),
  up: Object.freeze({
    label: 'Always up',
    summary: 'up to the next',
    toSteps: (q) => Math.ceil(q - EPSILON),
  }),
  down: Object.freeze({
    label: 'Always down',
    summary: 'down to the previous',
    toSteps: (q) => Math.floor(q + EPSILON),
  }),
  none: Object.freeze({
    label: 'No rounding (exact)',
    summary: '',
    toSteps: null,
  }),
});

export const STEP_OPTIONS = Object.freeze([0.1, 0.25, 0.5, 1]);

const MARK_PATTERN = /^(\d+([.]\d*)?|[.]\d+)$/;

/** Number of decimals of a step, e.g. 0.25 → 2. */
export function decimalsOf(n) {
  const [, decimals = ''] = String(n).split('.');
  return decimals.length;
}

/**
 * Parses a user-typed mark. Accepts "12", "12.5", "12,5", "12," (while typing).
 * Returns NaN for anything else (empty, negative, letters…).
 */
export function parseMark(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
  const text = String(raw ?? '').trim().replace(',', '.');
  return MARK_PATTERN.test(text) ? Number(text) : NaN;
}

/** Rounds `value` to a multiple of `step` using the given strategy. */
export function roundToStep(value, { mode = 'nearest', step = 0.5 } = {}) {
  const strategy = ROUNDING_MODES[mode] ?? ROUNDING_MODES.nearest;
  if (!strategy.toSteps || !(step > 0)) return value;
  const rounded = strategy.toSteps(value / step) * step;
  return Number(rounded.toFixed(decimalsOf(step)));
}

/**
 * Cross-multiplication: score / outOf = x / target.
 * Returns null when inputs are incomplete or invalid.
 */
export function computeGrade({ score, outOf, target, rounding }) {
  const s = parseMark(score);
  const o = parseMark(outOf);
  const t = parseMark(target);
  if (![s, o, t].every(Number.isFinite) || o <= 0 || t <= 0) return null;

  const raw = (s * t) / o;
  const value = roundToStep(raw, rounding);
  return Object.freeze({
    score: s,
    outOf: o,
    target: t,
    raw,
    value,
    ratio: value / t,
    isExact: Math.abs(raw - value) < EPSILON,
    isOverflow: s > o,
  });
}

/** Formats a mark with up to `maxDecimals` decimals, trailing zeros stripped. */
export function formatMark(value, { separator = ',', maxDecimals = 2 } = {}) {
  if (!Number.isFinite(value)) return '–';
  const text = String(Number(value.toFixed(maxDecimals)));
  return separator === '.' ? text : text.replace('.', separator);
}
