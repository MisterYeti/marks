/**
 * Tiny observable store persisted to localStorage (Observer pattern).
 * State is immutable (frozen); `update` merges a patch and notifies subscribers.
 */
export class Store {
  #key;
  #storage;
  #normalize;
  #state;
  #listeners = new Set();

  /**
   * @param {string} key localStorage key (versioned, e.g. "marks.settings.v1")
   * @param {object} defaults initial state
   * @param {{ normalize?: (state: object) => object, storage?: Storage | null }} options
   */
  constructor(key, defaults, { normalize = (s) => s, storage = safeLocalStorage() } = {}) {
    this.#key = key;
    this.#storage = storage;
    this.#normalize = normalize;
    this.#state = Object.freeze(normalize({ ...defaults, ...this.#load() }));
  }

  get state() {
    return this.#state;
  }

  /** @param {object | ((state: object) => object)} patch */
  update(patch) {
    const next = typeof patch === 'function' ? patch(this.#state) : patch;
    this.#state = Object.freeze(this.#normalize({ ...this.#state, ...next }));
    this.#persist();
    this.#listeners.forEach((listener) => listener(this.#state));
  }

  /** @returns {() => void} unsubscribe */
  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #load() {
    try {
      const raw = this.#storage?.getItem(this.#key);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  #persist() {
    try {
      this.#storage?.setItem(this.#key, JSON.stringify(this.#state));
    } catch {
      // Private browsing / quota exceeded: the app keeps working in memory.
    }
  }
}

function safeLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
