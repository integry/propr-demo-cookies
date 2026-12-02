import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../cookies.js';

const { INGREDIENTS, COOKIES, KITCHEN_SINK, suggestCookie, surpriseIngredients, decorateCookies } = globalThis.CookieJar;
const ids = INGREDIENTS.map(({ id }) => id);

test('pantry has the twelve ingredients, each with an emoji', () => {
  assert.deepEqual(ids, ['flour', 'butter', 'sugar', 'eggs', 'ginger', 'cinnamon',
    'chocolate', 'peppermint', 'oats', 'almonds', 'jam', 'sprinkles']);
  for (const { emoji } of INGREDIENTS) assert.ok(emoji);
  assert.equal(new Set(INGREDIENTS.map(({ emoji }) => emoji)).size, 12);
});

test('issue examples', () => {
  assert.equal(suggestCookie(['cinnamon', 'ginger', 'butter', 'flour']).name, 'Gingerbread People');
  assert.equal(suggestCookie(['flour', 'butter', 'chocolate', 'peppermint']).name, 'Candy Cane Crinkles');
});

test('at least six cookies, each suggested for exactly its own ingredients', () => {
  assert.ok(COOKIES.length >= 6);
  for (const cookie of COOKIES) {
    assert.ok(cookie.description);
    for (const id of cookie.needs) assert.ok(ids.includes(id), id);
    assert.equal(suggestCookie(cookie.needs), cookie);
  }
});

test('the recipe using the most ingredients wins, and extras are fine', () => {
  assert.equal(suggestCookie(['flour', 'butter', 'sugar', 'jam']).name, 'Reindeer Shortbread');
  assert.equal(suggestCookie(['flour', 'butter', 'sugar', 'cinnamon']).name, 'Snowy Snickerdoodles');
});

test('anything else makes Kitchen Sink Cookies', () => {
  assert.equal(suggestCookie(['jam']).name, 'Kitchen Sink Cookies');
  assert.equal(suggestCookie(['oats', 'ginger']).name, 'Kitchen Sink Cookies');
});

test('an empty pantry has no suggestion and an empty tray', () => {
  assert.equal(suggestCookie([]), null);
  assert.deepEqual(decorateCookies([]), []);
});

test('every picked ingredient, and nothing else, decorates the tray', () => {
  for (let n = 1; n <= ids.length; n++) {
    const picked = ids.slice(0, n);
    const row = decorateCookies(picked);
    assert.equal(row.length, 4);
    assert.deepEqual(new Set(row.flat().map(({ id }) => id)), new Set(picked));
    for (const toppings of row) assert.equal(new Set(toppings).size, toppings.length);
  }
});

test('a surprise is a handful of distinct ingredients making a different cookie', () => {
  for (const avoid of [null, ...COOKIES, KITCHEN_SINK]) {
    for (let i = 0; i < 300; i++) {
      const handful = surpriseIngredients(avoid);
      assert.ok(handful.length >= 4 && handful.length <= 6, handful.join());
      assert.equal(new Set(handful).size, handful.length);
      for (const id of handful) assert.ok(ids.includes(id), id);
      assert.notEqual(suggestCookie(handful), avoid);
    }
  }
});

test('surprises can make every cookie', () => {
  const made = new Set(Array.from({ length: 3000 }, () => suggestCookie(surpriseIngredients())));
  assert.deepEqual(made, new Set([...COOKIES, KITCHEN_SINK]));
});

test('page loads the logic as a classic script before the app, so file:// works', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map(([tag]) => tag);
  assert.deepEqual(scripts, ['<script src="theme.js">', '<script src="cookies.js">', '<script src="looks.js">', '<script src="app.js">']);
});
