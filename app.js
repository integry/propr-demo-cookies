// Cookie Jar: connects the pantry chips to the baking tray.
(() => {
  const { INGREDIENTS, suggestCookie, surpriseIngredients, decorateCookies } = globalThis.CookieJar;
  const LOOKS = globalThis.CookieLooks;
  const SNOWFLAKES = 40;
  const STEAM = 'M20 4 q-5 -5 0 -10 t0 -10 M40 4 q-5 -5 0 -10 t0 -10';
  const picked = new Set();
  const chipButtons = new Map();
  let shownCookie = null;
  let trayCookies = [];

  const chips = document.querySelector('#chips');
  const tray = document.querySelector('#tray');
  const surprise = document.querySelector('#surprise');
  const snow = document.querySelector('#snow');
  const cookieName = document.querySelector('#cookie-name');
  const cookieDescription = document.querySelector('#cookie-description');
  const emptyTray = {
    label: tray.getAttribute('aria-label'),
    name: cookieName.textContent,
    description: cookieDescription.textContent,
  };

  function element(tag, className, text = '') {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
  }

  function svgElement(tag, className, attributes) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    el.setAttribute('class', className);
    for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
    return el;
  }

  function drawToppings({ slots }, toppings) {
    return toppings.map(({ emoji }, i) => {
      const [x, y] = slots[i];
      const el = svgElement('text', 'topping', { x, y });
      el.textContent = emoji;
      return el;
    });
  }

  // Returns the parts of a cookie that renderTray() keeps hold of.
  function drawCookie({ shapes }) {
    const svg = svgElement('svg', 'cookie fresh', { viewBox: '0 0 60 80' });
    const toppings = svgElement('g', 'toppings', {});
    svg.append(...shapes.map(shape => svgElement(...shape)), toppings, svgElement('path', 'steam', { d: STEAM }));
    return { svg, toppings };
  }

  function renderTray() {
    const cookie = suggestCookie(picked);
    const look = cookie && LOOKS[cookie.look];
    const decorations = decorateCookies(picked);
    const names = INGREDIENTS.filter(({ id }) => picked.has(id)).map(({ name }) => name.toLowerCase());

    cookieName.textContent = cookie ? cookie.name : emptyTray.name;
    cookieDescription.textContent = cookie ? cookie.description : emptyTray.description;
    tray.setAttribute('aria-label', cookie
      ? `A baking tray of ${cookie.name} decorated with ${names.join(', ')}`
      : emptyTray.label);

    // Replacing a cookie's SVG would cut its animation short, so bake new ones
    // only when the cookie changes. Otherwise just swap the toppings.
    if (cookie !== shownCookie) {
      shownCookie = cookie;
      trayCookies = decorations.map(() => drawCookie(look));
      tray.replaceChildren(...trayCookies.map(({ svg }) => svg));
    }
    trayCookies.forEach(({ toppings }, i) => toppings.replaceChildren(...drawToppings(look, decorations[i])));
  }

  function render() {
    for (const [id, chip] of chipButtons) chip.setAttribute('aria-pressed', String(picked.has(id)));
    renderTray();
  }

  function letItSnow() {
    const between = (min, max) => min + Math.random() * (max - min);
    snow.append(...Array.from({ length: SNOWFLAKES }, () => {
      const flake = element('span', 'snowflake');
      const seconds = between(12, 26);
      flake.style.left = `${between(0, 100)}%`;
      flake.style.width = flake.style.height = `${between(3, 8)}px`;
      flake.style.setProperty('--drift', `${between(-60, 60)}px`);
      flake.style.animationDuration = `${seconds}s`;
      // Start part-way through, so the sky is already full.
      flake.style.animationDelay = `${-between(0, seconds)}s`;
      return flake;
    }));
  }

  for (const { id, name, emoji } of INGREDIENTS) {
    const chip = element('button', 'chip');
    const icon = element('span', 'chip-emoji', emoji);
    icon.setAttribute('aria-hidden', 'true');
    chip.type = 'button';
    chip.setAttribute('aria-pressed', 'false');
    chip.append(icon, element('span', 'chip-name', name));
    chip.addEventListener('click', () => {
      if (!picked.delete(id)) picked.add(id);
      render();
    });
    chipButtons.set(id, chip);
    const item = element('li', 'chip-item');
    item.append(chip);
    chips.append(item);
  }

  surprise.addEventListener('click', () => {
    const handful = surpriseIngredients(shownCookie);
    picked.clear();
    for (const id of handful) picked.add(id);
    render();
    // On a small screen the result may be below the fold.
    document.querySelector('.suggestion').scrollIntoView({ block: 'nearest' });
  });
  surprise.hidden = false;

  letItSnow();
})();
