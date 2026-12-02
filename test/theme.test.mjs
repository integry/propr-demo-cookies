import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../theme.js', import.meta.url), 'utf8');

function openPage(localStorage) {
  const dataset = {};
  const button = new EventTarget();
  button.setAttribute = (name, value) => { button[name] = value; };
  const document = Object.assign(new EventTarget(), {
    documentElement: { dataset },
    getElementById: () => button,
  });
  runInNewContext(script, { document, localStorage });
  document.dispatchEvent(new Event('DOMContentLoaded'));
  return { button, dataset, click: () => button.dispatchEvent(new Event('click')) };
}

test('theme button toggles both ways and restores each choice on reopening', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  const page = openPage(storage);
  assert.equal(page.dataset.theme, 'light');
  assert.equal(page.button.textContent, '🌙');
  page.click();
  assert.equal(page.dataset.theme, 'dark');
  const reopened = openPage(storage);
  assert.equal(reopened.dataset.theme, 'dark');
  assert.equal(reopened.button.textContent, '☀️');
  assert.equal(reopened.button['aria-label'], 'Switch to light mode');
  reopened.click();
  assert.equal(reopened.button['aria-label'], 'Switch to dark mode');
  assert.equal(openPage(storage).dataset.theme, 'light');
});

test('toggle still works without browser storage', () => {
  const page = openPage(undefined);
  assert.equal(page.dataset.theme, 'light');
  page.click();
  assert.equal(page.dataset.theme, 'dark');
});
