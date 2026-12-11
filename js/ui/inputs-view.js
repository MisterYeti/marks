/** Keeps only digits and a single decimal separator. */
const sanitize = (value) => value.replace(/[^\d.,]/g, '').replace(/([.,]\d*)[.,]/g, '$1');

/**
 * Passive view for the score / out-of form.
 * Emits raw strings; parsing belongs to the core.
 */
export class InputsView {
  #form;
  #score;
  #outOf;
  #save;

  /** @param {{ onInput: (draft: {score: string, outOf: string}) => void, onSubmit: () => void }} handlers */
  constructor(doc, { onInput, onSubmit }) {
    this.#form = doc.getElementById('markForm');
    this.#score = doc.getElementById('score');
    this.#outOf = doc.getElementById('outOf');
    this.#save = doc.getElementById('saveBtn');

    for (const input of [this.#score, this.#outOf]) {
      input.addEventListener('input', () => {
        const clean = sanitize(input.value);
        if (clean !== input.value) input.value = clean;
        onInput(this.values);
      });
    }

    // Keep the keyboard open when tapping the button (avoids a blur/focus flicker).
    this.#save.addEventListener('mousedown', (event) => event.preventDefault());

    this.#form.addEventListener('submit', (event) => {
      event.preventDefault();
      onSubmit();
    });
  }

  get values() {
    return { score: this.#score.value, outOf: this.#outOf.value };
  }

  setValues({ score = '', outOf = '' }) {
    this.#score.value = score;
    this.#outOf.value = outOf;
  }

  clearScore() {
    this.#score.value = '';
    this.#score.focus();
  }

  setCanSave(canSave) {
    this.#save.disabled = !canSave;
  }
}
