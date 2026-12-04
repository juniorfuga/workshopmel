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

  // ===== Modo apresentador (janela apresentador.html no seu monitor controla esta) =====
  // postMessage funciona até abrindo o arquivo direto (sem servidor); BroadcastChannel cobre
  // o caso de as duas janelas terem sido abertas separadamente no mesmo site.
  let janelaApresentador = null;
  let preto = false;
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel('apresentacao-mel') : null;
  const avisarApresentador = () => {
    const msg = { mel: true, de: 'apresentacao', tipo: 'estado', slide: atual, preto };
    try { if (janelaApresentador && !janelaApresentador.closed) janelaApresentador.postMessage(msg, '*'); } catch (e) { /* fechada */ }
    canal?.postMessage(msg);
  };
  const definirPreto = (ativo) => { preto = ativo; document.body.classList.toggle('preto', preto); avisarApresentador(); };
  const doApresentador = (msg, origem) => {
    if (!msg || !msg.mel || msg.de !== 'apresentador') return;
    if (origem) janelaApresentador = origem;
    if (msg.tipo === 'ir' && typeof msg.slide === 'number') ir(msg.slide);
    else if (msg.tipo === 'preto') definirPreto(!!msg.ativo);
    else avisarApresentador(); // 'ola': responde com o slide atual
  };
  window.addEventListener('message', (e) => doApresentador(e.data, e.source));
  canal?.addEventListener('message', (e) => doApresentador(e.data));
  const abrirApresentador = () => {
    if (janelaApresentador && !janelaApresentador.closed) { janelaApresentador.focus(); return; }
    janelaApresentador = window.open(`apresentador.html#${atual + 1}`, 'apresentadorMEL', 'width=1280,height=800');
  };

  // Cada troca ganha um número; só a mais recente chega à tela (cliques rápidos nunca se perdem nem se embaralham)
  let pedido = 0;

  const ir = (i, { instantaneo = false } = {}) => {
    i = Math.max(0, Math.min(total - 1, i));
    const s = slides[i];
    atual = i;
    const meu = ++pedido;

    // Espera a imagem nova estar carregada e decodificada antes de trocar,
    // para a tela nunca ficar parada no slide antigo nem piscar em branco
    const nova = cache.get(i) || new Image();
    if (!cache.has(i)) { nova.src = s.imagem; cache.set(i, nova); }
    const pronta = nova.decode ? nova.decode().catch(() => {}) : Promise.resolve();

    const trocar = () => {
      if (meu !== pedido) return;
      img.src = s.imagem;
      img.alt = s.titulo || `Slide ${i + 1}`;
      img.classList.remove('trocando');
    };
    if (instantaneo) pronta.then(trocar);
    else {
      img.classList.add('trocando');
      Promise.all([pronta, new Promise((r) => setTimeout(r, 90))]).then(trocar);
    }

    texto.textContent = s.texto || '';
    numSlide.value = i + 1;
    local.textContent = localDoSlide(i);
    progresso.style.width = `${((i + 1) / total) * 100}%`;
    $('anterior').disabled = i === 0;
    $('proximo').disabled = i === total - 1;
    history.replaceState(null, '', `#${i + 1}`);
    avisarApresentador();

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
  $('btnApresentador').addEventListener('click', (e) => { abrirApresentador(); e.currentTarget.blur(); });

  // ===== Navegação =====
  // Botões: tiram o foco depois do clique, senão o Espaço/Enter seguinte "aperta" o botão de novo
  const semFoco = (fn) => (e) => { fn(); e.currentTarget.blur(); };
  $('proximo').addEventListener('click', semFoco(proximo));
  $('anterior').addEventListener('click', semFoco(anterior));

  // Clique em qualquer lugar do slide avança (como no PowerPoint).
  // Usa pointerdown/pointerup em vez de "click": o click some quando o mouse mexe um pouquinho
  // durante o clique (o navegador entende como arrastar a imagem). Deslizar no celular também passa por aqui.
  img.draggable = false;
  const palco = document.querySelector('.palco');
  let toque = null;
  palco.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button, input, .controles')) return;
    toque = { x: e.clientX, y: e.clientY };
  });
  palco.addEventListener('pointerup', (e) => {
    if (!toque || aberto()) { toque = null; return; }
    const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
    toque = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? proximo : anterior)();
    else if (Math.abs(dx) < 30 && Math.abs(dy) < 30) proximo();
  });
  palco.addEventListener('pointercancel', () => { toque = null; });
  palco.addEventListener('contextmenu', (e) => { e.preventDefault(); anterior(); }); // botão direito volta

  numSlide.addEventListener('change', () => { ir((+numSlide.value || 1) - 1, { instantaneo: true }); numSlide.blur(); });
  numSlide.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') numSlide.blur(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (aberto()) fecharTudo(); return; }
    if (gradeEl.classList.contains('aberta')) return;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); proximo(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace': e.preventDefault(); anterior(); break;
      case 'Home': ir(0); break;
      case 'End': ir(total - 1); break;
      case 'f': case 'F': telaCheia(); break;
      case 'g': case 'G': abrir(gradeEl); break;
      case 's': case 'S': sumarioEl.classList.contains('aberto') ? fecharTudo() : abrir(sumarioEl); break;
      case 'p': case 'P': abrirApresentador(); break;
      case 'z': case 'Z': document.body.classList.toggle('preencher'); localStorage.setItem('mel-preencher', document.body.classList.contains('preencher') ? '1' : ''); break;
      case 'b': case 'B': case '.': definirPreto(!preto); break;
    }
  });

  // Esconde controles e cursor quando o mouse fica parado
  let t;
  const acordar = () => { document.body.classList.remove('ocioso'); clearTimeout(t); t = setTimeout(() => { if (!aberto()) document.body.classList.add('ocioso'); }, 2500); };
  ['mousemove', 'pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, acordar, { passive: true }));
  acordar();
  setTimeout(() => $('ajuda').classList.add('sumir'), 4000);

  window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n && n - 1 !== atual) ir(n - 1, { instantaneo: true }); });

  if (localStorage.getItem('mel-preencher')) document.body.classList.add('preencher');
  const inicial = parseInt(location.hash.slice(1), 10);
  ir(inicial ? inicial - 1 : 0, { instantaneo: true });
})();
