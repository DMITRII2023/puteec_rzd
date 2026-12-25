// ============================================================
// Путеец — логика главной страницы
// Документы: INSTRUCTIONS, FREQUENT_DOCS, SAFETY_DOCS (из data.js)
// ============================================================

const TYPE_LABEL = { telegram: 'телеграмма', spravka: 'справка' };
const CAT_LABEL  = { bd: 'безопасность движения', ot: 'охрана труда' };

const LOCK_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
  '<path fill="#E21A1A" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';

const byDate = (a, b) => (b.date || '').localeCompare(a.date || '');

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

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
  el.innerHTML = '';
  el.append(...docs.map(d => docNode(d, !!opts.premium)));
}

function instrNode(d) {
  const a = document.createElement('a');
  a.className = 'doc-item doc-link';
  a.href = 'doc-viewer.html?id=' + encodeURIComponent(d.id);

  const badges = document.createElement('div');
  badges.className = 'row-badges';
  const fmt = document.createElement('span');
  fmt.className = 'badge-type ' + (d.format || 'pdf');
  fmt.textContent = (d.format || 'PDF').toUpperCase();
  badges.append(fmt);
  const changesCount = (d.changes || []).length;
  if (changesCount > 0) {
    const ch = document.createElement('span');
    ch.className = 'badge-cat';
    ch.textContent = 'изменений: ' + changesCount;
    badges.append(ch);
  }

  const h = document.createElement('h3');
  h.textContent = d.title || '';

  const meta = document.createElement('div');
  meta.className = 'doc-meta';
  meta.textContent = d.dateLabel ? 'В силе с ' + d.dateLabel : '';

  a.append(badges, h);
  if (meta.textContent) a.append(meta);
  if (d.summary) {
    const p = document.createElement('p');
    p.className = 'doc-summary';
    p.textContent = d.summary;
    a.append(p);
  }
  return a;
}

function renderInstrList() {
  const el = document.getElementById('list-instr');
  if (!el) return;
  el.innerHTML = '';
  const docs = (typeof INSTRUCTIONS !== 'undefined' ? INSTRUCTIONS : []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  el.append(...docs.map(instrNode));
}

function freqNode(d) {
  const a = document.createElement('a');
  a.className = 'doc-item doc-link';
  a.href = 'doc-viewer.html?id=' + encodeURIComponent(d.id);
  const badges = document.createElement('div');
  badges.className = 'row-badges';
  const fmt = document.createElement('span');
  fmt.className = 'badge-type ' + (d.format || 'pdf');
  fmt.textContent = (d.format || 'PDF').toUpperCase();
  badges.append(fmt);
  const h = document.createElement('h3');
  h.textContent = d.title || '';
  a.append(badges, h);
  if (d.meta) {
    const meta = document.createElement('div');
    meta.className = 'doc-meta';
    meta.textContent = d.meta;
    a.append(meta);
  }
  return a;
}

function renderFreqList() {
  const el = document.getElementById('list-frequent');
  if (!el) return;
  el.innerHTML = '';
  const docs = (typeof FREQUENT_DOCS !== 'undefined' ? FREQUENT_DOCS : []);
  el.append(...docs.map(freqNode));
}

function hideIfEmpty(listId, extraIds) {
  const list = document.getElementById(listId);
  const hasContent = list && list.children.length > 0;
  const targets = [list].concat((extraIds || []).map(id => document.getElementById(id)));
  targets.forEach(el => {
    if (!el) return;
    el.classList.toggle('hidden', !hasContent);
  });
}

renderInstrList();
renderFreqList();

renderList('list-safety', (typeof SAFETY_DOCS !== 'undefined' ? SAFETY_DOCS : []).filter(d => d.category === 'bd').sort(byDate).slice(0, 4), { premium: true });
renderList('list-ot', (typeof SAFETY_DOCS !== 'undefined' ? SAFETY_DOCS : []).filter(d => d.category === 'ot').sort(byDate), { premium: true });

hideIfEmpty('list-instr', ['free-title', 'free-nav']);
hideIfEmpty('list-frequent', ['freq-title', 'freq-nav']);

const DAY_MS = 24 * 60 * 60 * 1000;
const docTime = d => new Date(d.date + 'T00:00:00').getTime();
const safety = (typeof SAFETY_DOCS !== 'undefined' ? SAFETY_DOCS : []);
document.getElementById('stat-month').textContent =
  safety.filter(d => Date.now() - docTime(d) <= 30 * DAY_MS).length;
document.getElementById('stat-year').textContent =
  safety.filter(d => Date.now() - docTime(d) <= 365 * DAY_MS).length;
document.getElementById('stat-total').textContent =
  (typeof INSTRUCTIONS !== 'undefined' ? INSTRUCTIONS.length : 0) +
  (typeof FREQUENT_DOCS !== 'undefined' ? FREQUENT_DOCS.length : 0) +
  safety.length;

const loginBtn = document.getElementById('login-btn');
if (loginBtn) loginBtn.addEventListener('click', function () { this.textContent = 'Скоро'; });

const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));