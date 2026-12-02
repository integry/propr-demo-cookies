// Cookie Jar: connects the pantry chips to the baking tray.
(() => {
  const { INGREDIENTS, suggestCookie, decorateCookies } = globalThis.CookieJar;
  const picked = new Set();

  const chips = document.querySelector('#chips');
  const tray = document.querySelector('#tray');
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

  function renderTray() {
    const cookie = suggestCookie(picked);
    const names = INGREDIENTS.filter(({ id }) => picked.has(id)).map(({ name }) => name.toLowerCase());

    cookieName.textContent = cookie ? cookie.name : emptyTray.name;
    cookieDescription.textContent = cookie ? cookie.description : emptyTray.description;
    tray.setAttribute('aria-label', cookie
      ? `A baking tray of ${cookie.name} decorated with ${names.join(', ')}`
      : emptyTray.label);
    tray.replaceChildren(...decorateCookies(picked).map(toppings => {
      const el = element('span', 'cookie');
      el.append(...toppings.map(({ emoji }) => element('span', 'topping', emoji)));
      return el;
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
      chip.setAttribute('aria-pressed', String(picked.has(id)));
      renderTray();
    });
    const item = element('li', 'chip-item');
    item.append(chip);
    chips.append(item);
  }
})();
