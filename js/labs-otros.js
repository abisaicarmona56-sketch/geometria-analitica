/* Laboratorios 17–19: coordenadas polares, ecuaciones paramétricas y el espacio 3D. */
(function () {
  'use strict';
  const { $, fmt, nice, tex, rows, slider, deg, rad, playButton, boot } = GA;
  const C = window.PC;

  /* ---------- 17. Coordenadas polares ---------- */
  function labPolar() {
    const sc = $('s-pol-c'), a = slider('s-pol-a', v => v.toFixed(1)), n = slider('s-pol-n', v => v.toFixed(1)), tm = slider('s-pol-t', v => v.toFixed(2));
    const play = playButton($('b-pol-anim'), ['▶ Dibujar paso a paso', '⏹ Detener']);
    const lemn = (t) => { const v = a.v * a.v * Math.cos(2 * t); return v >= 0 ? Math.sqrt(v) : NaN; };
    const curves = {
      rosa: { r: (t) => a.v * Math.cos(n.v * t), eq: () => `r=${fmt(a.v)}\\cos(${fmt(n.v)}\\theta)`, note: () => Number.isInteger(n.v) ? `Rosa de ${n.v % 2 ? n.v : 2 * n.v} pétalos` : 'n no entero: la curva no se cierra en 2π' },
      card: { r: (t) => a.v * (1 + Math.cos(t)), eq: () => `r=${fmt(a.v)}(1+\\cos\\theta)`, note: () => 'Cardioide (forma de corazón)' },
      limacon: { r: (t) => n.v + a.v * Math.cos(t), eq: () => `r=${fmt(n.v)}+${fmt(a.v)}\\cos\\theta`, note: () => n.v < a.v ? 'b < a: caracol con lazo interior' : n.v === a.v ? 'b = a: cardioide' : n.v < 2 * a.v ? 'a < b < 2a: caracol con hendidura' : 'b ≥ 2a: caracol convexo' },
      lemn: { r: lemn, eq: () => `r^2=${fmt(a.v * a.v)}\\cos 2\\theta`, note: () => 'Lemniscata de Bernoulli (∞)' },
      arq: { r: (t) => a.v * 0.2 * t, eq: () => `r=${fmt(a.v * 0.2)}\\,\\theta`, note: () => 'Espiral de Arquímedes: separación constante entre vueltas' },
      log: { r: (t) => a.v * 0.2 * Math.exp(0.15 * t), eq: () => `r=${fmt(a.v * 0.2)}\\,e^{0.15\\theta}`, note: () => 'Espiral logarítmica (concha de nautilo)' },
      conica: { r: (t) => (n.v * a.v * 0.5) / (1 - n.v * Math.cos(t)), eq: () => `r=\\frac{(${fmt(n.v)})(${fmt(a.v * 0.5)})}{1-${fmt(n.v)}\\cos\\theta}`, note: () => n.v < 1 ? 'e < 1: elipse' : n.v === 1 ? 'e = 1: parábola' : 'e > 1: hipérbola' },
    };
    const p = new Plot($('c-polar'), {
      range: 10,
      draw(P) {
        for (let r = 2; r <= 12; r += 2) P.circle(0, 0, r, '#efe9dc', 1);
        for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; P.segment(0, 0, 14 * Math.cos(t), 14 * Math.sin(t), '#efe9dc', 1); }
        const cv = curves[sc.value], th = tm.v;
        if (sc.value === 'lemn') {
          P.polar(lemn, 0, th, C.blue, 2.5, 2000);
          P.polar(t => -lemn(t), 0, th, C.blue, 2.5, 2000);
        } else {
          P.polar(cv.r, 0, th, C.blue, 2.5, 2500);
        }
        const r = cv.r(th);
        P.arc(0, 0, 24, 0, th % (2 * Math.PI), C.gold, 2);
        P.text('θ', 0, 0, C.gold, 28, -6);
        if (isFinite(r)) {
          if (r < 0) P.segment(0, 0, -r * Math.cos(th), -r * Math.sin(th), C.gold, 1.5, [4, 4]); // dirección de θ
          P.segment(0, 0, r * Math.cos(th), r * Math.sin(th), C.red, 2);
          P.point(r * Math.cos(th), r * Math.sin(th), C.red, '');
        }
      }
    });
    function out() {
      const cv = curves[sc.value], th = tm.v, r = cv.r(th);
      $('o-pol').innerHTML = `<div>${tex(cv.eq())}</div><div><b>${cv.note()}</b></div>
        <div>${tex(`\\oro{\\theta=${fmt(th, 2)}\\text{ rad}=${fmt(deg(th), 1)}^\\circ}\\ \\Rightarrow\\ \\rojo{r=${isFinite(r) ? fmt(r, 2) : '\\text{no existe}'}}`)}</div>` +
        (r < 0 ? '<div class="hint">r es negativo: en lugar de avanzar en la dirección de θ (línea punteada), el punto se dibuja en la dirección <b>opuesta</b>.</div>' : '');
    }
    const upd = () => { out(); p.render(); };
    [a, n].forEach(s => s.on(upd));
    tm.on(() => { play.stop(); upd(); });
    const full = () => sc.value === 'arq' || sc.value === 'log' ? 12.57 : 6.28;
    sc.addEventListener('change', () => {
      const defs = { rosa: [5, 3], card: [4, 1], limacon: [4, 2], lemn: [7, 1], arq: [5, 1], log: [5, 1], conica: [6, 0.6] };
      [a.v, n.v] = defs[sc.value];
      play.stop();
      tm.v = full();
      upd();
    });
    $('b-pol-anim').onclick = () => {
      if (play.playing) { play.stop(); return; }
      const end = full();
      play.start(5000, (q) => { tm.v = Math.max(0.01, q * end); upd(); });
    };
    $('b-pol-xy').onclick = () => {
      const x = +$('i-pol-x').value, y = +$('i-pol-y').value;
      let th = deg(Math.atan2(y, x)); if (th < 0) th += 360;
      $('o-pol-conv').innerHTML = rows([['r', `\\sqrt{${fmt(x)}^2+${fmt(y)}^2}=${nice(Math.hypot(x, y))}`], ['θ', `${fmt(th, 3)}^\\circ = ${fmt(rad(th), 4)}\\text{ rad}`]]);
    };
    $('b-pol-rt').onclick = () => {
      const r = +$('i-pol-r').value, d = +$('i-pol-th').value, th = rad(d);
      $('o-pol-conv').innerHTML = rows([['x', `${fmt(r)}\\cos(${fmt(d)}^\\circ)=${fmt(r * Math.cos(th))}`], ['y', `${fmt(r)}\\sin(${fmt(d)}^\\circ)=${fmt(r * Math.sin(th))}`]]);
    };
    upd();
  }

  /* ---------- 18. Ecuaciones paramétricas ---------- */
  function labParam() {
    const sc = $('s-par2-c'), ts = slider('s-par2-t', v => v.toFixed(2));
    const play = playButton($('b-par2-play'), ['▶ Animar', '⏸ Pausa']);
    const R = 1.4, x0 = 8.8;
    const curves = {
      cic: { x: t => R * (t - Math.sin(t)) - x0, y: t => R * (1 - Math.cos(t)), t1: 4 * Math.PI, dx: x0, dy: 0, eq: 'x=r(t-\\sin t),\\quad y=r(1-\\cos t)', note: 'Trayectoria de un punto en el borde de una rueda que rueda sin deslizar.',
        extra(P, t) { const cx = R * t - x0; P.circle(cx, R, R, C.grey, 1.2); P.segment(cx, R, this.x(t), this.y(t), C.grey, 1.2); P.segment(-10, 0, 10, 0, C.ink, 1.5); } },
      elip: { x: t => 7 * Math.cos(t), y: t => 4 * Math.sin(t), t1: 2 * Math.PI, dx: 0, dy: 0, eq: 'x=7\\cos t,\\quad y=4\\sin t', note: 'Eliminando t: x²/49 + y²/16 = 1.',
        extra(P, t) { P.circle(0, 0, 7, '#ddd', 1); P.circle(0, 0, 4, '#ddd', 1); P.segment(0, 0, 7 * Math.cos(t), 7 * Math.sin(t), C.grey, 1); } },
      liss: { x: t => 7 * Math.sin(3 * t + Math.PI / 2), y: t => 7 * Math.sin(2 * t), t1: 2 * Math.PI, dx: 0, dy: 0, eq: 'x=7\\sin(3t+\\tfrac{\\pi}{2}),\\quad y=7\\sin 2t', note: 'Curvas de Lissajous: la suma de dos movimientos de vaivén.' },
      epi: { x: t => 4 * Math.cos(t) - Math.cos(4 * t), y: t => 4 * Math.sin(t) - Math.sin(4 * t), t1: 2 * Math.PI, dx: 0, dy: 0, eq: 'x=4\\cos t-\\cos 4t,\\quad y=4\\sin t-\\sin 4t', note: 'Epicicloide de 3 cúspides: un círculo de radio 1 rueda por fuera de uno de radio 3.',
        extra(P, t) { P.circle(0, 0, 3, C.grey, 1.2); P.circle(4 * Math.cos(t), 4 * Math.sin(t), 1, C.grey, 1.2); } },
      hipo: { x: t => 7 * Math.cos(t) ** 3, y: t => 7 * Math.sin(t) ** 3, t1: 2 * Math.PI, dx: 0, dy: 0, eq: 'x=7\\cos^3 t,\\quad y=7\\sin^3 t', note: 'Astroide: x^(2/3) + y^(2/3) = 7^(2/3).',
        extra(P, t) { P.circle(0, 0, 7, C.grey, 1.2); P.circle(5.25 * Math.cos(t), 5.25 * Math.sin(t), 1.75, C.grey, 1.2); } },
      tiro: { x: t => 12 * Math.cos(rad(55)) * t - 9, y: t => 12 * Math.sin(rad(55)) * t - 4.9 * t * t - 3, t1: 2 * 12 * Math.sin(rad(55)) / 9.8, dx: 9, dy: 3, eq: 'x=v_0\\cos\\alpha\\,t,\\quad y=v_0\\sin\\alpha\\,t-\\tfrac12 g t^2', note: 'v₀ = 12 m/s, α = 55°, g = 9.8 m/s². La trayectoria es una parábola.',
        extra(P) { P.segment(-10, -3, 10, -3, C.ink, 1.5); } },
    };
    const p = new Plot($('c-param'), {
      range: 10,
      draw(P) {
        const cv = curves[sc.value], t = ts.v * cv.t1;
        P.param(cv.x, cv.y, 0, cv.t1, '#e2dccb', 1.5, 800);
        if (t > 0) P.param(cv.x, cv.y, 0, t, C.blue, 2.5, Math.max(2, Math.round(800 * ts.v)));
        if (cv.extra) cv.extra(P, t);
        P.point(cv.x(t), cv.y(t), C.red, '');
      }
    });
    function out() {
      const cv = curves[sc.value], t = ts.v * cv.t1;
      $('o-param').innerHTML = `<div>${tex(cv.eq)}</div><div>${tex(`t=${fmt(t, 2)}\\Rightarrow (${fmt(cv.x(t) + cv.dx, 2)},\\,${fmt(cv.y(t) + cv.dy, 2)})`)}</div><div class="hint">${cv.note}</div>`;
    }
    const upd = () => { out(); p.render(); };
    ts.on(() => { play.stop(); upd(); });
    sc.addEventListener('change', () => { play.stop(); ts.v = 1; upd(); });
    $('b-par2-play').onclick = () => {
      if (play.playing) { play.stop(); return; }
      const from = ts.v >= 1 ? 0 : ts.v;
      play.start(5000 * (1 - from), (q) => { ts.v = from + (1 - from) * q; upd(); });
    };
    upd();
  }

  /* ---------- 19. Un punto en el espacio ---------- */
  function lab3D() {
    const sx = slider('s-3d-x'), sy = slider('s-3d-y'), sz = slider('s-3d-z'), kd = $('k-3d-d');
    const AX = [['x', C.red, [1, 0, 0]], ['y', C.green, [0, 1, 0]], ['z', C.blue, [0, 0, 1]]];
    const view = new View3D($('c-3d'), {
      yaw: -2.0, pitch: 0.42, zoom: 0.17,
      draw(V) {
        for (let i = -4; i <= 4; i++) { // cuadrícula del plano xy
          V.line([i, -4, 0], [i, 4, 0], '#ece6d8', 1);
          V.line([-4, i, 0], [4, i, 0], '#ece6d8', 1);
        }
        AX.forEach(([name, col, u]) => {
          V.line(u.map(c => -5 * c), [0, 0, 0], col + '66', 1.5, [5, 4]);
          V.arrow([0, 0, 0], u.map(c => 5.5 * c), col, 2.2);
          V.text(name, u.map(c => 5.9 * c), col, -4, 4, 'italic 700 16px Georgia, serif');
          for (let i = 1; i <= 4; i++) V.text(String(i), u.map(c => i * c), '#8a8f9c', 3, 12, '10.5px ui-monospace, monospace');
        });
        const x = sx.v, y = sy.v, z = sz.v;
        // caja que forma el punto con los planos coordenados
        const corners = [[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0], [0, 0, z], [x, 0, z], [x, y, z], [0, y, z]];
        [[1, 5], [3, 7], [4, 5], [4, 7], [5, 6], [7, 6], [2, 6]].forEach(([i, j]) => V.line(corners[i], corners[j], '#9aa1b1', 1, [3, 3]));
        V.poly([[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0]], null, 'rgba(42,93,159,.08)');
        // camino: primero x, luego y, luego z
        V.arrow([0, 0, 0], [x, 0, 0], C.red, 3.5);
        V.arrow([x, 0, 0], [x, y, 0], C.green, 3.5);
        V.arrow([x, y, 0], [x, y, z], C.blue, 3.5);
        if (kd.checked) {
          V.line([0, 0, 0], [x, y, z], C.purple, 2.5);
          V.text('d', [x / 2, y / 2, z / 2], C.purple, 6, -6, '700 14px Inter, sans-serif');
        }
        V.dot([x, y, 0], '#9aa1b1', 3.5);
        V.dot([x, y, z], C.ink, 6);
        V.text(`P(${fmt(x)}, ${fmt(y)}, ${fmt(z)})`, [x, y, z], C.ink, 9, -9);
      }
    });
    function octant(x, y, z) {
      if (x === 0 || y === 0 || z === 0) return 'sobre un plano coordenado (no está en ningún octante)';
      const tbl = { '+++': 'I', '-++': 'II', '--+': 'III', '+-+': 'IV', '++-': 'V', '-+-': 'VI', '---': 'VII', '+--': 'VIII' };
      return 'en el octante ' + tbl[[x, y, z].map(v => v > 0 ? '+' : '-').join('')];
    }
    function out() {
      const x = sx.v, y = sy.v, z = sz.v;
      $('o-3d').innerHTML = `<div>${tex(`P(\\rojo{${fmt(x)}},\\,\\verde{${fmt(y)}},\\,\\azul{${fmt(z)}})`)} está <b>${octant(x, y, z)}</b>.</div>
        <div class="hint">Camino: avanza <b style="color:#c2412d">${fmt(x)} en x</b>, luego <b style="color:#2f7d4f">${fmt(y)} en y</b> y por último <b style="color:#2a5d9f">${fmt(z)} en z</b> (arriba o abajo).</div>` +
        (kd.checked ? rows([['Distancia al origen', `\\morado{d}=\\sqrt{(${fmt(x)})^2+(${fmt(y)})^2+(${fmt(z)})^2}=${nice(Math.hypot(x, y, z))}`]]) : '');
    }
    [sx, sy, sz].forEach(s => s.on(() => { out(); view.render(); }));
    kd.addEventListener('change', () => { out(); view.render(); });
    out(); view.render();
  }

  boot.push(labPolar, labParam, lab3D);
})();
