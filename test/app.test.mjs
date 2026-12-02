import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const scripts = ['cookies.js', 'looks.js', 'app.js']
  .map(file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));

// Just enough of an element for app.js.
class StubElement extends EventTarget {
  attributes = {};
  children = [];
  textContent = '';
  style = { setProperty() {} };
  set className(value) { this.attributes.class = value; }
  setAttribute(name, value) { this.attributes[name] = value; }
  getAttribute(name) { return this.attributes[name] ?? null; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  scrollIntoView() {}
  find(className) {
    const own = this.attributes.class?.split(' ').includes(className) ? [this] : [];
    return [...own, ...this.children.flatMap(child => child.find(className))];
  }
}

function openPage() {
  const found = new Map();
  const document = {
    querySelector(selector) {
      if (!found.has(selector)) found.set(selector, new StubElement());
      return found.get(selector);
    },
    createElement: () => new StubElement(),
    createElementNS: () => new StubElement(),
  };
  const context = { document };
  for (const script of scripts) runInNewContext(script, context);
  const tray = document.querySelector('#tray');
  const chips = document.querySelector('#chips').find('chip');
  const { INGREDIENTS } = context.CookieJar;
  return {
    tray,
    name: () => document.querySelector('#cookie-name').textContent,
    surprise: () => document.querySelector('#surprise').dispatchEvent(new Event('click')),
    click: id => chips[INGREDIENTS.findIndex(i => i.id === id)].dispatchEvent(new Event('click')),
    emoji: () => [...new Set(tray.find('topping').map(el => el.textContent))].sort(),
    emojiFor: (...ids) => [...INGREDIENTS].filter(i => ids.includes(i.id)).map(i => i.emoji).sort(),
  };
}

test('changing ingredients keeps the cookies, and their animation, when the cookie stays', () => {
  const page = openPage();
  for (const id of ['flour', 'butter', 'sugar']) page.click(id);
  assert.equal(page.name(), 'Reindeer Shortbread');
  const baked = page.tray.children;
  assert.equal(baked.length, 4);
  assert.equal(page.tray.find('fresh').length, 4);
  assert.equal(page.tray.find('steam').length, 4);

  for (const step of [['flour', 'butter', 'sugar', 'jam'], ['flour', 'butter', 'sugar']]) {
    page.click('jam');
    assert.equal(page.name(), 'Reindeer Shortbread');
    assert.equal(page.tray.children, baked, 'the tray is not rebuilt');
    assert.equal(page.tray.find('fresh').length, 4);
    assert.equal(page.tray.find('steam').length, 4);
    assert.deepEqual(page.emoji(), page.emojiFor(...step));
  }
});

test('a new cookie is baked fresh, and an emptied tray is cleared', () => {
  const page = openPage();
  page.click('jam');
  const [first] = page.tray.children;
  for (const id of ['flour', 'butter', 'sugar']) page.click(id);
  assert.notEqual(page.tray.children[0], first);
  for (const id of ['jam', 'flour', 'butter', 'sugar']) page.click(id);
  assert.equal(page.tray.children.length, 0);
  page.click('jam');
  assert.equal(page.tray.find('fresh').length, 4);
  assert.deepEqual(page.emoji(), page.emojiFor('jam'));
});

test('a surprise always bakes fresh cookies', () => {
  const page = openPage();
  for (let i = 0; i < 20; i++) {
    const [before] = page.tray.children;
    page.surprise();
    assert.notEqual(page.tray.children[0], before);
    assert.equal(page.tray.find('fresh').length, 4);
  }
});
