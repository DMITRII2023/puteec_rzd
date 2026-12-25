/* ПУТЕЕЦ — регистрация service worker, кнопка "Установить", индикатор офлайна */
(function () {
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }
  var bar = document.getElementById("offline-bar");
  function net() {
    if (bar) bar.classList.toggle("visible", !navigator.onLine);
  }
  window.addEventListener("online", net);
  window.addEventListener("offline", net);
  net();

  var deferred = null;
  var btn = document.getElementById("install-btn");
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    if (btn) btn.hidden = false;
  });
  if (btn) btn.addEventListener("click", function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
  });
})();
