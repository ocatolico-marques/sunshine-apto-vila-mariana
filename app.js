/* Sunshine — landing do apartamento da Vila Mariana (ref. 1345). Sem dependências. */
(() => {
  const WA = '5511996766021';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

  /* Legendas das fotos (na ordem dos arquivos em img/<imovel>/NN.webp) */
  const GALERIAS = {
    apartamento: {
      titulo: 'Apartamento · Vila Mariana',
      fotos: ['Varanda com vista para o verde', 'Varanda', 'Sala de estar', 'Sala de estar', 'Sala com janelas amplas',
        'Sala de estar', 'Cozinha', 'Cozinha', 'Cozinha com ilha', 'Cozinha com ilha', 'Cozinha', 'Área de serviço',
        'Área de serviço', 'Dormitório', 'Dormitório', 'Dormitório', 'Suíte', 'Dormitório', 'Dormitório com armários',
        'Escritório', 'Escritório', 'Dormitório', 'Circulação', 'Banheiro', 'Banheiro', 'Banheiro', 'Banheiro',
        'Banheiro', 'Lavabo', 'Fachada do edifício', 'Piscina do condomínio', 'Piscina do condomínio',
        'Playground', 'Churrasqueira do condomínio', 'Playground']
    }
  };
  const src = (k, i, p) => `img/${k}/${String(i + 1).padStart(2, '0')}${p ? '-p' : ''}.webp`;

  /* Links de WhatsApp com mensagem pronta */
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); });

  /* Cabeçalho */
  const topo = $('#topo');
  const onScroll = () => topo.classList.toggle('solido', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menuBt = $('.menu-bt'), menu = $('#menu');
  const fechaMenu = () => { menu.classList.remove('aberto'); menuBt.setAttribute('aria-expanded', 'false'); menuBt.setAttribute('aria-label', 'Abrir menu'); };
  menuBt.addEventListener('click', () => {
    const ab = menu.classList.toggle('aberto');
    menuBt.setAttribute('aria-expanded', ab); menuBt.setAttribute('aria-label', ab ? 'Fechar menu' : 'Abrir menu');
    if (ab) topo.classList.add('solido');
  });
  $$('a', menu).forEach(a => a.addEventListener('click', fechaMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechaMenu(); menuBt.focus(); } });

  /* Item ativo do menu */
  const secoes = $$('#menu a').map(a => [a, $(a.getAttribute('href'))]).filter(([, s]) => s);
  const ioMenu = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) secoes.forEach(([a, s]) => s === e.target ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach(([, s]) => ioMenu.observe(s));

  /* Aparição suave */
  const ioRev = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); ioRev.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rev').forEach(el => ioRev.observe(el));

  /* Mapas carregam só quando chegam perto da tela */
  const ioMapa = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.src = e.target.dataset.src; ioMapa.unobserve(e.target); } }), { rootMargin: '400px' });
  $$('iframe[data-src]').forEach(f => ioMapa.observe(f));

  /* Mosaicos */
  $$('[data-galeria]').forEach(box => {
    const k = box.dataset.galeria, g = GALERIAS[k];
    const idx = [0, 3, 8, 16, 29];
    idx.forEach((i, n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Ampliar foto: ${g.fotos[i]}`);
      b.innerHTML = `<img src="${src(k, i, n > 0)}" alt="${g.fotos[i]}" loading="${n ? 'lazy' : 'eager'}" decoding="async">`;
      b.addEventListener('click', () => abrir(k, i, b));
      box.appendChild(b);
    });
    const ver = document.createElement('button');
    ver.type = 'button'; ver.className = 'ver-todas';
    ver.innerHTML = `<svg aria-hidden="true"><use href="#i-fotos"/></svg>Ver as ${g.fotos.length} fotos`;
    ver.addEventListener('click', () => abrir(k, 0, ver));
    box.appendChild(ver);
  });

  /* Galeria em tela cheia */
  const lb = $('#lb'), img = $('#lb-img'), tiras = $('#lb-tiras');
  let atual = null, pos = 0, origem = null;
  function abrir(k, i, el) {
    atual = k; origem = el;
    const g = GALERIAS[k];
    $('#lb-tit').textContent = g.titulo;
    tiras.innerHTML = '';
    g.fotos.forEach((leg, n) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', `Foto ${n + 1}: ${leg}`);
      b.innerHTML = `<img src="${src(k, n, true)}" alt="" loading="lazy">`;
      b.addEventListener('click', () => ir(n));
      tiras.appendChild(b);
    });
    lb.hidden = false; lb.classList.add('aberto');
    document.body.style.overflow = 'hidden';
    ir(i);
    $('#lb-fechar').focus();
  }
  function ir(n) {
    const g = GALERIAS[atual], t = g.fotos.length;
    pos = (n + t) % t;
    img.src = src(atual, pos);
    img.alt = g.fotos[pos];
    $('#lb-leg').textContent = g.fotos[pos];
    $('#lb-cont').textContent = `${pos + 1} de ${t}`;
    $$('button', tiras).forEach((b, j) => j === pos ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    const ativo = tiras.children[pos];
    if (ativo) ativo.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    [pos + 1, pos - 1].forEach(j => { const p = new Image(); p.src = src(atual, (j + t) % t); });
  }
  function fechar() {
    lb.classList.remove('aberto'); lb.hidden = true;
    document.body.style.overflow = '';
    if (origem) origem.focus();
  }
  $('#lb-fechar').addEventListener('click', fechar);
  $('#lb-ant').addEventListener('click', () => ir(pos - 1));
  $('#lb-prox').addEventListener('click', () => ir(pos + 1));
  lb.addEventListener('keydown', e => {
    if (e.key === 'Escape') fechar();
    else if (e.key === 'ArrowLeft') ir(pos - 1);
    else if (e.key === 'ArrowRight') ir(pos + 1);
    else if (e.key === 'Tab') { // mantém o foco dentro da galeria
      const f = $$('button', lb).filter(b => b.offsetParent);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#lb-palco').addEventListener('click', e => { if (e.target.id === 'lb-palco') fechar(); });
  let x0 = null;
  $('#lb-palco').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  $('#lb-palco').addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) ir(pos + (dx < 0 ? 1 : -1));
  });

  /* Abas (padrão WAI-ARIA) */
  $$('[data-abas]').forEach(box => {
    const tabs = $$('[role=tab]', box);
    const sel = t => tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', e => {
        let n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); sel(tabs[n]); tabs[n].focus(); }
      });
    });
  });

  /* Simulador */
  const sI = $('#s-imovel'), sE = $('#s-entrada'), sP = $('#s-prazo'), sT = $('#s-taxa');
  function simular() {
    const valor = +sI.value, ent = valor * sE.value / 100, fin = valor - ent;
    const n = sP.value * 12, taxaAno = Math.max(0, parseFloat(String(sT.value).replace(',', '.')) || 0);
    const i = Math.pow(1 + taxaAno / 100, 1 / 12) - 1;
    const sist = $('input[name=sist]:checked').value;
    let p1, pN;
    if (sist === 'sac') { const a = fin / n; p1 = a + fin * i; pN = a + a * i; }
    else { p1 = pN = i ? fin * i / (1 - Math.pow(1 + i, -n)) : fin / n; }
    $('#o-entrada').textContent = sE.value + '%';
    $('#o-entrada-v').textContent = brl(ent) + ' de entrada';
    $('#o-prazo').textContent = sP.value + ' anos (' + n + ' meses)';
    $('#r-rot').textContent = sist === 'sac' ? 'Primeira parcela (SAC)' : 'Parcela fixa (Price)';
    $('#r-parcela').textContent = brl(p1);
    $('#r-fin').textContent = brl(fin);
    $('#r-ent').textContent = brl(ent);
    $('#r-ult-rot').textContent = sist === 'sac' ? 'Última parcela' : 'Total de parcelas';
    $('#r-ult').textContent = sist === 'sac' ? brl(pN) : n + 'x';
    $('#r-renda').textContent = brl(p1 / 0.3);
    const nome = 'o apartamento da Vila Mariana (ref. 1345)';
    $('#r-wa').href = waLink(`Olá! Simulei o financiamento para ${nome}: entrada de ${sE.value}% (${brl(ent)}), ${sP.value} anos. Podem me ajudar com a aprovação?`);
  }
  ['input', 'change'].forEach(ev => $('#sim-form').addEventListener(ev, simular));
  simular();

  /* Formulário → WhatsApp (nada é gravado) */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const nome = $('#f-nome').value.trim(), erro = $('#f-erro');
    if (!nome) { erro.textContent = 'Informe seu nome.'; $('#f-nome').focus(); return; }
    if (!$('#f-lgpd').checked) { erro.textContent = 'Marque a autorização de contato para continuar.'; $('#f-lgpd').focus(); return; }
    erro.textContent = '';
    const imovel = 'o apartamento da Vila Mariana (ref. 1345)';
    const msg = $('#f-msg').value.trim();
    const t = `Olá! Sou ${nome} e quero ${$('#f-assunto').value} sobre ${imovel}. Melhor período: ${$('#f-quando').value.toLowerCase()}.` + (msg ? `\n\n${msg}` : '');
    window.open(waLink(t), '_blank', 'noopener');
  });

  /* Tour em vídeo: só carrega quando a pessoa pede para assistir */
  const video = $('#tour-video'), capa = $('.player-capa');
  if (video) {
    const leve = matchMedia('(max-width: 900px)').matches || (navigator.connection && navigator.connection.saveData);
    let pronto = false;
    video.controls = false; /* a capa substitui os controles até o play */
    const carregar = () => { if (!pronto) { video.src = leve ? video.dataset.sd : video.dataset.hd; pronto = true; } };
    /* No celular o vídeo deitado fica pequeno: ao dar play, abre em tela cheia e gira para a horizontal */
    const celular = matchMedia('(pointer: coarse) and (max-width: 900px)').matches;
    const telaCheia = () => {
      try {
        if (video.requestFullscreen) {
          const r = video.requestFullscreen({ navigationUI: 'hide' });
          const girar = () => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); };
          if (r && r.then) r.then(girar).catch(() => {}); else girar();
        } else if (video.webkitEnterFullscreen) {
          /* iPhone: player nativo, que gira junto com o aparelho */
          try { video.webkitEnterFullscreen(); }
          catch (e) { video.addEventListener('loadedmetadata', () => { try { video.webkitEnterFullscreen(); } catch (e2) {} }, { once: true }); }
        }
      } catch (e) {}
    };
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && screen.orientation && screen.orientation.unlock) { try { screen.orientation.unlock(); } catch (e) {} }
    });
    const tocar = () => {
      carregar(); capa.hidden = true; video.controls = true;
      const pr = video.play(); if (pr && pr.catch) pr.catch(() => {});
      if (celular) telaCheia(); else video.focus({ preventScroll: true });
    };
    video.addEventListener('play', () => { carregar(); capa.hidden = true; video.controls = true; });
    $$('[data-tocar]').forEach(b => b.addEventListener('click', e => {
      if (b.tagName === 'A') { e.preventDefault(); $('#tour').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      tocar();
    }));
  }

  $('#ano').textContent = new Date().getFullYear();
})();
