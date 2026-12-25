/* ПУТЕЕЦ — страница "Безопасность движения": поиск, фильтры, карточки, пейволл */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var state = { cat: "all", type: "all", tag: null, query: "", openId: null };

  var params = new URLSearchParams(location.search);
  var pCat = params.get("cat"), pType = params.get("type"), pTag = params.get("tag"), pDoc = params.get("doc");
  if (pCat === "bd" || pCat === "ot") state.cat = pCat;
  if (pType === "telegram" || pType === "spravka") state.type = pType;
  if (pTag) state.tag = pTag;
  if (pDoc) state.openId = pDoc;

  function isSub() { return localStorage.getItem("puteets_sub") === "1"; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function fmtDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    return p[2] + "." + p[1] + "." + p[0];
  }
  function badgeType(t) {
    return t === "spravka" ? '<span class="badge badge-type-spravka">справка</span>'
                           : '<span class="badge badge-type-telegram">телеграмма</span>';
  }
  function badgeCat(c) {
    return c === "ot" ? '<span class="badge badge-ot">охрана труда</span>'
                      : '<span class="badge badge-bd">безопасность движения</span>';
  }
  function norm(s) { return String(s == null ? "" : s).toLowerCase(); }

  function filtered() {
    return (window.DOCS || []).filter(function (d) {
      if (state.cat !== "all" && d.category !== state.cat) return false;
      if (state.type !== "all" && d.type !== state.type) return false;
      if (state.tag && (d.tags || []).indexOf(state.tag) === -1) return false;
      if (state.query) {
        var q = norm(state.query.trim());
        if (!q) return true;
        var hay = [d.number, d.date, d.title, d.summary, d.address, (d.tags || []).join(" "),
                   d.cause, d.consequences,
                   (d.cases || []).map(function (c) { return c.header + " " + c.meta + " " + c.text + " " + c.cause; }).join(" "),
                   (d.what || []).map(function (w) { return w.header + " " + w.text; }).join(" ")].join(" ");
        if (norm(hay).indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
  }

  function chip(label, active, onclick) {
    return '<button class="chip' + (active ? " chip-active" : "") + '" onclick="' + onclick + '">' + esc(label) + '</button>';
  }

  function renderChips() {
    var docs = window.DOCS || [];
    var catEl = $("#chips-cat"), typeEl = $("#chips-type"), tagEl = $("#chips-tags");
    if (catEl) {
      catEl.innerHTML =
        chip("Все", state.cat === "all", "setCat('all')") +
        chip("Безопасность движения · " + docs.filter(function (d) { return d.category === "bd"; }).length,
             state.cat === "bd", "setCat('bd')") +
        chip("Охрана труда · " + docs.filter(function (d) { return d.category === "ot"; }).length,
             state.cat === "ot", "setCat('ot')");
    }
    if (typeEl) {
      typeEl.innerHTML =
        chip("Все типы", state.type === "all", "setType('all')") +
        chip("Телеграммы · " + docs.filter(function (d) { return d.type === "telegram"; }).length,
             state.type === "telegram", "setType('telegram')") +
        chip("Справки · " + docs.filter(function (d) { return d.type === "spravka"; }).length,
             state.type === "spravka", "setType('spravka')");
    }
    if (tagEl) {
      var counts = {};
      docs.forEach(function (d) { (d.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
      var tags = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      tagEl.innerHTML = chip("Все теги", !state.tag, "setTag(null)") +
        tags.map(function (t) { return chip(t + " · " + counts[t], state.tag === t, "setTag('" + t + "')"); }).join("");
    }
  }

  function renderList() {
    var list = filtered();
    var el = $("#doc-list");
    if (el) {
      el.innerHTML = list.map(function (d) {
        var tagChips = (d.tags || []).map(function (t) {
          return '<span class="chip chip-mini" onclick="event.stopPropagation();setTag(\'' + t + '\')">' + esc(t) + '</span>';
        }).join(" ");
        return '<div class="doc-item locked" onclick="openDoc(\'' + esc(d.id) + '\')">' +
          '<div class="doc-title">🔒 ' + esc(d.title) + '</div>' +
          '<div class="doc-sub">' + esc(d.number) + ' · ' + fmtDate(d.date) + '</div>' +
          '<div class="doc-summary">' + esc(d.summary) + '</div>' +
          '<div class="doc-tagsline">' + tagChips + '</div>' +
          '<div class="doc-actions">' + badgeType(d.type) + badgeCat(d.category) +
          '<span class="badge badge-premium">подписка</span>' +
          '<button class="btn-sm" onclick="event.stopPropagation();openDoc(\'' + esc(d.id) + '\')">Открыть</button></div></div>';
      }).join("") || '<div class="empty-state">Ничего не найдено. Измени фильтры или запрос.</div>';
    }
    var c = $("#shown-counter");
    if (c) c.textContent = "Показано: " + list.length + " из " + (window.DOCS || []).length;
  }

  function block(h, m, t, c) {
    var html = '<div class="case-block"><div class="case-header">' + esc(h) + '</div>';
    if (m) html += '<div class="case-meta">' + esc(m) + '</div>';
    html += '<div class="case-text">' + esc(t) + '</div>';
    if (c) html += '<div class="cause-line">' + esc(c) + '</div>';
    return html + '</div>';
  }

  function renderDetail(d) {
    var el = $("#detail");
    var html = '<button class="back-link" onclick="closeDoc()">← К списку</button>';
    html += '<div class="doc-badges">' + badgeType(d.type) + badgeCat(d.category) + '</div>';
    html += '<h2 class="detail-title">' + esc(d.title) + '</h2>';
    html += '<div class="detail-meta">' + esc(d.number) + ' · ' + fmtDate(d.date) + '</div>';
    html += '<div class="detail-address">' + esc(d.address) + '</div>';
    var tagChips = (d.tags || []).map(function (t) {
      return '<span class="chip chip-mini" onclick="setTag(\'' + t + '\');openDoc(null)">' + esc(t) + '</span>';
    }).join(" ");
    html += '<div class="doc-tagsline">' + tagChips + '</div>';
    html += '<div class="summary-block"><div class="case-header">Кратко</div><div class="case-text">' + esc(d.summary) + '</div></div>';

    if (!isSub()) {
      html += '<div class="paywall"><div class="paywall-title">🔒 Полный разбор доступен по подписке</div>' +
        '<div class="paywall-text">По подписке открываются: подробный разбор случаев, предварительные причины, последствия, характеристика участка, полный текст и скан документа.</div>' +
        '<div class="paywall-price">100 ₽ в месяц</div>' +
        '<button class="btn-primary" onclick="subscribe()">Оформить подписку</button>' +
        '<button class="btn-ghost" onclick="unlockTest()">Разблокировать для теста</button></div>';
    } else {
      if (d.type === "spravka") {
        (d.what || []).forEach(function (w) { html += block(w.header, null, w.text, null); });
        if (d.cause) html += '<div class="cause-block"><div class="cause-header">Предварительная причина</div><div class="cause-text">' + esc(d.cause) + '</div></div>';
        if (d.consequences) html += block("Последствия", null, d.consequences, null);
        if (d.track && d.track.rows) {
          html += '<div class="case-header" style="margin-top:16px">Характеристика участка</div><table class="track-table">';
          d.track.rows.forEach(function (r) {
            html += '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>';
          });
          html += '</table>';
        }
      } else {
        (d.cases || []).forEach(function (c) { html += block(c.header, c.meta, c.text, c.cause); });
      }
      html += '<div class="case-header" style="margin-top:16px">Полный текст документа</div>';
      html += '<div class="fulltext">' + esc(d.fullText) + '</div>';
      html += '<div class="scan-placeholder">Скан документа — место для загрузки PDF или фото</div>';
    }
    el.innerHTML = html;
  }

  function syncUrl() {
    var q = new URLSearchParams();
    if (state.cat !== "all") q.set("cat", state.cat);
    if (state.type !== "all") q.set("type", state.type);
    if (state.tag) q.set("tag", state.tag);
    if (state.openId) q.set("doc", state.openId);
    var s = q.toString();
    history.replaceState(null, "", s ? "?" + s : location.pathname);
  }

  window.setCat = function (v) { state.cat = v; renderAll(); };
  window.setType = function (v) { state.type = v; renderAll(); };
  window.setTag = function (t) { state.tag = t; state.openId = null; renderAll(); };
  window.openDoc = function (id) {
    state.openId = id;
    renderAll();
    if (id) window.scrollTo(0, 0);
  };
  window.closeDoc = function () { state.openId = null; renderAll(); };
  window.subscribe = function () {
    alert("Демо-режим: здесь будет оплата через ЮKassa / RuStore Payments.\nСтоимость подписки — 100 ₽ в месяц.");
  };
  window.unlockTest = function () {
    localStorage.setItem("puteets_sub", "1");
    renderAll();
  };

  function renderAll() {
    renderChips();
    var hasDetail = !!state.openId;
    var d = null;
    if (hasDetail) d = (window.DOCS || []).filter(function (x) { return x.id === state.openId; })[0];
    if (!d) hasDetail = false;
    $("#list-view").classList.toggle("hidden", hasDetail);
    $("#detail").classList.toggle("hidden", !hasDetail);
    if (hasDetail) renderDetail(d); else renderList();
    syncUrl();
  }

  var search = $("#search");
  if (search) search.addEventListener("input", function () {
    state.query = this.value;
    state.openId = null;
    renderAll();
  });

  if (pDoc) {
    var d0 = (window.DOCS || []).filter(function (x) { return x.id === pDoc; })[0];
    if (!d0) state.openId = null;
  }
  renderAll();
})();
