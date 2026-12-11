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

// /carreira/: no fim da página, o botão de currículo da barra lateral vira um risco verde, desliza até a linha
// "Currículo" do contato e sobe preenchendo; subindo a página, faz o caminho de volta, mais rápido.
// Com "reduzir movimento", só troca de lugar.
(function () {
  var bt = document.querySelector('.lado .acoes .bt'), li = document.querySelector('.cont-l .cv-l');
  if (!bt || !li || !('IntersectionObserver' in window)) return;
  var a = li.querySelector('a'), raiz = document.documentElement;
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IDA = 420, VOLTA = 260, FINO = 4;
  var raf = 0, clone = null, dentro = false;
  var lim = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var faixa = function (t, i, f) { return lim((t - i) / (f - i)); };       // progresso dentro de um trecho do tempo
  var suave = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var freia = function (x) { return 1 - Math.pow(1 - x, 3); };
  var mix = function (p, q, x) { return p + (q - p) * x; };

  function limpa() { cancelAnimationFrame(raf); if (clone) { clone.remove(); clone = null; } }
  function fixa(on) { limpa(); li.classList.toggle('cv-on', on); bt.classList.toggle('cv-fora', on); }
  // Desenha o risco no instante t (0 = botão da barra, 1 = linha preenchida). As fases se sobrepõem,
  // então ele nunca para entre uma e outra: afina enquanto sai, e começa a subir antes de terminar de chegar.
  function desenha(p, q, t) {
    var anda = suave(faixa(t, 0, .74)), afina = freia(faixa(t, 0, .3)), sobe = suave(faixa(t, .56, 1));
    var h = mix(mix(p.height, FINO, afina), q.height, sobe), base = mix(p.bottom, q.bottom, anda);
    clone.style.transform = 'translate(' + mix(p.left, q.left, anda) + 'px,' + (base - h) + 'px)';
    clone.style.width = mix(p.width, q.width, anda) + 'px';
    clone.style.height = h + 'px';
    clone.style.setProperty('--tx', freia(faixa(t, .72, 1)));
  }
  function anima(ida) {
    limpa();
    li.classList.remove('cv-on');
    bt.classList.add('cv-fora');
    clone = document.createElement('div');
    clone.className = 'cv-voo';
    clone.setAttribute('aria-hidden', 'true');
    clone.innerHTML = a.innerHTML;
    clone.style.fontSize = getComputedStyle(a).fontSize;
    document.body.appendChild(clone);
    var t0 = performance.now(), ms = ida ? IDA : VOLTA;
    (function passo(agora) {
      var k = lim((agora - t0) / ms);
      // mede os dois a cada quadro: se a pessoa continuar rolando, ele pousa no lugar certo
      desenha(bt.getBoundingClientRect(), li.getBoundingClientRect(), ida ? k : 1 - k);
      if (k < 1) raf = requestAnimationFrame(passo); else fixa(ida);
    })(t0);
  }
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    if (v === dentro) return;
    dentro = v;
    if (quieto) fixa(v); else anima(v);
  }, { threshold: .6 }).observe(li);
})();
