import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../cookies.js';
import '../looks.js';

const { CookieJar: { INGREDIENTS, COOKIES, KITCHEN_SINK, decorateCookies }, CookieLooks } = globalThis;
const recipes = [...COOKIES, KITCHEN_SINK];
const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

test('every recipe has its own look', () => {
  const looks = recipes.map(({ look }) => look);
  assert.equal(new Set(looks).size, recipes.length);
  assert.deepEqual(looks.toSorted(), Object.keys(CookieLooks).toSorted());
  const drawings = Object.values(CookieLooks).map(({ shapes }) => JSON.stringify(shapes));
  assert.equal(new Set(drawings).size, drawings.length);
});

test('every look has a slot for each topping and valid, styled shapes', () => {
  const most = Math.max(...decorateCookies(INGREDIENTS.map(({ id }) => id)).map(row => row.length));
  for (const [name, { shapes, slots }] of Object.entries(CookieLooks)) {
    assert.ok(slots.length >= most, name);
    for (const [, className, attributes] of shapes) {
      assert.ok(css.includes(`.${className} {`) || css.includes(`.${className},`), className);
      assert.doesNotMatch(JSON.stringify(attributes), /NaN|undefined|null/, name);
    }
  }
});

test('every colour used is defined on :root', () => {
  for (const [, variable] of css.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(css.includes(`  ${variable}:`), variable);
});

test('requested looks', () => {
  const look = name => CookieLooks[recipes.find(cookie => cookie.name === name).look].shapes;
  const has = (name, tag, className) => assert.ok(look(name).some(([t, c]) => t === tag && c === className), name);
  has('Gingerbread People', 'path', 'ginger-limbs');
  has('Gingerbread People', 'path', 'icing-line');
  has('Candy Cane Crinkles', 'circle', 'icing');
  has('Candy Cane Crinkles', 'path', 'peppermint');
  has('Reindeer Shortbread', 'rect', 'pale-dough');
  has('Reindeer Shortbread', 'path', 'sugar-dust');
});
