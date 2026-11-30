import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('page declares doctype, language and title', () => {
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<html lang="[a-z-]+"/);
  assert.match(html, /<title>[^<]+<\/title>/);
});

test('element ids are unique', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids, [...new Set(ids)]);
});

test('images and image roles have text alternatives', () => {
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) assert.match(tag, /\salt="/, tag);
  for (const [tag] of html.matchAll(/<[^>]+role="img"[^>]*>/g)) assert.match(tag, /aria-label="[^"]+"/, tag);
});

test('buttons have an accessible name', () => {
  for (const [, attrs, body] of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
    assert.ok(/aria-label="[^"]+"/.test(attrs) || body.replace(/<[^>]+>/g, '').trim(), `button needs a name: ${attrs}`);
  }
});
