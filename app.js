// ============================================================
// Путеец — логика главной страницы
// Документы хранятся в data.js (общий с safety.html)
// ============================================================

const TYPE_LABEL = { telegram: 'телеграмма', spravka: 'справка' };
const CAT_LABEL  = { bd: 'безопасность движения', ot: 'охрана труда' };

const LOCK_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
  '<path fill="#E21A1A" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';

const byDate = (a, b) => (b.date || '').localeCompare(a.date || '');

// ----- Карточка документа -----
function fillInfo(parent, d) {
  const badges = document.createElement('div');
  badges.className = 'row-badges';
  if (d.type) {
    const t = document.createElement('span');
    t.className = 'badge-type ' + d.type;
    t.textContent = TYPE_LABEL[d.type];
    badges.append(t);
  }
  if (d.category) {
    const c = document.createElement('span');
    c.className = 'badge-cat';
    c.textContent = CAT_LABEL[d.category];
    badges.append(c);
  }
  const h = document.createElement('h3');
  h.textContent = d.title;
  const meta = document.createElement('div');
  meta.className = 'doc-meta';
  meta.textContent = d.meta || (d.number + ' от ' + d.dateLabel);
  parent.append(badges, h, meta);
  if (d.summary) {
    const p = document.createElement('p');
    p.className = 'doc-summary';
    p.textContent = d.summary;
    parent.append(p);
  }
}

function docNode(d, premium) {
  const item = document.createElement('article');
  item.className = 'doc-item' + (premium ? ' locked' : '');

  if (premium) {
    const row = document.createElement('div');
    row.className = 'lock-row';
    row.innerHTML = LOCK_SVG;
    const info = document.createElement('div');
    fillInfo(info, d);
    row.append(info);
    item.append(row);

    const actions = document.createElement('div');
    actions.className = 'doc-actions';
    const badge = document.createElement('span');
    badge.className = 'tag premium';
    badge.textContent = 'подписка';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.textContent = 'Открыть';
    btn.addEventListener('click', () => { location.href = 'safety.html#' + d.id; });
    actions.append(badge, btn);
    item.append(actions);
  } else {
    fillInfo(item, d);
  }
  return item;
}

function renderList(id, docs, opts) {
  const el = document.getElementById(id);
  if (!el) return;
  opts = opts || {};
  el.append(...docs.map(d => docNode(d, !!opts.premium)));
}

// ----- Отрисовка разделов -----
renderList('list-free', FREE_DOCS);

// Единый раздел «Безопасность движения»: телеграммы + справки, последние 4
renderList('list-safety', SAFETY_DOCS.filter(d => d.category === 'bd').sort(byDate).slice(0, 4), { premium: true });

// Охрана труда
renderList('list-ot', SAFETY_DOCS.filter(d => d.category === 'ot').sort(byDate), { premium: true });

renderList('list-frequent', FREQUENT_DOCS);

// ----- Счетчики: считаются по датам документов автоматически -----
const DAY_MS = 24 * 60 * 60 * 1000;
const docTime = d => new Date(d.date + 'T00:00:00').getTime();
document.getElementById('stat-month').textContent =
  SAFETY_DOCS.filter(d => Date.now() - docTime(d) <= 30 * DAY_MS).length;
document.getElementById('stat-year').textContent =
  SAFETY_DOCS.filter(d => Date.now() - docTime(d) <= 365 * DAY_MS).length;
document.getElementById('stat-total').textContent =
  FREE_DOCS.length + SAFETY_DOCS.length + FREQUENT_DOCS.length;

// ----- Вход (заглушка) -----
document.getElementById('login-btn').addEventListener('click', function () {
  this.textContent = 'Скоро';
});

// ----- Плавное появление блоков -----
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
