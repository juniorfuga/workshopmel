// Visualizador da Apresentação MEL
// Os dados dos slides (imagem, texto, módulo e capítulo) ficam em slides.js (window.APRESENTACAO).
(() => {
  const { slides, sumario } = window.APRESENTACAO;
  const total = slides.length;
  const $ = (id) => document.getElementById(id);

  const img = $('slideImg');
  const texto = $('slideTexto');
  const numSlide = $('numSlide');
  const local = $('local');
  const progresso = $('progresso');
  const sumarioEl = $('sumario');
  const gradeEl = $('grade');

  $('total').textContent = total;
  numSlide.max = total;

  let atual = 0;
  const cache = new Map();

  const carregar = (i) => {
    if (i < 0 || i >= total || cache.has(i)) return;
    const im = new Image();
    im.decoding = 'async';
    im.src = slides[i].imagem;
    cache.set(i, im);
  };

  // Em que módulo/capítulo o slide i está
  const localDoSlide = (i) => {
    let m = null, c = null;
    for (const item of sumario) {
      if (item.slide - 1 > i) break;
      if (item.tipo === 'modulo') { m = item; c = null; } else c = item;
    }
    return [m && m.titulo, c && c.titulo].filter(Boolean).join(' · ');
  };

  const ir = (i, { instantaneo = false } = {}) => {
    i = Math.max(0, Math.min(total - 1, i));
    const s = slides[i];
    atual = i;

    const trocar = () => {
      img.src = s.imagem;
      img.alt = s.titulo || `Slide ${i + 1}`;
      img.classList.remove('trocando');
    };
    if (instantaneo) trocar();
    else { img.classList.add('trocando'); setTimeout(trocar, 120); }

    texto.textContent = s.texto || '';
    numSlide.value = i + 1;
    local.textContent = localDoSlide(i);
    progresso.style.width = `${((i + 1) / total) * 100}%`;
    $('anterior').disabled = i === 0;
    $('proximo').disabled = i === total - 1;
    history.replaceState(null, '', `#${i + 1}`);

    // Pré-carrega os vizinhos para a troca ser imediata
    for (let d = 1; d <= 3; d++) { carregar(i + d); carregar(i - d); }

    document.querySelectorAll('.item-sumario').forEach((el) => {
      el.classList.toggle('ativo', +el.dataset.slide - 1 <= i && +el.dataset.fim - 1 >= i && el.dataset.tipo === 'capitulo');
    });
    document.querySelectorAll('.miniatura').forEach((el, k) => el.classList.toggle('ativa', k === i));
  };

  const proximo = () => ir(atual + 1);
  const anterior = () => ir(atual - 1);

  // ===== Sumário =====
  const lista = $('listaSumario');
  sumario.forEach((item, k) => {
    // Fim do item = slide antes do próximo item
    const prox = sumario[k + 1];
    const fim = prox ? prox.slide - 1 : total;
    if (item.tipo === 'modulo') {
      const h = document.createElement('div');
      h.className = 'modulo';
      h.textContent = item.titulo;
      lista.appendChild(h);
    }
    const b = document.createElement('button');
    b.className = 'item-sumario' + (item.tipo === 'modulo' ? ' item-sumario--modulo' : '');
    b.dataset.slide = item.slide;
    b.dataset.fim = fim;
    b.dataset.tipo = item.tipo;
    b.innerHTML = `<small>${item.slide}</small><span></span>`;
    b.querySelector('span').textContent = item.tipo === 'modulo' ? (item.subtitulo || 'Abertura do módulo') : item.titulo;
    b.addEventListener('click', () => { ir(item.slide - 1); fecharTudo(); });
    lista.appendChild(b);
  });

  // ===== Grade de miniaturas (carrega só quando aparece na tela) =====
  const itens = $('gradeItens');
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { const im = e.target.querySelector('img'); im.src = im.dataset.src; obs.unobserve(e.target); }
    });
  }, { root: itens, rootMargin: '400px' });
  slides.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'miniatura';
    b.innerHTML = `<img alt="" data-src="${s.miniatura || s.imagem}"><span>${i + 1}</span>`;
    b.title = s.titulo || `Slide ${i + 1}`;
    b.addEventListener('click', () => { ir(i, { instantaneo: true }); fecharTudo(); });
    itens.appendChild(b);
    obs.observe(b);
  });

  const abrir = (el) => { fecharTudo(); el.classList.add(el === gradeEl ? 'aberta' : 'aberto'); el.setAttribute('aria-hidden', 'false'); if (el === gradeEl) itens.querySelector('.ativa')?.scrollIntoView({ block: 'center' }); };
  const fecharTudo = () => {
    sumarioEl.classList.remove('aberto'); sumarioEl.setAttribute('aria-hidden', 'true');
    gradeEl.classList.remove('aberta'); gradeEl.setAttribute('aria-hidden', 'true');
  };
  const aberto = () => sumarioEl.classList.contains('aberto') || gradeEl.classList.contains('aberta');

  $('btnSumario').addEventListener('click', () => sumarioEl.classList.contains('aberto') ? fecharTudo() : abrir(sumarioEl));
  $('btnGrade').addEventListener('click', () => abrir(gradeEl));
  document.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', fecharTudo));

  // ===== Tela cheia =====
  const telaCheia = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  };
  $('btnTela').addEventListener('click', telaCheia);

  // ===== Navegação =====
  $('proximo').addEventListener('click', proximo);
  $('anterior').addEventListener('click', anterior);
  img.addEventListener('click', (e) => {
    const r = img.getBoundingClientRect();
    (e.clientX - r.left) < r.width * 0.3 ? anterior() : proximo();
  });

  numSlide.addEventListener('change', () => ir((+numSlide.value || 1) - 1, { instantaneo: true }));
  numSlide.addEventListener('keydown', (e) => e.stopPropagation());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (aberto()) fecharTudo(); return; }
    if (gradeEl.classList.contains('aberta')) return;
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); proximo(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': e.preventDefault(); anterior(); break;
      case 'Home': ir(0); break;
      case 'End': ir(total - 1); break;
      case 'f': case 'F': telaCheia(); break;
      case 'g': case 'G': abrir(gradeEl); break;
      case 's': case 'S': sumarioEl.classList.contains('aberto') ? fecharTudo() : abrir(sumarioEl); break;
    }
  });

  // Toque: deslizar para os lados no celular/tablet
  let x0 = null;
  document.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (x0 === null || aberto()) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) (dx < 0 ? proximo : anterior)();
    x0 = null;
  });

  // Esconde controles e cursor quando o mouse fica parado
  let t;
  const acordar = () => { document.body.classList.remove('ocioso'); clearTimeout(t); t = setTimeout(() => { if (!aberto()) document.body.classList.add('ocioso'); }, 2500); };
  ['mousemove', 'touchstart', 'keydown'].forEach((ev) => document.addEventListener(ev, acordar, { passive: true }));
  acordar();
  setTimeout(() => $('ajuda').classList.add('sumir'), 4000);

  window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n && n - 1 !== atual) ir(n - 1, { instantaneo: true }); });

  const inicial = parseInt(location.hash.slice(1), 10);
  ir(inicial ? inicial - 1 : 0, { instantaneo: true });
})();
