// Faz o conteúdo surgir quando entra na tela. Sem isso (ou com "reduzir movimento" ligado), tudo aparece direto.
(function () {
  document.documentElement.classList.add('js');
  var itens = document.querySelectorAll('.rv');
  function mostra(e) { e.classList.add('on'); }
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { itens.forEach(mostra); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { mostra(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  itens.forEach(function (e) { io.observe(e); });
})();

(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.crs').forEach(function (d) {
    d.querySelector('summary').addEventListener('click', function (ev) {
      if (!d.open || d.classList.contains('fechando')) return;
      ev.preventDefault();
      d.classList.add('fechando');
      setTimeout(function () { d.open = false; d.classList.remove('fechando'); }, 330);
    });
  });
})();

// /carreira/: marca no menu a seção que está na tela.
(function () {
  var links = document.querySelectorAll('.lado nav a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var mapa = {};
  links.forEach(function (a) { mapa[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('on'); });
      var a = mapa[e.target.id]; if (a) { a.classList.add('on'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(mapa).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
})();

// /carreira/: botão que recolhe e abre a barra lateral (lembra a escolha neste navegador).
(function () {
  var b = document.querySelector('.lado-bt');
  if (!b) return;
  var raiz = document.body;
  function aplica(off) {
    raiz.classList.toggle('lado-off', off);
    b.setAttribute('aria-expanded', off ? 'false' : 'true');
    b.setAttribute('aria-label', off ? 'Abrir a barra lateral' : 'Recolher a barra lateral');
  }
  try { aplica(localStorage.getItem('lado') === 'off'); } catch (e) {}
  b.addEventListener('click', function () {
    var off = !raiz.classList.contains('lado-off');
    aplica(off);
    try { localStorage.setItem('lado', off ? 'off' : 'on'); } catch (e) {}
  });
})();

// /carreira/: no fim da página, o botão de currículo da barra lateral passa para a linha "Currículo" do contato
// (que fica verde) e, subindo, volta para a barra. Prévia com 3 modelos: ?anim=a (voo), b (troca), c (risco).
// Com "reduzir movimento", só troca de lugar, sem animação.
(function () {
  var bt = document.querySelector('.lado .acoes .bt'), li = document.querySelector('.cont-l .cv-l');
  if (!bt || !li || !('IntersectionObserver' in window)) return;
  var a = li.querySelector('a'), raiz = document.documentElement;
  var m = (/[?&]anim=([abc])/.exec(location.search) || [, 'a'])[1];
  raiz.classList.add('cv-' + m);
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IDA = { a: 300, b: 280, c: 360 }[m], VOLTA = { a: 180, b: 160, c: 200 }[m];
  var raf = 0, clone = null, dentro = false;
  var sai = function (t) { return 1 - Math.pow(1 - t, 3); };              // desacelera no fim
  var vai = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }; // acelera e desacelera
  var mix = function (p, q, t) { return p + (q - p) * t; };

  function limpa() { cancelAnimationFrame(raf); if (clone) { clone.remove(); clone = null; } }
  function fixa(on) { // estado final, sem transição: a linha e o botão trocam no mesmo quadro
    limpa();
    raiz.classList.add('cv-sem');
    li.classList.toggle('cv-on', on);
    bt.classList.toggle('cv-fora', on);
    void li.offsetWidth;
    raiz.classList.remove('cv-sem');
  }
  // Move um bloco verde entre dois elementos, medindo os dois a cada quadro (segue a rolagem).
  function voa(de, ate, ms, curva, desenha, fim) {
    limpa();
    clone = document.createElement('div');
    clone.className = 'cv-voo';
    clone.setAttribute('aria-hidden', 'true');
    clone.innerHTML = a.innerHTML;
    clone.style.fontSize = getComputedStyle(a).fontSize;
    document.body.appendChild(clone);
    var t0 = performance.now();
    (function passo(agora) {
      var t = Math.min(1, (agora - t0) / ms), p = de.getBoundingClientRect(), q = ate.getBoundingClientRect();
      desenha(clone, p, q, curva(t), t);
      if (t < 1) raf = requestAnimationFrame(passo); else fim();
    })(t0);
  }
  function caixa(c, x, y, w, h) { c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; c.style.width = w + 'px'; c.style.height = h + 'px'; }
  // A: voo direto; o texto da linha já vem dentro do bloco e aparece na segunda metade.
  function voo(c, p, q, k, t) {
    caixa(c, mix(p.left, q.left, k), mix(p.top, q.top, k), mix(p.width, q.width, k), mix(p.height, q.height, k));
    c.style.setProperty('--tx', Math.max(0, (k - .45) / .55));
  }
  function voo_volta(c, p, q, k, t) { voo(c, p, q, k, t); c.style.setProperty('--tx', Math.max(0, 1 - k * 2.5)); }
  // C: vira um risco fino, desliza até a base da linha e sobe preenchendo.
  function risco(c, p, q, k, t) {
    var fino = 4, f = .7;
    if (k < f) { var u = k / f, hh = mix(p.height, fino, Math.min(1, u * 2.2)), base = mix(p.bottom, q.bottom, u); caixa(c, mix(p.left, q.left, u), base - hh, mix(p.width, q.width, u), hh); c.style.setProperty('--tx', 0); }
    else { var v = (k - f) / (1 - f), h = mix(fino, q.height, v); caixa(c, q.left, q.top + q.height - h, q.width, h); c.style.setProperty('--tx', v); }
  }
  function risco_volta(c, p, q, k, t) { risco(c, p, q, 1 - k, t); }

  function entra() {
    if (quieto || m === 'b') { fixa(true); return; }
    bt.classList.add('cv-fora');
    voa(bt, li, IDA, m === 'a' ? vai : sai, m === 'a' ? voo : risco, function () { fixa(true); });
  }
  function volta() {
    if (quieto || m === 'b') { fixa(false); return; }
    li.classList.remove('cv-on');
    bt.classList.add('cv-fora');
    if (m === 'a') voa(li, bt, VOLTA, vai, voo_volta, function () { fixa(false); });
    else voa(bt, li, VOLTA, sai, risco_volta, function () { fixa(false); });
  }
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    if (v === dentro) return;
    dentro = v;
    (v ? entra : volta)();
  }, { threshold: .6 }).observe(li);
})();
