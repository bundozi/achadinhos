// Gaveta Esperta — interações do site (busca, ordenação, código, perguntas, entrada do topo).
// Receitas de movimento: transitions.dev (texts reveal, tabs sliding, accordion, toast).
(() => {
  document.documentElement.classList.remove('no-js');

  // ---- entrada da abertura (18 · texts reveal): uma vez ao carregar ----
  const abertura = document.querySelector('.t-stagger');
  if (abertura) requestAnimationFrame(() => requestAnimationFrame(() => abertura.classList.add('is-shown')));

  // ---- perguntas frequentes (21 · accordion) ----
  document.querySelectorAll('.t-acc').forEach(acc => {
    const head = acc.querySelector('.t-acc-head');
    head.addEventListener('click', () => {
      const open = acc.getAttribute('data-open') === 'true';
      acc.setAttribute('data-open', String(!open));
      head.setAttribute('aria-expanded', String(!open));
    });
  });

  // ---- aviso "código copiado" (22 · toast) ----
  const aviso = document.getElementById('aviso');
  let avisoTimer;
  function mostrarAviso(texto) {
    if (!aviso) return;
    aviso.querySelector('.txt').textContent = texto;
    aviso.classList.add('is-open');
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => aviso.classList.remove('is-open'), 2200);
  }

  const grade = document.getElementById('grade');
  if (!grade) return;

  const q = document.getElementById('q');
  const form = q.closest('.busca');
  const cards = [...grade.querySelectorAll('.card')];
  const vazio = document.getElementById('vazio');
  const contagem = document.getElementById('contagem');
  let postAtivo = '';

  // ---- busca por número ou nome ----
  function filtrar() {
    const t = q.value.trim().toLowerCase().replace(/^(n[º°o.]?|#)\s*/, '');
    form.classList.toggle('tem-texto', q.value.length > 0);
    let n = 0;
    cards.forEach(el => {
      el.classList.remove('destaque');
      const texto = !t || (/^\d+$/.test(t) ? el.dataset.num === t : el.dataset.nome.includes(t));
      const ok = texto && (!postAtivo || el.dataset.post === postAtivo);
      el.hidden = !ok;
      if (ok) n++;
    });
    if (/^\d+$/.test(t) && n === 1) cards.find(el => !el.hidden).classList.add('destaque');
    vazio.style.display = n || !cards.length ? 'none' : 'block';
    contagem.textContent = n + (n === 1 ? ' produto' : ' produtos');
  }
  q.addEventListener('input', filtrar);
  form.addEventListener('submit', e => {
    e.preventDefault();
    filtrar();
    const alvo = cards.find(el => !el.hidden) || document.getElementById('achadinhos');
    alvo.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  form.querySelector('.limpar').addEventListener('click', () => { q.value = ''; filtrar(); q.focus(); });
  document.getElementById('ver-todos')?.addEventListener('click', () => { q.value = ''; postAtivo = ''; marcarFiltro(''); filtrar(); });

  // ---- filtro por post (aparece quando há mais de um post) ----
  const filtros = [...document.querySelectorAll('.filtros a')];
  function marcarFiltro(slug) { filtros.forEach(a => a.toggleAttribute('aria-current', a.dataset.post === slug)); }
  filtros.forEach(a => a.addEventListener('click', e => { e.preventDefault(); postAtivo = a.dataset.post; marcarFiltro(postAtivo); filtrar(); }));

  // ---- ordenação (16 · tabs sliding) ----
  const bar = document.querySelector('.t-tabs');
  if (bar) {
    const pill = bar.querySelector('.t-tabs-pill');
    const tabs = [...bar.querySelectorAll('.t-tab')];
    const moveTo = (tab, animate) => {
      if (!animate) {
        const prev = pill.style.transition;
        pill.style.transition = 'none';
        pill.style.transform = `translateX(${tab.offsetLeft}px)`;
        pill.style.width = `${tab.offsetWidth}px`;
        void pill.offsetWidth;
        pill.style.transition = prev;
      } else {
        pill.style.transform = `translateX(${tab.offsetLeft}px)`;
        pill.style.width = `${tab.offsetWidth}px`;
      }
    };
    const active = () => tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
    const ordenar = v => {
      const chave = el => v === 'preco' ? +el.dataset.preco : v === 'desconto' ? -el.dataset.desconto : +el.dataset.ordem;
      [...cards].sort((a, b) => chave(a) - chave(b)).forEach(el => grade.appendChild(el));
    };
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(t => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
      moveTo(tab, true);
      ordenar(tab.dataset.ordem);
    }));
    requestAnimationFrame(() => moveTo(active(), false));
    window.addEventListener('resize', () => moveTo(active(), false));
    document.fonts?.ready.then(() => moveTo(active(), false));
  }

  // ---- copiar o código para buscar no app ----
  grade.addEventListener('click', async e => {
    const b = e.target.closest('.cod');
    if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.cod); } catch { return; }
    mostrarAviso(`Código ${b.dataset.cod} copiado. Cole na busca do app do Mercado Livre.`);
  });

  // ---- link direto para um produto: .../#37 ----
  function abrirHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!/^\d+$/.test(h)) return;
    q.value = h; filtrar();
    document.getElementById('n' + h)?.scrollIntoView({ block: 'center' });
  }
  window.addEventListener('hashchange', abrirHash);
  abrirHash();
})();
