// Animação discreta ao rolar. Sem JavaScript ou com "reduzir movimento", tudo aparece parado e visível.
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('anima');
  var olho = new IntersectionObserver(function (itens) {
    itens.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.rev, .abre').forEach(function (el) {
    el.style.setProperty('--i', Array.prototype.indexOf.call(el.parentNode.children, el) % 5);
    olho.observe(el);
  });
})();
