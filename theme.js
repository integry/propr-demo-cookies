// Restore the palette before the stylesheet paints, including on file:// pages.
(() => {
  const root = document.documentElement;
  const key = 'cookie-jar-theme';
  let theme = 'light';
  try {
    if (localStorage.getItem(key) === 'dark') theme = 'dark';
  } catch {
    // Storage may be unavailable for local files.
  }
  root.dataset.theme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle');
    function renderButton() {
      const dark = theme === 'dark';
      button.textContent = dark ? '☀️' : '🌙';
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    renderButton();
    button.hidden = false;
    button.addEventListener('click', () => {
      theme = theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = theme;
      renderButton();
      try {
        localStorage.setItem(key, theme);
      } catch {
        // Keep the current page usable when persistence is blocked.
      }
    });
  });
})();
