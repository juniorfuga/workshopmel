// Modo apresentador da Apresentação MEL
// Esta janela fica no seu monitor e controla a janela da apresentação (no projetor/TV).
// As duas conversam por postMessage (funciona até abrindo o arquivo direto, sem servidor)
// e por BroadcastChannel (quando as duas foram abertas separadamente no mesmo site).
(() => {
  const { slides, sumario } = window.APRESENTACAO;
  const total = slides.length;
  const $ = (id) => document.getElementById(id);

  let atual = 0;
  let preto = false;
  let conectado = false;

  // ===== Comunicação com a janela da apresentação =====
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel('apresentacao-mel') : null;
  const enviar = (msg) => {
    msg.mel = true;
    try { if (window.opener && !window.opener.closed) window.opener.postMessage(msg, '*'); } catch (e) { /* janela fechada */ }
    canal?.postMessage(msg);
  };
  const receber = (msg) => {
    if (!msg || !msg.mel || msg.de !== 'apresentacao') return;
    if (!conectado) { conectado = true; $('status').textContent = '● Ligado à apresentação'; $('status').classList.add('ok'); }
    if (msg.tipo === 'estado') {
      if (typeof msg.preto === 'boolean') { preto = msg.preto; document.body.classList.toggle('preto', preto); }
      if (msg.slide !== atual) mostrar(msg.slide);
    }
  };
  window.addEventListener('message', (e) => receber(e.data));
  canal?.addEventListener('message', (e) => receber(e.data));

  // ===== Tela =====
  const localDoSlide = (i) => {
    let m = null, c = null;
    for (const item of sumario) {
      if (item.slide - 1 > i) break;
      if (item.tipo === 'modulo') { m = item; c = null; } else c = item;
    }
    return [m && m.titulo, c && c.titulo].filter(Boolean).join(' · ');
  };

  $('total').textContent = total;
  $('campoNum').max = total;

  const mostrar = (i) => {
    atual = Math.max(0, Math.min(total - 1, i));
    const s = slides[atual];
    $('imgAtual').src = s.imagem;
    $('imgAtual').alt = s.titulo || `Slide ${atual + 1}`;
    $('num').textContent = atual + 1;
    $('campoNum').value = atual + 1;
    $('local').textContent = localDoSlide(atual);

    const prox = slides[atual + 1];
    const quadroProx = document.querySelector('.quadro--prox');
    quadroProx.classList.toggle('acabou', !prox);
    if (prox) $('imgProx').src = prox.miniatura || prox.imagem;

    const notas = $('notas');
    notas.textContent = s.texto || 'Este slide é só imagem (sem texto).';
    notas.classList.toggle('vazio', !s.texto);
    notas.scrollTop = 0;

    $('btnAnt').disabled = atual === 0;
    $('btnProx').disabled = atual === total - 1;
    history.replaceState(null, '', `#${atual + 1}`);
  };

  const ir = (i) => { mostrar(i); enviar({ de: 'apresentador', tipo: 'ir', slide: atual }); };
  const proximo = () => ir(atual + 1);
  const anterior = () => ir(atual - 1);
  const alternarPreto = () => {
    preto = !preto;
    document.body.classList.toggle('preto', preto);
    enviar({ de: 'apresentador', tipo: 'preto', ativo: preto });
  };

  // ===== Controles =====
  const semFoco = (fn) => (e) => { fn(); e.currentTarget.blur(); };
  $('btnProx').addEventListener('click', semFoco(proximo));
  $('btnAnt').addEventListener('click', semFoco(anterior));
  $('btnPreto').addEventListener('click', semFoco(alternarPreto));
  $('imgAtual').addEventListener('click', proximo);
  $('imgProx').addEventListener('click', proximo);
  $('campoNum').addEventListener('change', () => { ir((+$('campoNum').value || 1) - 1); $('campoNum').blur(); });
  $('campoNum').addEventListener('keydown', (e) => e.stopPropagation());

  document.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); proximo(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace': e.preventDefault(); anterior(); break;
      case 'Home': ir(0); break;
      case 'End': ir(total - 1); break;
      case 'b': case 'B': case '.': alternarPreto(); break;
    }
  });

  // ===== Cronômetro e relógio =====
  let inicio = Date.now(), acumulado = 0, rodando = true;
  const doisDig = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const ms = acumulado + (rodando ? Date.now() - inicio : 0);
    const s = Math.floor(ms / 1000);
    $('tempo').textContent = `${doisDig(Math.floor(s / 3600))}:${doisDig(Math.floor(s / 60) % 60)}:${doisDig(s % 60)}`;
    $('relogio').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };
  $('btnPlay').addEventListener('click', (e) => {
    if (rodando) { acumulado += Date.now() - inicio; rodando = false; e.currentTarget.textContent = '▶ Continuar'; }
    else { inicio = Date.now(); rodando = true; e.currentTarget.textContent = '⏸ Pausar'; }
    e.currentTarget.blur(); tick();
  });
  $('btnZerar').addEventListener('click', (e) => { acumulado = 0; inicio = Date.now(); e.currentTarget.blur(); tick(); });
  setInterval(tick, 500);
  tick();

  // ===== Início =====
  const inicial = parseInt(location.hash.slice(1), 10);
  mostrar(inicial ? inicial - 1 : 0);
  // Pede o estado atual; repete até a apresentação responder (ela pode ainda estar carregando)
  const procurar = setInterval(() => { if (conectado) clearInterval(procurar); else enviar({ de: 'apresentador', tipo: 'ola' }); }, 1000);
  enviar({ de: 'apresentador', tipo: 'ola' });
})();
