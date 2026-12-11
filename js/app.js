/**
 * Composition root + presenter.
 *
 *   Stores (Observer)  ──►  MarksApp (presenter: builds view models)  ──►  passive views
 *   settings / draft / history          ▲                                     │
 *                                       └──────────── user intents ◄──────────┘
 */
import { Store } from './core/store.js';
import { ROUNDING_MODES, computeGrade, formatMark } from './core/grading.js';
import { appearanceFor, moodFor, pickOne } from './core/moods.js';
import {
  DEFAULT_SETTINGS,
  MAX_HISTORY,
  normalizeDraft,
  normalizeHistory,
  normalizeSettings,
} from './core/settings.js';
import { Confetti } from './ui/confetti.js';
import { HeroView } from './ui/hero-view.js';
import { HistoryView } from './ui/history-view.js';
import { InputsView } from './ui/inputs-view.js';
import { SettingsView } from './ui/settings-view.js';
import { ThemeController } from './ui/theme.js';
import { setupInstallHint } from './ui/install-hint.js';
import { unionJackSvg } from './ui/stickers.js';

const makeId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

class MarksApp {
  #settings = new Store('marks.settings.v1', DEFAULT_SETTINGS, { normalize: normalizeSettings });
  #draft = new Store('marks.draft.v1', { score: '', outOf: '' }, { normalize: normalizeDraft });
  #history = new Store('marks.history.v1', { entries: [] }, { normalize: normalizeHistory });

  #theme = new ThemeController(document);
  #confetti = new Confetti(document.getElementById('confetti'));
  #hero = new HeroView(document);
  #inputs;
  #historyView;
  #settingsView;

  #grade = null;
  #moodId = null;
  /** Result the current phrase was drawn for; a new result draws a new phrase. */
  #phraseKey = null;
  #phrase = { title: '', quip: '' };

  constructor() {
    this.#inputs = new InputsView(document, {
      onInput: (draft) => this.#draft.update(draft),
      onSubmit: () => this.#saveCopy(),
    });
    this.#historyView = new HistoryView(document, {
      onRemove: (id) => this.#history.update((s) => ({ entries: s.entries.filter((e) => e.id !== id) })),
      onClear: () => this.#history.update({ entries: [] }),
    });
    this.#settingsView = new SettingsView(document, {
      onChange: (patch) => this.#settings.update(patch),
      onReset: () => this.#settings.update(DEFAULT_SETTINGS),
    });
  }

  start() {
    document.getElementById('brandFlag').innerHTML = unionJackSvg();
    document.getElementById('resultTarget').addEventListener('click', () => this.#settingsView.open());

    this.#draft.subscribe(() => this.#renderGrade());
    this.#history.subscribe(() => this.#renderHistory());
    this.#settings.subscribe((settings) => {
      this.#settingsView.render(settings);
      this.#renderGrade();
      this.#renderHistory();
    });

    this.#inputs.setValues(this.#draft.state);
    this.#settingsView.render(this.#settings.state);
    this.#renderGrade();
    this.#renderHistory();
    setupInstallHint(document);
  }

  get #format() {
    const { separator } = this.#settings.state;
    return (n) => formatMark(n, { separator });
  }

  #renderGrade() {
    const settings = this.#settings.state;
    const { score, outOf } = this.#draft.state;
    const grade = computeGrade({
      score,
      outOf,
      target: settings.target,
      rounding: { mode: settings.roundingMode, step: settings.step },
    });
    const mood = moodFor(grade?.ratio);
    const appearance = appearanceFor(grade?.ratio);
    const format = this.#format;

    if (mood.id !== this.#moodId) {
      const isFirstRender = this.#moodId === null;
      this.#moodId = mood.id;
      if (!isFirstRender && mood.celebrate) this.#celebrate();
    }
    this.#drawPhrase(mood, grade);
    this.#grade = grade;

    this.#theme.apply(appearance);
    this.#hero.render({
      value: grade?.value ?? NaN,
      format,
      targetText: format(settings.target),
      mood,
      title: this.#phrase.title,
      quip: this.#phrase.quip,
      appearance,
      meta: describeGrade(grade, settings, format),
      animate: settings.funMode,
    });
    this.#inputs.setCanSave(grade !== null);
  }

  /** New random title + quip whenever the displayed result (or the mood) changes. */
  #drawPhrase(mood, grade) {
    const key = `${mood.id}:${grade?.value ?? ''}`;
    if (key === this.#phraseKey) return;
    this.#phraseKey = key;
    this.#phrase = {
      title: pickOne(mood.titles, this.#phrase.title),
      quip: pickOne(mood.quips, this.#phrase.quip),
    };
  }

  #renderHistory() {
    this.#historyView.render({
      entries: this.#history.state.entries,
      format: this.#format,
      target: this.#settings.state.target,
    });
  }

  #saveCopy() {
    const grade = this.#grade;
    if (!grade) return;

    const entry = {
      id: makeId(),
      score: grade.score,
      outOf: grade.outOf,
      target: grade.target,
      value: grade.value,
      at: Date.now(),
    };
    this.#history.update((s) => ({ entries: [entry, ...s.entries].slice(0, MAX_HISTORY) }));
    navigator.vibrate?.(12);

    // "Out of" stays: she is marking a pile of copies of the same test.
    this.#inputs.clearScore();
    this.#draft.update({ score: '' });
  }

  #celebrate() {
    if (this.#settings.state.funMode) this.#confetti.burst({ origin: this.#hero.dogCenter });
  }
}

/** Small explanatory line under the result. */
function describeGrade(grade, settings, format) {
  if (!grade) return 'Pop in a score and the total — I’ll do the maths.';
  if (grade.isOverflow) {
    return `Heads up: ${format(grade.score)} is more than ${format(grade.outOf)}. Bonus points?`;
  }
  const mode = ROUNDING_MODES[settings.roundingMode];
  if (!mode.toSteps) return `Exact result, no rounding: ${format(grade.raw)}`;
  if (grade.isExact) return 'Spot on — no rounding needed.';
  return `Exact ${format(grade.raw)} · rounded ${mode.summary} ${format(settings.step)}`;
}

new MarksApp().start();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    /* offline support is a bonus, never a blocker */
  });
}
