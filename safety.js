// ============================================================
// Путеец — страница раздела «Безопасность движения»
// Телеграммы и оперативные справки в одном списке:
// фильтры по категории (БД / ОТ), типу (телеграмма / справка),
// фильтр по тегам, поиск.
// ============================================================

const TYPE_LABEL = { telegram: 'телеграмма', spravka: 'справка' };
const CAT_LABEL  = { bd: 'безопасность движения', ot: 'охрана труда' };

const state = {
  cat: 'all',
  type: 'all',
  tag: null,
  query: '',
  unlocked: localStorage.getItem('puteec_unlock') === 'yes',
  detailId: null
};

// --- Читаем параметры адресной строки: ?cat=ot&tag=... и #id документа ---
(function initFromUrl() {
  const params = new URLSearchParams(location.search);
  if (params.get('cat') === 'ot' || params.get('cat') === 'bd') state.cat = params.get('cat');
  const t = params.get('tag');
  if (t) state.tag = t;
  if (location.hash) state.detailId = location.hash.slice(1);
})();

const byDate = (a, b) => (b.date || '').localeCompare(a.date || '');

function filtered() {
  return SAFETY_DOCS
    .filter(d => state.cat === 'all' || d.category === state.cat)
    .filter(d => state.type === 'all' || d.type === state.type)
    .filter(d => !state.tag || (d.tags || []).includes(state.tag))
    .filter(d => {
      if (!state.query) return true;
      const q = state.query.toLowerCase();
      return [d.number, d.dateLabel, d.title, d.summary, (d.tags || []).join(' '), d.place || '']
        .join(' ').toLowerCase().includes(q);
    })
    .sort(byDate);
}

// ===== Чипсы тегов (строятся из базы автоматически) =====
function tagList() {
  const counts = new Map();
  SAFETY_DOCS.forEach(d => (d.tags || []).forEach(t => counts.set(t, (counts.get(t) || 0) + 1)));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'));
}

function renderTagChips() {
  const box = document.getElementById('chips-tags');
  box.innerHTML = '';
  const all = document.createElement('button');
  all.className = 'chip' + (state.tag ? '' : ' active');
  all.dataset.tag = 'all';
  all.type = 'button';
  all.textContent = 'Все теги';
  box.append(all);
  tagList().forEach(([t, n]) => {
    const chip = document.createElement('button');
    chip.className = 'chip' + (state.tag === t ? ' active' : '');
    chip.dataset.tag = t;
    chip.type = 'button';
    chip.textContent = t + ' · ' + n;
    box.append(chip);
  });
}

function bindTagChips() {
  const box = document.getElementById('chips-tags');
  box.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    state.tag = chip.dataset.tag === 'all' ? null : chip.dataset.tag;
    box.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.tag === (state.tag || 'all')));
    renderList();
  });
}

// ===== Список =====
function listItem(d) {
  const item = document.createElement('article');
  item.className = 'doc-item' + (state.unlocked ? '' : ' locked');
  item.innerHTML =
    '<div class="row-badges">' +
      '<span class="badge-type ' + d.type + '">' + TYPE_LABEL[d.type] + '</span>' +
      '<span class="badge-cat">' + CAT_LABEL[d.category] + '</span>' +
    '</div>' +
    '<h3>' + d.title + '</h3>' +
    '<div class="doc-meta">' + d.number + ' от ' + d.dateLabel + '</div>' +
    '<p class="doc-summary">' + d.summary + '</p>' +
    '<div class="tags">' + (d.tags || []).map(t => '<span class="tagchip" data-tag="' + t + '">' + t + '</span>').join('') + '</div>' +
    '<div class="doc-actions">' +
      '<span class="tag ' + (state.unlocked ? 'free' : 'premium') + '">' +
        (state.unlocked ? 'подписка активна' : 'подписка') + '</span>' +
      '<button class="btn" type="button">Открыть</button>' +
    '</div>';
  // клик по тегу в карточке = фильтр по этому тегу
  item.querySelectorAll('.tagchip').forEach(chip => {
    chip.addEventListener('click', () => applyTag(chip.dataset.tag));
  });
  item.querySelector('button').addEventListener('click', () => showDetail(d.id));
  return item;
}

function renderList() {
  const list = document.getElementById('doc-list');
  const detail = document.getElementById('detail-root');
  detail.innerHTML = '';
  list.innerHTML = '';
  const docs = filtered();
  document.getElementById('count').textContent =
    'Показано: ' + docs.length + ' из ' + SAFETY_DOCS.length;
  list.append(...docs.map(listItem));
  if (state.detailId) {
    const d = SAFETY_DOCS.find(x => x.id === state.detailId);
    if (d) showDetail(d.id, true);
  }
}

function applyTag(tag) {
  state.tag = (state.tag === tag) ? null : tag;
  state.detailId = null;
  document.getElementById('detail-root').innerHTML = '';
  try { history.replaceState(null, '', 'safety.html'); } catch (e) {}
  const box = document.getElementById('chips-tags');
  box.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.tag === (state.tag || 'all')));
  renderList();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== Детальная карточка =====
function caseBlock(c) {
  return '<div class="block"><h4>' + c.time + ' — ' + c.place + '</h4>' +
    '<p>' + c.text + '</p>' +
    (c.causes ? '<p><strong>Предварительные причины:</strong></p><ul>' +
      c.causes.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '') +
    '</div>';
}

function detailHtml(d) {
  let body = '';
  if (d.type === 'spravka') {
    body +=
      (d.event ? '<div class="block"><h4>Что произошло</h4><p>' + d.event + '</p>' +
        (d.place ? '<p><strong>Место:</strong> ' + d.place + '</p>' : '') + '</div>' : '') +
      (d.window ? '<div class="block"><h4>Окно и предупреждение</h4><p>' + d.window + '</p></div>' : '') +
      (d.cause ? '<div class="block"><h4>Предварительная причина</h4><p>' + d.cause + '</p></div>' : '') +
      (d.consequences ? '<div class="block"><h4>Последствия</h4><p>' + d.consequences + '</p></div>' : '') +
      (d.track ? '<div class="block"><h4>Характеристика участка</h4><table class="kv-table"><tbody>' +
        d.track.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') +
        '</tbody></table></div>' : '');
  } else {
    body += d.cases
      ? d.cases.map(caseBlock).join('')
      : '<div class="block"><p>' + (d.full || d.summary) + '</p></div>';
    if (d.address) body = '<div class="block"><h4>Адресаты</h4><p>' + d.address + '</p></div>' + body;
  }

  if (!state.unlocked) {
    body += '<div class="paywall">' +
      '<p>Полный текст и скан документа доступны по подписке.</p>' +
      '<div class="row">' +
        '<button class="btn" id="pay-btn" type="button">Оформить подписку — 100 &#8381;/мес</button>' +
        '<button class="btn ghost" id="test-unlock" type="button">Разблокировать для теста</button>' +
      '</div></div>';
  } else {
    body += '<div class="paywall" style="border-color:#1e7b34;background:#f4fbf6">' +
      '<p><strong>Подписка активна.</strong> Ниже — полный текст (скан будет добавлен по мере оцифровки).</p></div>';
  }

  return '<a class="back-link" href="safety.html' +
      (state.cat !== 'all' ? '?cat=' + state.cat : '') + '" id="back-to-list">← Назад к списку</a>' +
    '<article class="detail">' +
      '<div class="row-badges">' +
        '<span class="badge-type ' + d.type + '">' + TYPE_LABEL[d.type] + '</span>' +
        '<span class="badge-cat">' + CAT_LABEL[d.category] + '</span>' +
      '</div>' +
      '<h2>' + d.title + '</h2>' +
      '<div class="doc-meta">' + d.number + ' от ' + d.dateLabel + '</div>' +
      '<div class="tags">' + (d.tags || []).map(t =>
        '<button class="tagchip clickable" data-tag="' + t + '" type="button">' + t + '</button>').join('') + '</div>' +
      '<p><strong>Кратко:</strong> ' + d.summary + '</p>' +
      body +
    '</article>';
}

function showDetail(id, noScroll) {
  state.detailId = id;
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
  const d = SAFETY_DOCS.find(x => x.id === id);
  const root = document.getElementById('detail-root');
  const list = document.getElementById('doc-list');
  list.innerHTML = '';
  root.innerHTML = detailHtml(d);
  // клик по тегу в карточке — фильтр по нему
  root.querySelectorAll('.tagchip[data-tag]').forEach(chip => {
    chip.addEventListener('click', () => applyTag(chip.dataset.tag));
  });
  const pay = document.getElementById('pay-btn');
  if (pay) pay.addEventListener('click', () => alert('Демо-режим: здесь будет подключена оплата подписки.'));
  const test = document.getElementById('test-unlock');
  if (test) test.addEventListener('click', () => {
    state.unlocked = true;
    localStorage.setItem('puteec_unlock', 'yes');
    showDetail(id);
  });
  const back = document.getElementById('back-to-list');
  if (back) back.addEventListener('click', () => {
    state.detailId = null;
    try { history.replaceState(null, '', 'safety.html' + (state.cat !== 'all' ? '?cat=' + state.cat : '')); } catch (e) {}
  });
  if (!noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== Фильтры =====
function bindChips(containerId, key) {
  const box = document.getElementById(containerId);
  box.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    state[key] = chip.dataset[key === 'cat' ? 'cat' : 'type'];
    box.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
    renderList();
  });
}
bindChips('chips-cat', 'cat');
bindChips('chips-type', 'type');
bindTagChips();
renderTagChips();

document.getElementById('search').addEventListener('input', function () {
  state.query = this.value.trim();
  renderList();
});

renderList();
