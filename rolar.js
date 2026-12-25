// "Role para baixo" na primeira tela e, onde há sequência animada, um toque no meio da tela avança.
// Fonte única: Sites/_apoio/rolar. Edite aqui e rode `node instalar.mjs` para copiar aos sites.
// Na tag: data-y = altura da pílula no celular (% da tela); data-tela = seção que o toque percorre (sem isso, não há toque);
// data-monta = montador: enquanto ele está na tela a faixa de orçamento some, para não cobrir as opções;
// data-ate = até que parte dela o toque avança (1 = até o fim), para não atrapalhar o montador.
(() => {
  const d = document.currentScript.dataset, pt = document.documentElement.lang.startsWith('pt');
  const folha = new CSSStyleSheet();
  // texto na fonte do título do site, sem caixa: data-cor="escuro" onde o fundo atrás é claro
  folha.replaceSync(`
    .rolar{position:fixed;left:var(--rolar-x,50%);bottom:10px;translate:-50% 0;z-index:40;display:grid;justify-items:center;white-space:nowrap;border:0;background:none;padding:4px 14px;font-style:italic;font-weight:500;font-size:22px;line-height:1.15;color:#fff;filter:drop-shadow(0 1px 2px #000c) drop-shadow(0 0 10px #000a);cursor:pointer;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}
    .rolar.escuro{color:#16140f;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 10px #fffc)}
    @media(min-width:901px){.rolar.escuro-pc{color:#16140f;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 10px #fffc)}}
    .rolar.ve{opacity:1;visibility:visible}
    html:has(header [aria-expanded=true]) .rolar{display:none}
    .rolar span{margin-bottom:4px;padding:0 4px}
    .rolar svg{display:block;width:46px;height:22px;margin-top:-4px;fill:none;stroke:currentColor;stroke-width:3.5}
    .rolar svg:nth-of-type(1){opacity:.4}.rolar svg:nth-of-type(2){opacity:.7}
    @media(max-width:900px){.rolar{font-size:27px}.rolar span{margin-bottom:8px}.rolar svg{width:56px;height:26px;margin-top:-6px}}
    @media(max-width:900px) and (orientation:portrait){.rolar{bottom:auto;top:var(--rolar-y);translate:-50% -50%}}
    @media(prefers-reduced-motion:no-preference){.rolar svg{animation:rolar-seta 1.5s ease-in-out infinite}.rolar svg:nth-of-type(2){animation-delay:.18s}.rolar svg:nth-of-type(3){animation-delay:.36s}@keyframes rolar-seta{0%,60%,100%{translate:0 0}30%{translate:0 6px}}}
    /* data-estilo="limpo": uma seta só, texto reto e sem brilho, como um link do próprio site */
    .rolar.limpo{font-style:normal;font-weight:700;font-size:17px;filter:none;letter-spacing:0}
    .rolar.limpo span{margin:0}
    .rolar.limpo svg{width:26px;height:13px;margin-top:2px;stroke-width:4;opacity:1}
    .rolar.limpo svg~svg{display:none}
    @media(max-width:900px){.rolar.limpo{font-size:18px}.rolar.limpo svg{width:32px;height:15px}}
    @media(min-width:901px){.rolar.limpo{left:var(--m,48px);translate:none}}
    @media print{.rolar{display:none}}`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, folha];

  const b = document.createElement('button');
  b.type = 'button'; b.className = 'rolar' + (d.cor ? ' ' + d.cor : '') + (d.estilo ? ' ' + d.estilo : '');
  const seta = '<svg viewBox="0 0 56 26" aria-hidden="true"><path d="M4 5l24 15L52 5"/></svg>';
  b.innerHTML = `<span>${pt ? 'Role para baixo' : 'Scroll down'}</span>` + seta + seta + seta;
  const h1 = document.querySelector('h1');
  if (h1) b.style.fontFamily = getComputedStyle(h1).fontFamily;
  let largura = 0; // refaz só quando a largura muda (celular virado); a barra do navegador que some não conta
  const altura = () => { if (innerWidth !== largura) { largura = innerWidth; b.style.setProperty('--rolar-y', (d.y || 86) * innerHeight / 100 + 'px'); } };
  altura(); addEventListener('resize', altura);
  if (d.x) b.style.setProperty('--rolar-x', d.x + '%');
  document.body.append(b);

  let pronto = false, ultimaRolagem = 0, ultimoToque = 0;
  const mostra = () => b.classList.toggle('ve', pronto && scrollY < 30);
  setTimeout(() => { pronto = true; mostra(); }, 1200);
  addEventListener('scroll', () => { ultimaRolagem = performance.now(); mostra(); }, { passive: true });

  if (!pt && d.barra) orcamento(...d.barra.split(','));
  // primeira tela só com link; depois de rolar, uma faixa fina no rodapé (em português o botão grande continua)
  function orcamento(fundo, letra) {
    const css = new CSSStyleSheet();
    css.replaceSync(`
      .oq{position:fixed;left:0;right:0;bottom:0;z-index:41;display:none;justify-content:space-between;align-items:center;gap:12px;min-height:48px;padding:4px 18px calc(4px + env(safe-area-inset-bottom));border:0;border-top:1px solid #8884;font:500 15px/1.3 system-ui,sans-serif;cursor:pointer}
      .oq b{font-weight:700;text-decoration:underline;text-underline-offset:5px}
      @media(max-width:900px){
        .oq.ve{display:flex}
        .oq-some{display:none!important}
        .oq-cheio{display:inline-flex!important;align-items:center;justify-content:center;order:-1;text-decoration:none!important;background:var(--oq-fundo)!important;color:var(--oq-letra)!important;border-radius:var(--oq-raio)!important;padding:0 22px!important;min-height:var(--oq-alt);font-weight:var(--oq-peso)!important;font-size:var(--oq-corpo)!important}
        html.oq-on :is(${d.sobe || '.nada'}){translate:0 -52px}
        .oq-fora{display:none!important}
        .oq-link{background:none!important;border:0!important;box-shadow:none!important;color:inherit!important;text-decoration:underline!important;text-underline-offset:5px;flex:none!important;justify-content:flex-start!important;margin-left:0!important;width:auto!important;min-width:0!important;padding-inline:0!important}
      }`);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];
    const pedidos = [...document.querySelectorAll('a,button')].filter(e => /quote/i.test(e.textContent + (e.getAttribute('aria-label') || '')) && !e.closest('dialog,nav,footer') && !e.matches('.pular'));
    const noTopo = [], naPagina = [], presos = []; let capa = null;
    for (const e of pedidos) {
      let fixo = null; for (let n = e; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position === 'fixed') { fixo = n; break; }
      if (e.closest('header')) { e.classList.add('oq-some'); noTopo.push(e); }
      else if (fixo) { fixo.classList.add('oq-fora'); presos.push(e); }
      else { naPagina.push(e); if (e.closest('.capa,.dobra') && !e.closest('form')) { capa = e; enche(e); e.classList.add('oq-link'); } }
    }
    // o botão de orçamento vira link; quem era link de montar herda o preenchimento dele
    function enche(pede) {
      const montar = [...pede.parentElement.querySelectorAll('a,button')].find(a => a !== pede && /build|design/i.test(a.textContent));
      if (!montar || getComputedStyle(montar).backgroundColor !== 'rgba(0, 0, 0, 0)') return;
      const c = getComputedStyle(pede);
      for (const [n, v] of [['fundo', c.backgroundColor], ['letra', c.color], ['raio', c.borderRadius], ['alt', pede.offsetHeight + 'px'], ['peso', c.fontWeight], ['corpo', c.fontSize]]) montar.style.setProperty('--oq-' + n, v);
      montar.classList.add('oq-cheio');
    }
    const origem = presos[0] || capa || noTopo[0] || naPagina[0]; // o botão fixo antigo leva o que o cliente montou
    if (!origem) return;
    const faixa = document.createElement('button');
    faixa.type = 'button'; faixa.className = 'oq';
    faixa.innerHTML = '<span>Like what you see?</span><b>Get a quote →</b>';
    faixa.style.background = fundo; faixa.style.color = letra;
    faixa.style.fontFamily = getComputedStyle(document.body).fontFamily;
    faixa.addEventListener('click', () => origem.click()); // o mesmo caminho do botão do site
    document.body.append(faixa);
    const aVista = e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false; };
    const monta = d.monta && document.querySelector(d.monta), noMontador = () => { const r = monta?.getBoundingClientRect(); return !!r && r.top < innerHeight * .8 && r.bottom > innerHeight * .4; };
    const ve = () => { if (innerWidth <= 900) document.documentElement.classList.toggle('oq-on', faixa.classList.toggle('ve', scrollY > innerHeight * .8 && scrollY + innerHeight < document.documentElement.scrollHeight - 90 && !noMontador() && !naPagina.some(aVista))); };
    addEventListener('scroll', ve, { passive: true });
    setInterval(ve, 400);
  }

  const tela = d.tela && document.querySelector(d.tela);
  // onde o toque para: null se a sequência já passou
  const fim = () => {
    if (!tela) return null;
    const f = tela.getBoundingClientRect().top + scrollY + (tela.offsetHeight - innerHeight) * (+d.ate || 1);
    return scrollY < f - 8 ? f : null;
  };
  const avanca = () => {
    const f = fim(), passo = f === null ? innerHeight * .8 : Math.max(innerHeight * .45, Math.min(innerHeight * 1.1, (tela.offsetHeight - innerHeight) * (+d.ate || 1) / 4));
    const y = scrollY + passo;
    scrollTo({ top: f === null ? y : Math.min(f, y), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };
  b.addEventListener('click', avanca);
  if (!tela) return;

  // pointerup em vez de click: o Safari do iPhone não dispara click em área que não é botão
  const temControle = el => {
    if (el.closest('a,button,input,select,textarea,label,summary,dialog,form,[role=button],[role=tab],[aria-expanded]')) return true;
    const s = el.closest('[role=slider]'); if (s && s.offsetHeight < innerHeight * .4) return true; // área de girar do tamanho da tela ainda aceita o toque
    return getComputedStyle(el).cursor === 'pointer'; // arrastar não conta como toque, então área de girar pode avançar
  };
  let p = null;
  addEventListener('pointerdown', e => {
    const parada = performance.now() - ultimaRolagem > 200; // o toque que só segura a rolagem não conta
    p = e.isPrimary && !e.button && parada ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
  }, { passive: true });
  addEventListener('pointercancel', () => { p = null; }, { passive: true });
  addEventListener('pointerup', e => {
    const i = p; p = null;
    if (!i || e.timeStamp - i.t > 500 || Math.hypot(e.clientX - i.x, e.clientY - i.y) > 10) return;
    if (i.y < innerHeight * .15 || i.y > innerHeight * .88) return;
    if (e.timeStamp - ultimoToque < 600) return; // toque duplo vale um passo só
    if (fim() === null || !(e.target instanceof Element) || temControle(e.target) || document.querySelector('dialog[open]') || String(getSelection())) return;
    ultimoToque = e.timeStamp;
    avanca();
  });
  tela.style.touchAction = 'manipulation'; // sem zoom no toque duplo; o zoom de pinça continua
})();
