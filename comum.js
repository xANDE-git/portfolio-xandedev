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

// /carreira/: no fim da página, o botão de currículo da barra lateral vai até a linha "Currículo" do contato
// e ela fica verde. Subindo, ele volta. Com "reduzir movimento", só troca, sem animação.
(function () {
  var bt = document.querySelector('.lado .acoes .bt'), li = document.querySelector('.cont-l .cv-l');
  if (!bt || !li || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches, voo = null, clone = null, espera = 0;
  function para() { if (voo) { voo.cancel(); voo = null; } if (clone) { clone.remove(); clone = null; } }
  function voa(de, ate, fim) {
    para();
    var a = de.getBoundingClientRect(), b = ate.getBoundingClientRect();
    if (quieto || !a.width || !b.width) { fim(); return; }
    clone = document.createElement('div');
    clone.className = 'cv-voo';
    clone.setAttribute('aria-hidden', 'true');
    // posição na página (não na tela): se a pessoa continuar rolando, ele ainda chega no lugar certo
    clone.style.cssText = 'left:' + (a.left + scrollX) + 'px;top:' + (a.top + scrollY) + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    document.body.appendChild(clone);
    voo = clone.animate([{ transform: 'none' }, { transform: 'translate(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px) scale(' + b.width / a.width + ',' + b.height / a.height + ')' }],
      { duration: 650, easing: 'cubic-bezier(.65,0,.25,1)' });
    voo.onfinish = function () { para(); fim(); };
  }
  function entra() { bt.classList.add('cv-fora'); voa(bt, li, function () { li.classList.add('cv-on'); }); }
  function sai() { li.classList.remove('cv-on'); voa(li, bt, function () { bt.classList.remove('cv-fora'); }); }
  var dentro = false;
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    if (v === dentro) return;
    dentro = v; clearTimeout(espera);
    // espera a lista terminar de surgir antes de medir o destino
    espera = setTimeout(v ? entra : sai, v ? 250 : 0);
  }, { threshold: 1 }).observe(li);
})();
