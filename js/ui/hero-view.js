import { dogSvg, smileySvg } from './stickers.js';
import { replayAnimation, tweenNumber } from './motion.js';

/**
 * Passive view for the top of the screen: big result, mood title, quip bubble,
 * smiley and dog sticker. Diffing is local so the dog only re-renders (and pops)
 * when the mood actually changes.
 */
export class HeroView {
  #value;
  #target;
  #title;
  #quip;
  #smiley;
  #meta;
  #dog;
  #dogPop;

  #shownValue = NaN;
  #cancelTween = null;
  #dogKey = '';

  constructor(doc = document) {
    this.#value = doc.getElementById('result');
    this.#target = doc.getElementById('resultTarget');
    this.#title = doc.getElementById('moodTitle');
    this.#quip = doc.getElementById('moodQuip');
    this.#smiley = doc.getElementById('smiley');
    this.#meta = doc.getElementById('meta');
    this.#dog = doc.getElementById('dog');
    this.#dogPop = doc.getElementById('dogPop');
  }

  /** Centre of the dog sticker, used as confetti origin. */
  get dogCenter() {
    const r = this.#dog.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /**
   * @param {{ value: number, format: (n: number) => string, targetText: string,
   *           mood: object, title: string, quip: string, appearance: object, skin: string,
   *           meta: string, animate: boolean }} vm
   */
  render(vm) {
    this.#target.textContent = `/${vm.targetText}`;
    this.#title.textContent = vm.title;
    this.#quip.textContent = vm.quip;
    this.#meta.textContent = vm.meta;
    this.#smiley.innerHTML = smileySvg(vm.appearance);
    this.#renderValue(vm.value, vm.format, vm.animate);
    this.#renderDog(vm.mood, vm.title, vm.skin, vm.animate);
  }

  #renderValue(value, format, animate) {
    this.#cancelTween?.();
    this.#cancelTween = null;

    if (!Number.isFinite(value)) {
      this.#shownValue = NaN;
      this.#value.textContent = '–';
      return;
    }

    const from = Number.isFinite(this.#shownValue) ? this.#shownValue : 0;
    this.#shownValue = value;
    if (from === value) {
      this.#value.textContent = format(value);
      return;
    }
    if (!animate) {
      this.#value.textContent = format(value);
      return;
    }

    replayAnimation(this.#value, 'is-bumping');
    this.#cancelTween = tweenNumber({
      from,
      to: value,
      onUpdate: (current, done) => {
        this.#value.textContent = format(done ? value : Math.round(current));
      },
    });
  }

  #renderDog(mood, title, skin, animate) {
    const key = `${mood.id}:${skin}:${animate}`;
    if (key === this.#dogKey) {
      this.#dogPop.firstElementChild?.setAttribute('aria-label', `Dog sticker: ${title}`);
      return;
    }
    this.#dogKey = key;

    this.#dog.dataset.anim = animate ? mood.anim : '';
    this.#dogPop.innerHTML = dogSvg(mood.dog, { label: `Dog sticker: ${title}`, skin });
    if (animate) replayAnimation(this.#dogPop, 'is-popping');
  }
}
