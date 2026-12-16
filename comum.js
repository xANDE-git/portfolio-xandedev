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
      links.forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
      var a = mapa[e.target.id]; if (a) { a.classList.add('on'); a.setAttribute('aria-current', 'true'); var n = a.parentNode; n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; /* só rola a faixa do menu: scrollIntoView parava a rolagem da página no meio */ }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(mapa).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  var topo = document.querySelector('.cr-hero'); if (topo) io.observe(topo); // no topo, nenhuma seção fica marcada
})();

// /carreira/: botão que recolhe e abre a barra lateral (lembra a escolha neste navegador).
(function () {
  var b = document.querySelector('.lado-bt');
  if (!b) return;
  var raiz = document.body, en = document.documentElement.lang === 'en';
  function aplica(off) {
    raiz.classList.toggle('lado-off', off);
    b.setAttribute('aria-expanded', off ? 'false' : 'true');
    b.setAttribute('aria-label', en ? (off ? 'Expand the sidebar' : 'Collapse the sidebar') : (off ? 'Abrir a barra lateral' : 'Recolher a barra lateral'));
  }
  try { aplica(localStorage.getItem('lado') === 'off'); } catch (e) {}
  b.addEventListener('click', function () {
    var off = !raiz.classList.contains('lado-off');
    aplica(off);
    try { localStorage.setItem('lado', off ? 'off' : 'on'); } catch (e) {}
  });
})();

// /carreira/: no fim da página, o botão de currículo da barra lateral sai pela esquerda e a linha "Currículo"
// do contato se preenche de verde; subindo, volta. A animação fica no carreira.css; aqui só troca as classes.
(function () {
  var bt = document.querySelector('.lado .acoes .bt'), li = document.querySelector('.cont-l .cv-l');
  if (!bt || !li || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    li.classList.toggle('cv-on', v);
    bt.classList.toggle('cv-fora', v);
  }, { threshold: .6 }).observe(li);
})();

// /carreira/: "Detalhes técnicos" começa fechado no celular e aberto no computador.
(function () {
  var ds = document.querySelectorAll('.mais');
  if (!ds.length) return;
  var mq = window.matchMedia('(min-width:1000px)');
  function ajusta() { ds.forEach(function (d) { d.open = mq.matches; }); }
  ajusta();
  mq.addEventListener('change', ajusta);
})();
