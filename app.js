// ===== Данные (демо-наполнение: заменяй на свои телеграммы) =====
const DATA = {
  free: [
    { title: 'Правила технической эксплуатации железных дорог Российской Федерации',
      meta: 'Действующая редакция',
      summary: 'Основные требования к эксплуатации и содержанию железных дорог, обязанности работников.' },
    { title: 'Правила эксплуатации СПС',
      meta: 'Версия 4.0',
      summary: 'Общие положения, классификация СПС, требования к бригадам и порядок движения.' },
    { title: 'Инструкция по содержанию железнодорожного пути',
      meta: 'В пересказе',
      summary: 'Нормы и допуски содержания пути, периодичность проверок, порядок устранения отступлений.' }
  ],
  bd: [
    { title: 'О случаях схода подвижного состава',
      meta: '№ 2872/Б от 18.12.2026',
      summary: 'Сход локомотива на станции при скорости 12 км/ч. Причина — отклонение от норм содержания стрелочного перевода. Требуется внеочередной осмотр схожих элементов на всех станциях отделения.' },
    { title: 'О состоянии пути в зимний период',
      meta: '№ 2795/Б от 05.12.2026',
      summary: 'Отмечено утикание рельсов и неплотное прилегание подкладок. Предписано усилить контроль раскрепления и провести проверку эпюр.' },
    { title: 'О нарушении габарита на перегоне',
      meta: '№ 2740/Б от 21.11.2026',
      summary: 'На перегоне зафиксировано сужение габарита приближения строений. Работы в стеснённых условиях согласовать с инженером дистанции.' }
  ],
  ot: [
    { title: 'О травмировании монтера пути',
      meta: '№ 152/ОТ от 02.12.2026',
      summary: 'Травмирование при работе с гидравлическим инструментом: не проведён предрейсовый осмотр. Напомнить о порядке осмотра инструмента перед сменой.' },
    { title: 'О работе в зоне контактной сети',
      meta: '№ 149/ОТ от 17.11.2026',
      summary: 'Работа рядом с контактной сетью без ограждения. До снятия напряжения не допускать работ на высоте в опасной зоне.' }
  ],
  frequent: [
    { title: 'Устав открытого акционерного общества «Российские железные дороги»',
      meta: 'Постановление Правительства РФ от 27.10.2021 № 1838' },
    { title: 'Устав железнодорожного транспорта Российской Федерации (с изм. и доп., вступ. в силу с 01.04.2024)',
      meta: 'Федеральный закон Государственной Думы РФ от 10.01.2003 № 18-ФЗ (ред. от 19.10.2023)' },
    { title: 'Об утверждении Правил перевозок пассажиров, багажа, грузобагажа железнодорожным транспортом',
      meta: 'Приказ Министерства транспорта РФ от 05.09.2022 № 352' }
  ],
  stats: { month: 3, year: 5 } // демо-значения: в рабочем приложении считаются по датам телеграмм
};

// ===== Отрисовка карточек =====
function docNode(d, premium) {
  const item = document.createElement('article');
  item.className = 'doc-item' + (premium ? ' locked' : '');

  if (premium) {
    const row = document.createElement('div');
    row.className = 'lock-row';
    row.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
      '<path fill="#E21A1A" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';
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
    btn.className = 'btn unlock';
    btn.textContent = 'Открыть';
    btn.addEventListener('click', () => {
      btn.textContent = 'Подписка 100 \u20BD/мес';
      btn.classList.add('clicked');
    });
    actions.append(badge, btn);
    item.append(actions);
  } else {
    fillInfo(item, d);
  }
  return item;
}

function fillInfo(parent, d) {
  const h = document.createElement('h3');
  h.textContent = d.title;
  const meta = document.createElement('div');
  meta.className = 'doc-meta';
  meta.textContent = d.meta;
  parent.append(h, meta);
  if (d.summary) {
    const p = document.createElement('p');
    p.className = 'doc-summary';
    p.textContent = d.summary;
    parent.append(p);
  }
}

document.getElementById('list-free').append(...DATA.free.map(d => docNode(d, false)));
document.getElementById('list-bd').append(...DATA.bd.map(d => docNode(d, true)));
document.getElementById('list-ot').append(...DATA.ot.map(d => docNode(d, true)));
document.getElementById('list-frequent').append(...DATA.frequent.map(d => docNode(d, false)));

// ===== Счётчики =====
document.getElementById('stat-month').textContent = DATA.stats.month;
document.getElementById('stat-year').textContent = DATA.stats.year;
document.getElementById('stat-total').textContent =
  DATA.free.length + DATA.bd.length + DATA.ot.length + DATA.frequent.length;

// ===== Вход (заглушка) =====
document.getElementById('login-btn').addEventListener('click', function () {
  this.textContent = 'Скоро';
});

// ===== Плавное появление блоков =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
