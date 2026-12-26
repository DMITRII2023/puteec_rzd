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

  // Приложение уже открыто как установленное — кнопку не показываем
  const standalone = window.matchMedia('(display-mode: standalone)').matches ||
                     window.navigator.standalone === true;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    if (standalone) return;
    const header = document.querySelector('.user-status');
    if (!header || document.getElementById('install-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'install-btn';
    btn.type = 'button';
    btn.className = 'btn ghost';
    btn.textContent = 'Установить';
    btn.addEventListener('click', function () {
      btn.disabled = true;
      // Промис разрешается выбором пользователя в системном окне:
      // outcome === 'accepted' — согласился, 'dismissed' — отказался
      e.prompt().then(function (choice) {
        if (choice && choice.outcome === 'accepted') {
          btn.textContent = 'Установлено';
        } else {
          // Отказ — возвращаем кнопку в рабочее состояние
          btn.textContent = 'Установить';
          btn.disabled = false;
        }
      }).catch(function () {
        // Браузер не смог показать окно — тоже возвращаем кнопку
        btn.textContent = 'Установить';
        btn.disabled = false;
      });
    });
    header.insertBefore(btn, header.firstChild);
  });

  // Установка состоялась — фиксируем состояние кнопки независимо
  // от того, через какой клик она произошла
  window.addEventListener('appinstalled', function () {
    const btn = document.getElementById('install-btn');
    if (btn) {
      btn.textContent = 'Установлено';
      btn.disabled = true;
    }
  });
})();
