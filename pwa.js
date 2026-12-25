// ============================================================
// Путеец — подключение PWA: service worker, установка, офлайн
// ============================================================
(function () {
  const secure = location.protocol === 'https:' ||
                 location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (secure && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* нет сети — не критично */ });
  }

  let banner = null;
  function showBanner(on) {
    if (on && !banner) {
      banner = document.createElement('div');
      banner.id = 'net-banner';
      banner.textContent = 'Нет сети — показана сохранённая версия';
      document.body.appendChild(banner);
    } else if (!on && banner) {
      banner.remove();
      banner = null;
    }
  }
  window.addEventListener('online',  function () { showBanner(false); });
  window.addEventListener('offline', function () { showBanner(true); });
  showBanner(!navigator.onLine);

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    const header = document.querySelector('.user-status');
    if (!header || document.getElementById('install-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'install-btn';
    btn.type = 'button';
    btn.className = 'btn ghost';
    btn.textContent = 'Установить';
    btn.addEventListener('click', function () {
      btn.textContent = 'Установлено';
      e.prompt();
    });
    header.insertBefore(btn, header.firstChild);
  });
})();