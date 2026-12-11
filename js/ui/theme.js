/**
 * Pushes the current appearance into CSS custom properties.
 * The stylesheet registers --hue / --sat with @property so they transition smoothly.
 */
export class ThemeController {
  #root;
  #themeColor;

  constructor(doc = document) {
    this.#root = doc.documentElement;
    this.#themeColor = doc.querySelector('meta[name="theme-color"]');
  }

  apply({ hue, sat }) {
    this.#root.style.setProperty('--hue', String(hue));
    this.#root.style.setProperty('--sat', `${sat}%`);
    this.#themeColor?.setAttribute('content', hslToHex(hue, sat, 88));
  }
}

function hslToHex(h, s, l) {
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    const c = light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}
