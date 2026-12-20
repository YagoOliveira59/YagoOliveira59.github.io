/* Movimento dos desenhos: só com JavaScript e sem preferência por movimento reduzido.
   Sem ele, os desenhos ficam exatamente como estão no HTML. */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  if (rm.matches || !window.IntersectionObserver || !document.body.animate) return;
  const NS = 'http://www.w3.org/2000/svg', SPEED = .3;
  const fade = o => [{opacity: 0}, {opacity: o, offset: .3}, {opacity: o, offset: .7}, {opacity: 0}], FADE = fade(1);
  const PULSE = [.9, 1.05, .9].map((s, i) => ({opacity: i % 2 ? 1 : .75, transform: `scale(${s})`, easing: 'ease-in-out'}));
  const RING = [{opacity: 1, transform: 'scale(1)'}, {opacity: 0, transform: 'scale(4.5)'}];

  // Cada caminho copia uma aresta já desenhada, no sentido da seta. Passo: [início s, tipo, ...args]
  // p pacote · h realce por trás (s, x, y, w, h) · t traço (s, d) · r anel no marcador vermelho · f lampejo vermelho
  // m pulso do marcador · w fim do ciclo
  const IN = [69, 163, 255, 347].map(y => `M158 ${y}H270V248H398`);
  const OUT = ['M780 240H830V120H846', 'M780 240H864', 'M780 240H830V370H864'];
  const LOST = 'M392 296H450l8-10 8 20', UP = LOST + ' 8-20 8 10H618', PS = 'M790 317H818', PG = 'M970 317H1008';
  const MCP = 'M918 370H940', AGENT = 'M964 370H986', REPLY = 'M618 236H402', DASH = 'M895 180V205H705V248';
  const FLOWS = {
    sec: {
      under: 'rect[x="400"][y="150"]',
      story: [
        [0, 'p', IN[0]], [.55, 'p', IN[1]], [1, 'p', IN[3]], [1.1, 'p', IN[2]], [1, 'p', 'M590 111V148'],
        [1.4, 'h', 1.1, 416, 192, 104, 106], [2.2, 'p', 'M520 245h16'],
        [2.4, 'h', 1, 538, 192, 104, 106], [3, 'p', 'M642 245h16'],
        [3.2, 'h', 1, 660, 192, 104, 106],
        [3.9, 'h', 1.4, 401, 305, 378, 24], [4.1, 'r', 406, 313], [4.1, 'm', 0],
        [4.6, 'p', OUT[0]], [4.6, 'p', OUT[1]], [4.6, 'p', OUT[2]],
        [5.35, 'p', MCP], [5.8, 'f', 942, 344, 22, 52], [5.8, 'r', 953, 437], [5.8, 'm', 1],
        [6.45, 'p', AGENT]
      ],
      idle: [
        [0, 'p', IN[0]], [2, 'p', OUT[1]], [4, 'p', IN[1]], [6, 'p', OUT[0]], [8, 'p', IN[2]],
        [10, 'p', OUT[2]], [10.9, 'p', MCP], [11.6, 'p', AGENT], [13, 'p', IN[3]], [16, 'w']
      ]
    },
    dev: {
      under: 'path[d^="M1010 300V380"]',
      story: [
        [0, 'p', LOST], [.35, 't', .6, 'M410 330v12'], [.95, 'p', LOST], [1.3, 't', .9, 'M416 330v12'],
        [2.2, 'p', UP], [3.15, 'p', PS], [3.8, 'p', PG], [4.25, 'h', 1, 1094, 311, 28, 76],
        [4.9, 'p', UP], [5.85, 'p', PS], [6.5, 'p', PG], [6.95, 'r', 1080, 349], [6.95, 'm', 0],
        [7.5, 'p', DASH], [7.5, 'p', 'M1075 180V205H705V248'], [8.6, 'p', REPLY]
      ],
      idle: [
        [0, 'p', UP], [1, 'p', PS], [1.7, 'p', PG], [4, 'p', REPLY],
        [7, 'p', UP], [8, 'p', PS], [8.7, 'p', PG], [11, 'p', DASH], [14, 'w']
      ]
    }
  };

  // Desenhos simples da página inicial: deitado (hsec, hdev) e em pé no celular (hsecv, hdevv).
  const HIN = [60, 116, 172, 228].map(y => `M152 ${y}H184V144H226`);
  const HOUT = ['M452 144H476V84H514', 'M452 144H514', 'M452 144H476V204H486'], HAG = 'M496 204H514';
  FLOWS.hsec = {
    under: '[data-u]',
    story: [
      [0, 'p', HIN[0]], [.4, 'p', HIN[1]], [.8, 'p', HIN[2]], [1.1, 'p', HIN[3]],
      [1.6, 'h', 1.4, 229, 79, 222, 120],
      [2.8, 'h', 1.2, 229, 201, 222, 38], [2.9, 'r', 241, 220], [2.9, 'm', 0],
      [3.7, 'p', HOUT[0]], [3.7, 'p', HOUT[1]], [3.7, 'p', HOUT[2]],
      [4.15, 'f', 486, 192, 10, 24], [4.15, 'r', 491, 239], [4.15, 'm', 1], [4.5, 'p', HAG]
    ],
    idle: [
      [0, 'p', HIN[0]], [1.5, 'p', HOUT[1]], [3, 'p', HIN[2]], [4.5, 'p', HOUT[0]], [6, 'p', HIN[1]],
      [7.5, 'p', HOUT[2]], [7.95, 'p', HAG], [9, 'p', HIN[3]], [11, 'w']
    ]
  };
  const VIN = 'M170 116V146', VAG = 'M40 474H58';
  const VOUT = [378, 426].map(y => `M170 324V344H20V${y}H58`).concat('M170 324V344H20V474H30');
  FLOWS.hsecv = {
    under: '[data-u]',
    story: [
      [0, 'p', VIN], [.5, 'p', VIN], [1.1, 'h', 1.4, 41, 179, 258, 106],
      [2.3, 'h', 1.2, 41, 287, 258, 36], [2.4, 'r', 59, 304], [2.4, 'm', 0],
      [3.2, 'p', VOUT[0]], [3.2, 'p', VOUT[1]], [3.2, 'p', VOUT[2]],
      [4.35, 'f', 30, 462, 10, 24], [4.35, 'r', 35, 501], [4.35, 'm', 1], [4.6, 'p', VAG]
    ],
    idle: [
      [0, 'p', VIN], [1.5, 'p', VOUT[1]], [4, 'p', VIN], [5.5, 'p', VOUT[0]], [8, 'p', VIN],
      [9.5, 'p', VOUT[2]], [10.65, 'p', VAG], [13, 'w']
    ]
  };
  // Pacote perdido na rede, nova tentativa, e o mesmo evento chegando duas vezes ao banco.
  const devFlow = (lost, up, q, d, ticks, hl, ring) => ({
    under: '[data-u]',
    story: [
      [0, 'p', lost], [.5, 't', .6, ticks[0]], [.9, 'p', lost], [1.4, 't', .9, ticks[1]],
      [2.1, 'p', up], [2.7, 'p', q], [3.15, 'p', d], [3.6, 'h', 1, ...hl],
      [3.9, 'p', up], [4.5, 'p', q], [4.95, 'p', d], [5.4, 'r', ...ring], [5.4, 'm', 0]
    ],
    idle: [[0, 'p', up], [.6, 'p', q], [1.05, 'p', d], [3, 'p', lost], [4.5, 'p', up], [5.1, 'p', q], [5.55, 'p', d], [8, 'w']]
  });
  FLOWS.hdev = devFlow('M164 144H198l6-8 6 16', 'M164 144H198l6-8 6 16 6-16 6 8H296', 'M422 144H456', 'M554 144H584',
    ['M196 184v8', 'M202 184v8'], [588, 112, 84, 70], [630, 215]);
  FLOWS.hdevv = devFlow('M170 172V190l-8 6 16 6', 'M170 172V190l-8 6 16 6-16 6 8 6V244', 'M170 322V346', 'M170 404V428',
    ['M186 230v8', 'M192 230v8'], [128, 452, 84, 50], [170, 527]);

  const make = (tag, cls, at, parent) => {
    const e = document.createElementNS(NS, tag);
    e.setAttribute('class', cls);
    for (const k in at) e.setAttribute(k, at[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const box = ([x, y, width, height]) => ({x, y, width, height});

  function go(fl, e, kf, duration, delay, opt) {
    const a = e.animate(kf, Object.assign({duration, delay}, opt));
    fl.live.add(a);
    const off = () => fl.live.delete(a);
    a.finished.then(off, off);
    if (!fl.on) a.pause();
    return a.finished;
  }

  function step(fl, [t, k, ...a], t0, quiet) {
    const d = t0 + t * 1000, key = k + a.join(), get = f => fl.els[key] || (fl.els[key] = f());
    if (k === 'p') {
      const e = get(() => {
        const p = make('path', 'fxp', {d: a[0]}, fl.top), L = p.getTotalLength(), s = Math.min(18, L * .6);
        p.setAttribute('stroke-dasharray', `${s} ${L + s}`);
        p.setAttribute('stroke-dashoffset', s);
        return Object.assign(p, {L, s});
      });
      const o = quiet ? .5 : 1;
      return go(fl, e, [{strokeDashoffset: `${e.s}`, opacity: o}, {strokeDashoffset: `${-e.L}`, opacity: o}],
        Math.max(450, (e.L + e.s) / SPEED), d, {easing: 'linear'});
    }
    if (k === 'h') return go(fl, get(() => make('rect', 'fxh', box(a.slice(1)), fl.under)), FADE, a[0] * 1000, d);
    if (k === 't') return go(fl, get(() => make('path', 'fxt', {d: a[1]}, fl.top)), FADE, a[0] * 1000, d);
    if (k === 'f') return go(fl, get(() => make('rect', 'fxf', box(a), fl.top)), fade(.28), 1200, d);
    if (k === 'r') return go(fl, get(() => make('rect', 'fxr', box([a[0] - 3, a[1] - 3, 6, 6]), fl.top)), RING, 900, d,
      {iterations: 2, easing: 'ease-out'});
    if (k === 'm') { const m = fl.svg.querySelectorAll('.mk')[a[0]]; if (m) go(fl, m, PULSE, 2400, d, {iterations: Infinity, fill: 'backwards'}); return; }
    return go(fl, fl.top, [{opacity: 1}, {opacity: 1}], 1, d);
  }

  const play = (fl, steps, t0, quiet) => Promise.all(steps.map(s => step(fl, s, t0, quiet)));
  async function run(fl, t0) {
    try {
      await play(fl, fl.f.story, t0);
      for (;;) await play(fl, fl.f.idle, 1500, 1);
    } catch (e) { /* cancelado: movimento reduzido ligado */ }
  }

  let last = -1e4;
  function sync(fl) {
    const on = fl.vis && !document.hidden;
    if (on === fl.on) return;
    fl.on = on;
    if (on && !fl.started) {
      const now = performance.now();
      fl.started = 1;
      fl.svg.classList.add('fxon');
      run(fl, now - last < 300 ? 1700 : 500);
      last = now;
      return;
    }
    fl.live.forEach(a => on ? a.playState === 'paused' && a.play() : a.pause());
  }

  const ro = window.ResizeObserver && new ResizeObserver(es => es.forEach(e => {
    const s = e.contentRect.width / ((e.target.viewBox && e.target.viewBox.baseVal.width) || 1200);
    if (s) e.target.style.setProperty('--fxk', Math.min(2.2, Math.max(1, .8 / s)).toFixed(2));
  }));
  const io = new IntersectionObserver(es => es.forEach(e => {
    e.target.fl.vis = e.isIntersecting && e.intersectionRatio > .15;
    sync(e.target.fl);
  }), {threshold: [0, .2]});
  const flows = [];
  document.querySelectorAll('svg[data-flow]').forEach(svg => {
    const f = FLOWS[svg.dataset.flow];
    if (!f) return;
    const under = make('g', 'fxu', {'aria-hidden': 'true'}), anchor = svg.querySelector(f.under);
    if (anchor) anchor.after(under); else svg.prepend(under);
    svg.fl = {svg, f, under, top: make('g', 'fxl', {'aria-hidden': 'true'}, svg), live: new Set(), els: {}, on: false};
    flows.push(svg.fl);
    if (ro) ro.observe(svg);
    io.observe(svg);
  });
  document.addEventListener('visibilitychange', () => flows.forEach(sync));

  // Fig. 02: entra desenhando uma vez, só ao rolar até ela (se já estiver na tela, fica como está).
  const dio = new IntersectionObserver(es => es.forEach(e => {
    const t = e.target;
    if (!t.seen) { t.seen = 1; if (e.isIntersecting) dio.unobserve(t); return; }
    if (e.intersectionRatio < .3) return;
    dio.unobserve(t);
    const ease = 'cubic-bezier(.19,1,.22,1)';
    t.querySelectorAll('rect.fk').forEach((c, i) => c.animate([{transform: 'scaleY(0)'}, {transform: 'none'}],
      {duration: 600, delay: i * 70, easing: ease, fill: 'backwards'}));
    t.querySelectorAll('.lr2').forEach(c => c.animate([{opacity: 0}, {opacity: 1}], {duration: 400, delay: 650, fill: 'backwards'}));
    t.querySelectorAll('.cell').forEach((c, i) => c.animate([{opacity: 0}, {opacity: 1}],
      {duration: 400, delay: i * 12, easing: ease, fill: 'backwards'}));
  }), {threshold: [0, .35]});
  document.querySelectorAll('[data-draw]').forEach(t => dio.observe(t));

  if (rm.addEventListener) rm.addEventListener('change', () => {
    if (!rm.matches) return;
    io.disconnect(); dio.disconnect(); if (ro) ro.disconnect();
    if (document.getAnimations) document.getAnimations().forEach(a => a.cancel());
    flows.forEach(fl => { fl.live.forEach(a => a.cancel()); fl.under.remove(); fl.top.remove(); fl.svg.classList.remove('fxon'); });
  });
})();

/* Seções que começam abaixo da dobra sobem de leve ao entrar na tela.
   O que já está visível ao abrir fica como está; sem JavaScript ou com movimento reduzido, nada muda. */
(() => {
  const els = document.querySelectorAll('[data-rv]');
  if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), {threshold: .12, rootMargin: '0px 0px -6% 0px'});
  els.forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight * .9) return;
    el.classList.add('rv');
    io.observe(el);
  });
})();

/* Nome do rodapé: as letras sobem uma a uma quando a faixa aparece.
   Sem JavaScript ou com movimento reduzido, ficam paradas no lugar. */
(() => {
  const el = document.querySelector('.wmf');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  el.classList.add('wm-ready');
  const io = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { el.classList.add('is-in'); io.disconnect(); }
  }, {threshold: .3});
  io.observe(el);
})();