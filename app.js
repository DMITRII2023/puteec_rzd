/* ПУТЕЕЦ — главная страница. Читает window.DOCS и window.FREE_DOCS из data.js */
(function () {
  function fmtDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    return p[2] + "." + p[1] + "." + p[0];
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function badgeType(t) {
    return t === "spravka" ? '<span class="badge badge-type-spravka">справка</span>'
                           : '<span class="badge badge-type-telegram">телеграмма</span>';
  }
  function badgeCat(c) {
    return c === "ot" ? '<span class="badge badge-ot">охрана труда</span>'
                      : '<span class="badge badge-bd">безопасность движения</span>';
  }

  var docs = window.DOCS || [];
  var now = new Date();
  var inMonth = 0, inYear = 0;
  docs.forEach(function (d) {
    var dt = new Date(d.date);
    if (dt.getFullYear() === now.getFullYear()) inYear++;
    if (dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth()) inMonth++;
  });

  var counters = document.getElementById("counters-row");
  if (counters) {
    counters.innerHTML =
      '<div class="counter"><div class="counter-num counter-red">' + inMonth + '</div><div class="counter-cap">за месяц</div></div>' +
      '<div class="counter"><div class="counter-num counter-red">' + inYear + '</div><div class="counter-cap">за год</div></div>' +
      '<div class="counter"><div class="counter-num">' + docs.length + '</div><div class="counter-cap">всего в базе</div></div>';
  }

  var sections = [
    { href: "safety.html?cat=bd", name: "Безопасность движения", desc: "Телеграммы и оперативные справки", icon: "⚠️" },
    { href: "safety.html?cat=ot", name: "Охрана труда", desc: "Телеграммы по травматизму и ОТ", icon: "🦺" },
    { href: "#", name: "Инструкции и правила", desc: "Бесплатно: СПС, ПТЭ и другие", icon: "📋" }
  ];
  var secList = document.getElementById("section-list");
  if (secList) {
    secList.innerHTML = sections.map(function (s) {
      return '<a class="section-item" href="' + esc(s.href) + '">' +
        '<span class="section-icon">' + s.icon + '</span>' +
        '<span class="section-text"><span class="section-name">' + esc(s.name) + '</span>' +
        '<span class="section-desc">' + esc(s.desc) + '</span></span>' +
        '<span class="section-arrow">→</span></a>';
    }).join("");
  }

  var freeList = document.getElementById("free-list");
  if (freeList) {
    freeList.innerHTML = (window.FREE_DOCS || []).map(function (d) {
      return '<div class="doc-item"><div class="doc-title">' + esc(d.title) + '</div>' +
        '<div class="doc-sub">' + esc(d.subtitle) + '</div>' +
        '<div class="doc-tagsline">' + d.sections.length + ' разделов</div>' +
        '<div class="doc-actions"><span class="badge badge-free">бесплатно</span>' +
        '<button class="btn-sm" onclick="alert(\'В рабочей версии здесь откроется оглавление документа\')">Открыть</button></div></div>';
    }).join("");
  }

  var preview = document.getElementById("bd-preview");
  if (preview) {
    var sorted = docs.slice().sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
    preview.innerHTML = sorted.slice(0, 3).map(function (d) {
      return '<div class="doc-item locked" onclick="location.href=\'safety.html?doc=' + esc(d.id) + '\'">' +
        '<div class="doc-title">🔒 ' + esc(d.title) + '</div>' +
        '<div class="doc-sub">' + esc(d.number) + ' · ' + fmtDate(d.date) + '</div>' +
        '<div class="doc-summary">' + esc(d.summary) + '</div>' +
        '<div class="doc-actions">' + badgeType(d.type) + badgeCat(d.category) +
        '<span class="badge badge-premium">подписка</span></div></div>';
    }).join("");
  }
})();
