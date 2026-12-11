import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeGrade, formatMark, parseMark, roundToStep } from '../js/core/grading.js';
import { appearanceFor, IDLE_MOOD, moodFor, pickOne, MOODS } from '../js/core/moods.js';
import { normalizeSettings, DEFAULT_SETTINGS, DOG_SKIN_OPTIONS } from '../js/core/settings.js';
import { DOG_SKINS, dogMarkup } from '../js/ui/stickers.js';
import { Store } from '../js/core/store.js';

const grade = (score, outOf, rounding = { mode: 'nearest', step: 0.5 }, target = 20) =>
  computeGrade({ score, outOf, target, rounding });

test('parseMark accepts dots, commas and partial typing', () => {
  assert.equal(parseMark('12'), 12);
  assert.equal(parseMark('12,5'), 12.5);
  assert.equal(parseMark('12.5'), 12.5);
  assert.equal(parseMark('12,'), 12);
  assert.equal(parseMark(',5'), 0.5);
  assert.equal(parseMark(' 7 '), 7);
  for (const bad of ['', 'abc', '-3', '1,2,3', '1e3', null, undefined]) {
    assert.ok(Number.isNaN(parseMark(bad)), `expected NaN for ${bad}`);
  }
});

test('cross-multiplication to /20', () => {
  assert.equal(grade('14', '28').value, 10);
  assert.equal(grade('27', '27').value, 20);
  assert.equal(grade('0', '35').value, 0);
  assert.equal(grade('7', '10', undefined, 100).value, 70);
});

test('rounding strategies on 13.333…', () => {
  assert.equal(grade('20', '30', { mode: 'nearest', step: 0.5 }).value, 13.5);
  assert.equal(grade('20', '30', { mode: 'up', step: 0.5 }).value, 13.5);
  assert.equal(grade('20', '30', { mode: 'down', step: 0.5 }).value, 13);
  assert.equal(grade('20', '30', { mode: 'nearest', step: 1 }).value, 13);
  assert.equal(grade('20', '30', { mode: 'nearest', step: 0.25 }).value, 13.25);
  assert.ok(Math.abs(grade('20', '30', { mode: 'none', step: 0.5 }).value - 13.3333) < 1e-3);
});

test('nearest rounds halves up and is float-safe', () => {
  assert.equal(roundToStep(12.25, { mode: 'nearest', step: 0.5 }), 12.5);
  assert.equal(roundToStep(12.24, { mode: 'nearest', step: 0.5 }), 12);
  assert.equal(roundToStep(0.1 + 0.2, { mode: 'up', step: 0.1 }), 0.3);
  assert.equal(roundToStep(0.3, { mode: 'down', step: 0.1 }), 0.3);
  assert.equal(roundToStep(14, { mode: 'up', step: 0.5 }), 14, 'exact values stay put');
});

test('invalid inputs give null', () => {
  assert.equal(grade('', '20'), null);
  assert.equal(grade('12', ''), null);
  assert.equal(grade('12', '0'), null);
  assert.equal(computeGrade({ score: '1', outOf: '2', target: '0' }), null);
});

test('flags exact results and overflows', () => {
  assert.equal(grade('14', '28').isExact, true);
  assert.equal(grade('20', '30').isExact, false);
  assert.equal(grade('30', '27').isOverflow, true);
});

test('formatMark strips trailing zeros and uses the separator', () => {
  assert.equal(formatMark(12.5), '12,5');
  assert.equal(formatMark(12.5, { separator: '.' }), '12.5');
  assert.equal(formatMark(13), '13');
  assert.equal(formatMark(13.3333), '13,33');
  assert.equal(formatMark(NaN), '–');
});

test('moods cover every ratio, best first', () => {
  assert.equal(moodFor(NaN), IDLE_MOOD);
  assert.equal(moodFor(1).id, 'legend');
  assert.equal(moodFor(1.4).id, 'legend', 'overflow is clamped');
  assert.equal(moodFor(0.9).id, 'legend');
  assert.equal(moodFor(0.5).id, 'ok');
  assert.equal(moodFor(0.49).id, 'meh');
  assert.equal(moodFor(0).id, 'awful');
  const mins = MOODS.map((m) => m.min);
  assert.deepEqual(mins, [...mins].sort((a, b) => b - a));
});

test('appearance is continuous red → green', () => {
  assert.equal(appearanceFor(0).hue, 0);
  assert.equal(appearanceFor(1).hue, 130);
  assert.ok(appearanceFor(0.5).hue < appearanceFor(0.7).hue);
});

test('pickOne avoids immediate repeats', () => {
  const { quips } = MOODS[0];
  for (let i = 0; i < 20; i++) assert.notEqual(pickOne(quips, quips[0]), quips[0]);
  assert.equal(pickOne(['only'], 'only'), 'only');
});

test('every mood has several titles and quips', () => {
  for (const mood of [IDLE_MOOD, ...MOODS]) {
    assert.ok(mood.titles.length >= 2, `${mood.id} titles`);
    assert.ok(mood.quips.length >= 2, `${mood.id} quips`);
  }
});

test('normalizeSettings repairs corrupted storage', () => {
  assert.deepEqual(normalizeSettings({}), { ...DEFAULT_SETTINGS });
  const repaired = normalizeSettings({ roundingMode: 'toString', step: 0.3, target: -5, separator: '!', funMode: 'yes' });
  assert.deepEqual(repaired, { ...DEFAULT_SETTINGS });
  assert.equal(normalizeSettings({ step: '0.25' }).step, 0.25);
});

test('dog skin options match the sticker skins', () => {
  assert.deepEqual([...DOG_SKIN_OPTIONS].sort(), Object.keys(DOG_SKINS).sort());
  assert.equal(normalizeSettings({ dogSkin: 'poodle' }).dogSkin, DEFAULT_SETTINGS.dogSkin);
});

test('every skin renders every mood', () => {
  for (const skin of DOG_SKIN_OPTIONS) {
    for (const mood of [IDLE_MOOD, ...MOODS]) {
      const svg = dogMarkup(mood.dog, skin);
      assert.ok(svg.includes('class="ear"') && !svg.includes('undefined'), `${skin}/${mood.id}`);
    }
  }
});

test('Store persists, merges and notifies', () => {
  const memory = new Map();
  const storage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) };
  const store = new Store('k', { a: 1, b: 2 }, { storage });
  const seen = [];
  store.subscribe((s) => seen.push(s.a));
  store.update({ a: 5 });
  store.update((s) => ({ a: s.a + 1 }));
  assert.deepEqual(seen, [5, 6]);
  assert.equal(new Store('k', { a: 1, b: 2 }, { storage }).state.a, 6);
  assert.ok(Object.isFrozen(store.state));
});
