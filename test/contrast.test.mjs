import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

function colours(selector) {
  const block = css.slice(css.indexOf(`${selector} {`)).split('}')[0];
  return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[\da-f]{6});/g)].map(m => [m[1], m[2]]));
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [dark, light] = [luminance(a), luminance(b)].toSorted((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

const light = colours(':root');
const themes = { light, dark: { ...light, ...colours(':root[data-theme="dark"]') } };

for (const [theme, palette] of Object.entries(themes)) {
  test(`unboxed text is readable on the page and over snow in ${theme} mode`, () => {
    for (const text of ['text', 'muted', 'accent', 'pine']) {
      for (const behind of ['bg', 'snow']) {
        const ratio = contrast(palette[text], palette[behind]);
        assert.ok(ratio >= 4.5, `--${text} on --${behind} is ${ratio.toFixed(2)}:1`);
      }
    }
  });
}
