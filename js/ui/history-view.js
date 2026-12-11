import { appearanceFor } from '../core/moods.js';
import { smileySvg } from './stickers.js';

/**
 * Passive view for the pile of corrected copies (newest first) + average.
 * Built with DOM APIs (textContent) rather than string templates for user data.
 */
export class HistoryView {
  #list;
  #stats;
  #empty;
  #clear;
  /** Ids already on screen; null until the first render (no highlight on load). */
  #knownIds = null;

  /** @param {{ onRemove: (id: string) => void, onClear: () => void }} handlers */
  constructor(doc, { onRemove, onClear }) {
    this.#list = doc.getElementById('historyList');
    this.#stats = doc.getElementById('historyStats');
    this.#empty = doc.getElementById('historyEmpty');
    this.#clear = doc.getElementById('clearHistory');

    this.#list.addEventListener('click', (event) => {
      const button = event.target.closest('[data-remove]');
      if (button) onRemove(button.dataset.remove);
    });
    this.#clear.addEventListener('click', () => {
      if (confirm('Clear the whole pile of copies?')) onClear();
    });
  }

  /** @param {{ entries: object[], format: (n: number) => string, target: number }} vm */
  render({ entries, format, target }) {
    const isEmpty = entries.length === 0;
    this.#empty.hidden = !isEmpty;
    this.#clear.hidden = isEmpty;
    this.#stats.textContent = isEmpty ? '' : statsText(entries, format, target);

    const known = this.#knownIds;
    this.#knownIds = new Set(entries.map((e) => e.id));

    this.#list.replaceChildren(
      ...entries.map((entry, index) =>
        this.#item(entry, entries.length - index, format, known !== null && !known.has(entry.id)),
      ),
    );
  }

  #item(entry, number, format, highlight) {
    const ratio = entry.value / entry.target;
    const appearance = appearanceFor(ratio);

    const li = document.createElement('li');
    li.className = `history-item${highlight ? ' is-new' : ''}`;
    li.style.setProperty('--h', String(appearance.hue));

    const smiley = document.createElement('span');
    smiley.className = 'h-smiley';
    smiley.innerHTML = smileySvg(appearance);

    const raw = document.createElement('span');
    raw.className = 'h-raw';
    const index = document.createElement('small');
    index.textContent = `#${number}`;
    raw.append(index, ` ${format(entry.score)} / ${format(entry.outOf)}`);

    const result = document.createElement('span');
    result.className = 'h-result';
    const strong = document.createElement('strong');
    strong.textContent = format(entry.value);
    const small = document.createElement('small');
    small.textContent = `/${format(entry.target)}`;
    result.append(strong, small);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'h-remove';
    remove.dataset.remove = entry.id;
    remove.setAttribute('aria-label', `Remove copy ${number}`);
    remove.textContent = '×';

    li.append(smiley, raw, result, remove);
    return li;
  }
}

function statsText(entries, format, target) {
  const average = entries.reduce((sum, e) => sum + (e.value / e.target) * target, 0) / entries.length;
  const copies = `${entries.length} cop${entries.length > 1 ? 'ies' : 'y'}`;
  return `${copies} · average ${format(average)}/${format(target)}`;
}
