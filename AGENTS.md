# Agent notes

- Static site: `index.html`, `style.css`, `app.js`. No frameworks, no build step, no dependencies.
- Keep it accessible: semantic HTML, labelled controls, good contrast, usable with a keyboard.
- Keep colours in the CSS custom properties on `:root`.
- Changes must work by opening `index.html` directly in a browser.
- Tests: `node --test` (Node's built-in runner, no dependencies). Put logic you can test in plain ES modules, and add tests for it.
