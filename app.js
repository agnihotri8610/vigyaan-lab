import { getLang, setLang } from './i18n.js';
import { handleRoute } from './router.js';

setLang(getLang());

window.addEventListener('hashchange', () => {
  handleRoute();
});

window.addEventListener('DOMContentLoaded', () => {
  handleRoute();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
