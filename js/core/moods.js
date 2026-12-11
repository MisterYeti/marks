/**
 * Mood table — data-driven mapping from a grade ratio (0..1) to how the app
 * looks and talks. Add / tweak a tier here, nothing else needs to change.
 *
 * titles / quips: one of each is drawn at random for every new result
 * dog: config consumed by ui/stickers.js → dogSvg()
 * anim: CSS animation applied to the dog sticker (see .dog[data-anim])
 */

export const IDLE_MOOD = Object.freeze({
  id: 'idle',
  titles: ['Ready when you are!', 'Fancy a spot of marking?', "Right then, let's go!"],
  quips: ['Pop a score in, love.', "Kettle's on. Let's mark!", 'Another pile? Chin up!'],
  anim: 'tilt',
  celebrate: false,
  dog: Object.freeze({ eyes: 'open', mouth: 'smile', ears: 18 }),
});

/** Sorted from best to worst; `min` is the lowest ratio of the tier. */
export const MOODS = Object.freeze(
  [
    {
      id: 'legend',
      min: 0.9,
      titles: ['Absolutely smashing!', 'Top marks!', 'Outstanding!'],
      quips: ['Top of the class!', 'Fit for the King!', 'Gold star, darling!', 'Simply brilliant.'],
      anim: 'bounce',
      celebrate: true,
      dog: { eyes: 'star', mouth: 'grin', ears: 55, blush: true, accessory: 'crown' },
    },
    {
      id: 'brilliant',
      min: 0.8,
      titles: ['Brilliant!', 'Splendid!', 'Marvellous!'],
      quips: ['Jolly good show!', 'Cracking work!', 'Proper chuffed!'],
      anim: 'bounce',
      celebrate: false,
      dog: { eyes: 'happy', mouth: 'grin', ears: 45, blush: true, accessory: 'flag' },
    },
    {
      id: 'good',
      min: 0.7,
      titles: ['Lovely jubbly!', 'Jolly good!', 'Ace!'],
      quips: ['Well done, mate!', 'Spot on, love.', "That's the ticket!"],
      anim: 'wiggle',
      celebrate: false,
      dog: { eyes: 'happy', mouth: 'smile', ears: 32, blush: true, accessory: 'bowler' },
    },
    {
      id: 'fine',
      min: 0.6,
      titles: ['Good job!', 'Nicely done!', 'Not bad at all!'],
      quips: ['Not too shabby!', 'Keep calm and carry on.', 'Rather nice, indeed.'],
      anim: 'wiggle',
      celebrate: false,
      dog: { eyes: 'open', mouth: 'smile', ears: 22, accessory: 'bowtie' },
    },
    {
      id: 'ok',
      min: 0.5,
      titles: ['Fair enough.', "It's a pass!", 'Just about there.'],
      quips: ['Time for a cuppa?', "It'll do, innit.", 'Middle of the road, mate.'],
      anim: 'sway',
      celebrate: false,
      dog: { eyes: 'open', mouth: 'smile', ears: 12, accessory: 'teacup' },
    },
    {
      id: 'meh',
      min: 0.4,
      titles: ['Could do better…', 'Almost there…', 'Hmm, not quite.'],
      quips: ['Mind the gap!', 'A bit wobbly, that.', 'Needs a spot of revision.'],
      anim: 'sway',
      celebrate: false,
      dog: { eyes: 'open', mouth: 'flat', brows: 'worried', ears: 2, sweat: true },
    },
    {
      id: 'bad',
      min: 0.25,
      titles: ['Oh dear…', 'Dear me…', 'Oops…'],
      quips: ['Keep calm and revise.', 'Bit of a pickle, this.', 'Not my cup of tea.'],
      anim: 'droop',
      celebrate: false,
      dog: { eyes: 'open', mouth: 'frown', brows: 'sad', ears: -10, tears: 1 },
    },
    {
      id: 'awful',
      min: 0,
      titles: ['Blimey!', 'Crikey!', 'Oh no, love…'],
      quips: ["What a dog's dinner!", 'Raining cats and dogs…', 'Back to the drawing board.'],
      anim: 'shiver',
      celebrate: false,
      dog: { eyes: 'squeeze', mouth: 'wobbly', brows: 'sad', ears: -18, tears: 2, accessory: 'cloud' },
    },
  ].map((mood) =>
    Object.freeze({ ...mood, titles: Object.freeze(mood.titles), quips: Object.freeze(mood.quips), dog: Object.freeze(mood.dog) }),
  ),
);

const clamp01 = (n) => Math.min(1, Math.max(0, n));

export function moodFor(ratio) {
  if (!Number.isFinite(ratio)) return IDLE_MOOD;
  const r = clamp01(ratio);
  return MOODS.find((mood) => r >= mood.min - 1e-9) ?? MOODS[MOODS.length - 1];
}

/**
 * Continuous look (not tiered) so the screen morphs smoothly while typing:
 * red (0) → orange → yellow → green (130).
 */
export function appearanceFor(ratio) {
  if (!Number.isFinite(ratio)) return Object.freeze({ hue: 42, sat: 40, smile: 0.35 });
  const r = clamp01(ratio);
  return Object.freeze({ hue: Math.round(130 * r ** 1.3), sat: 72, smile: r * 2 - 1 });
}

/** Random item of `list`, avoiding an immediate repeat of `previous`. */
export function pickOne(list, previous = '', random = Math.random) {
  const pool = list.length > 1 ? list.filter((item) => item !== previous) : list;
  return pool[Math.floor(random() * pool.length)] ?? '';
}
