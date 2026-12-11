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
// (que fica verde) e, subindo a página, volta, mais rápido. Prévia com 4 modelos em ?anim=:
// c risco (padrão), d arco com mola, e deslize, f elástico. Com "reduzir movimento", só troca de lugar.
(function () {
  var bt = document.querySelector('.lado .acoes .bt'), li = document.querySelector('.cont-l .cv-l');
  if (!bt || !li || !('IntersectionObserver' in window)) return;
  var a = li.querySelector('a'), raiz = document.documentElement;
  var m = (/[?&]anim=([cdef])/.exec(location.search) || [, 'c'])[1];
  raiz.classList.add('cv-' + m);
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = { c: [420, 260], d: [460, 240], f: [480, 260] }[m];
  var raf = 0, nos = [], dentro = false;
  var lim = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var faixa = function (t, i, f) { return lim((t - i) / (f - i)); };
  var suave = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var freia = function (x) { return 1 - Math.pow(1 - x, 3); };
  var mola = function (x) { var c1 = 1.3, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }; // passa um pouco e volta
  var mix = function (p, q, x) { return p + (q - p) * x; };
  var caixa = function (p, q, s) { return { l: mix(p.left, q.left, s), t: mix(p.top, q.top, s), w: mix(p.width, q.width, s), h: mix(p.height, q.height, s) }; };

  function limpa() { cancelAnimationFrame(raf); nos.forEach(function (n) { n.remove(); }); nos = []; }
  function fixa(on) { limpa(); li.classList.toggle('cv-on', on); bt.classList.toggle('cv-fora', on); }
  function cria(tag, cls, ns) {
    var e = ns ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    if (cls) e.setAttribute('class', cls);
    e.setAttribute('aria-hidden', 'true');
    nos.push(e); return e;
  }
  function bloco(cls) { var c = cria('div', cls); c.innerHTML = a.innerHTML; c.style.fontSize = getComputedStyle(a).fontSize; document.body.appendChild(c); return c; }
  function poe(c, x, y, w, h) { c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; c.style.width = w + 'px'; c.style.height = h + 'px'; }

  var modelos = {
    // C: vira um risco fino, desliza até a base da linha e sobe preenchendo.
    c: { cria: function () { return { c: bloco('cv-voo') }; },
      quadro: function (o, p, q, k, ida) {
        var t = ida ? k : 1 - k, anda = suave(faixa(t, 0, .74)), afina = freia(faixa(t, 0, .3)), sobe = suave(faixa(t, .56, 1));
        var h = mix(mix(p.height, 4, afina), q.height, sobe), base = mix(p.bottom, q.bottom, anda);
        poe(o.c, mix(p.left, q.left, anda), base - h, mix(p.width, q.width, anda), h);
        o.c.style.setProperty('--tx', freia(faixa(t, .72, 1)));
      } },
    // D: o botão faz um arco por cima e chega com um leve balanço, como se tivesse peso.
    d: { cria: function () { return { c: bloco('cv-voo') }; },
      quadro: function (o, p, q, k, ida) {
        var s = ida ? mola(k) : 1 - suave(k), r = caixa(p, q, s), u = lim(s);
        var dist = Math.hypot(q.left - p.left, q.top - p.top), sobe = Math.min(160, dist * .22) * 4 * u * (1 - u);
        poe(o.c, r.l, r.t - sobe, r.w, r.h);
        o.c.style.setProperty('--tx', ida ? freia(faixa(k, .45, .9)) : 1 - freia(faixa(k, 0, .35)));
      } },
    // F: a ponta da frente corre até a linha e a de trás vem depois, esticando como um elástico.
    f: { cria: function () {
        var s = cria('svg', 'cv-svg', true), pth = cria('path', '', true);
        s.appendChild(pth); document.body.appendChild(s);
        return { s: s, p: pth, c: bloco('cv-txt') };
      },
      quadro: function (o, p, q, k, ida) {
        var fr = freia(faixa(k, 0, .62)), tr = suave(faixa(k, .16, 1));
        var A = caixa(p, q, ida ? fr : 1 - fr), B = caixa(p, q, ida ? tr : 1 - tr);
        var pts = [], R = [A, B];
        R.forEach(function (r) { pts.push([r.l, r.t], [r.l + r.w, r.t], [r.l + r.w, r.t + r.h], [r.l, r.t + r.h]); });
        o.p.setAttribute('d', casco(pts));
        poe(o.c, A.l, A.t, A.w, A.h);
        o.c.style.setProperty('--tx', ida ? freia(faixa(k, .55, .95)) : 1 - freia(faixa(k, 0, .3)));
      } }
  };
  // contorno convexo dos 8 cantos: liga as duas caixas numa forma só
  function casco(pts) {
    pts.sort(function (u, v) { return u[0] - v[0] || u[1] - v[1]; });
    var x = function (o, a2, b) { return (a2[0] - o[0]) * (b[1] - o[1]) - (a2[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [];
    pts.forEach(function (pt) { while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], pt) <= 0) lo.pop(); lo.push(pt); });
    pts.slice().reverse().forEach(function (pt) { while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], pt) <= 0) up.pop(); up.push(pt); });
    var h = lo.slice(0, -1).concat(up.slice(0, -1));
    return 'M' + h.map(function (pt) { return pt[0].toFixed(1) + ' ' + pt[1].toFixed(1); }).join('L') + 'Z';
  }

  function anima(ida) {
    // E é só CSS (o botão sai de lado e a linha se preenche); os outros desenham quadro a quadro
    if (quieto || m === 'e') { fixa(ida); return; }
    limpa();
    li.classList.remove('cv-on');
    bt.classList.add('cv-fora');
    var mod = modelos[m], o = mod.cria(), t0 = performance.now(), ms = DUR[ida ? 0 : 1];
    (function passo(agora) {
      var k = lim((agora - t0) / ms);
      // mede os dois a cada quadro: se a pessoa continuar rolando, pousa no lugar certo
      mod.quadro(o, bt.getBoundingClientRect(), li.getBoundingClientRect(), k, ida);
      if (k < 1) raf = requestAnimationFrame(passo); else fixa(ida);
    })(t0);
  }
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    if (v === dentro) return;
    dentro = v;
    anima(v);
  }, { threshold: .6 }).observe(li);
})();
