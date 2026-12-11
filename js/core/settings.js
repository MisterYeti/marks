import { ROUNDING_MODES, STEP_OPTIONS } from './grading.js';

/** Must match the keys of DOG_SKINS in ui/stickers.js (checked by the tests). */
export const DOG_SKIN_OPTIONS = Object.freeze(['vera', 'classic']);

export const DEFAULT_SETTINGS = Object.freeze({
  dogSkin: 'vera',
  roundingMode: 'nearest',
  step: 0.5,
  target: 20,
  separator: ',',
  funMode: true,
});

const MAX_TARGET = 1000;

/** Guards against stale / corrupted values coming from localStorage. */
export function normalizeSettings(raw) {
  const step = Number(raw.step);
  const target = Number(raw.target);
  return {
    dogSkin: DOG_SKIN_OPTIONS.includes(raw.dogSkin) ? raw.dogSkin : DEFAULT_SETTINGS.dogSkin,
    roundingMode: Object.hasOwn(ROUNDING_MODES, raw.roundingMode)
      ? raw.roundingMode
      : DEFAULT_SETTINGS.roundingMode,
    step: STEP_OPTIONS.includes(step) ? step : DEFAULT_SETTINGS.step,
    target: target > 0 && target <= MAX_TARGET ? target : DEFAULT_SETTINGS.target,
    separator: raw.separator === '.' ? '.' : ',',
    funMode: typeof raw.funMode === 'boolean' ? raw.funMode : DEFAULT_SETTINGS.funMode,
  };
}

export const MAX_HISTORY = 300;

const isEntry = (e) =>
  e && typeof e.id === 'string' && ['score', 'outOf', 'target', 'value'].every((k) => Number.isFinite(e[k]));

export function normalizeHistory(raw) {
  const entries = Array.isArray(raw.entries) ? raw.entries.filter(isEntry).slice(0, MAX_HISTORY) : [];
  return { entries };
}

export function normalizeDraft(raw) {
  const asText = (v) => (typeof v === 'string' ? v.slice(0, 12) : '');
  return { score: asText(raw.score), outOf: asText(raw.outOf) };
}
