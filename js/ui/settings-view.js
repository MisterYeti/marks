import { ROUNDING_MODES, STEP_OPTIONS, formatMark, parseMark } from '../core/grading.js';
import { DOG_SKIN_OPTIONS } from '../core/settings.js';
import { DOG_SKINS } from './stickers.js';

/** Passive view for the settings bottom sheet (<dialog>). */
export class SettingsView {
  #dialog;
  #dog;
  #rounding;
  #step;
  #stepRow;
  #target;
  #separator;
  #fun;
  #current = null;

  /** @param {{ onChange: (patch: object) => void, onReset: () => void }} handlers */
  constructor(doc, { onChange, onReset }) {
    this.#dialog = doc.getElementById('settings');
    this.#dog = doc.getElementById('setDog');
    this.#rounding = doc.getElementById('setRounding');
    this.#step = doc.getElementById('setStep');
    this.#stepRow = doc.getElementById('stepRow');
    this.#target = doc.getElementById('setTarget');
    this.#separator = doc.getElementById('setSeparator');
    this.#fun = doc.getElementById('setFun');

    this.#dog.replaceChildren(...DOG_SKIN_OPTIONS.map((id) => new Option(DOG_SKINS[id].label, id)));
    this.#rounding.replaceChildren(
      ...Object.entries(ROUNDING_MODES).map(([value, mode]) => new Option(mode.label, value)),
    );

    doc.getElementById('openSettings').addEventListener('click', () => this.open());
    doc.getElementById('resetSettings').addEventListener('click', onReset);

    // Tap on the dimmed backdrop closes the sheet.
    this.#dialog.addEventListener('click', (event) => {
      if (event.target === this.#dialog) this.#dialog.close();
    });

    this.#dog.addEventListener('change', () => onChange({ dogSkin: this.#dog.value }));
    this.#rounding.addEventListener('change', () => onChange({ roundingMode: this.#rounding.value }));
    this.#step.addEventListener('change', () => onChange({ step: Number(this.#step.value) }));
    this.#separator.addEventListener('change', () => onChange({ separator: this.#separator.value }));
    this.#fun.addEventListener('change', () => onChange({ funMode: this.#fun.checked }));
    this.#target.addEventListener('input', () => {
      const target = parseMark(this.#target.value);
      if (target > 0) onChange({ target });
    });
    this.#target.addEventListener('blur', () => this.#current && this.render(this.#current));
  }

  open() {
    if (!this.#dialog.open) this.#dialog.showModal();
  }

  render(settings) {
    this.#current = settings;
    const format = (n) => formatMark(n, { separator: settings.separator });

    this.#dog.value = settings.dogSkin;
    this.#rounding.value = settings.roundingMode;
    this.#step.replaceChildren(...STEP_OPTIONS.map((step) => new Option(format(step), String(step))));
    this.#step.value = String(settings.step);
    this.#stepRow.hidden = !ROUNDING_MODES[settings.roundingMode].toSteps;
    this.#separator.value = settings.separator;
    this.#fun.checked = settings.funMode;
    if (document.activeElement !== this.#target) this.#target.value = format(settings.target);
  }
}
