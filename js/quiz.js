/* Autoevaluación: preguntas numéricas y preguntas visuales con gráficas. */
(function () {
  'use strict';
  const { $, fmt, nice, tex, poly, shift, rnd, pick, shuffle, renderMath, boot } = GA;
  const C = window.PC;
  const rndNZ = (a, b) => { let v; do v = rnd(a, b); while (v === 0); return v; };
  const frac = (p, q) => { const g = GA.gcd(p, q); p /= g; q /= g; return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`; };
  // (x-h)^2/d, sin denominador cuando d = 1
  const term = (v, h, d) => d === 1 ? `${shift(v, h)}^2` : `\\frac{${shift(v, h)}^2}{${d}}`;

  /* ---------- Preguntas numéricas ---------- */
  const TEXT = [
    () => { const tri = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); const x1 = rnd(-5, 5), y1 = rnd(-5, 5); const sx = pick([1, -1]), sy = pick([1, -1]);
      return { q: `Distancia entre $(${x1},${y1})$ y $(${x1 + sx * tri[0]},${y1 + sy * tri[1]})$:`, ok: `${tri[2]}`, bad: [`${tri[0] + tri[1]}`, `${tri[2] + 1}`, `\\sqrt{${tri[2]}}`], why: `$\\sqrt{${tri[0]}^2+${tri[1]}^2}=${tri[2]}$` }; },
    () => { const x1 = rnd(-8, 8), y1 = rnd(-8, 8), x2 = x1 + 2 * rnd(-4, 4), y2 = y1 + 2 * rndNZ(-4, 4);
      return { q: `Punto medio entre $(${x1},${y1})$ y $(${x2},${y2})$:`, ok: `(${(x1 + x2) / 2},${(y1 + y2) / 2})`, bad: [`(${x2 - x1},${y2 - y1})`, `(${(x2 - x1) / 2},${(y2 - y1) / 2})`, `(${(x1 + x2) / 2},${-(y1 + y2) / 2})`], why: 'Promedia las coordenadas.', dedupe: true }; },
    () => { const m = rndNZ(-4, 4) / rndNZ(-4, 4);
      return { q: `Pendiente de una recta perpendicular a una de pendiente $${nice(m)}$:`, ok: nice(-1 / m), bad: [nice(m), nice(-m), nice(1 / m)], why: '$m_1 m_2=-1$: voltea la fracción y cambia el signo.', dedupe: true }; },
    () => { const h = rnd(-6, 6), k = rnd(-6, 6), r = rnd(1, 7); const D = -2 * h, E = -2 * k, F = h * h + k * k - r * r;
      return { q: `Centro y radio de $x^2+y^2${poly([[D, 'x'], [E, 'y'], [F, '']]).replace(/^(?!-)/, '+')}=0$:`, ok: `C(${h},${k}),\\ r=${r}`, bad: [`C(${-h},${-k}),\\ r=${r}`, `C(${h},${k}),\\ r=${r * r}`, `C(${D},${E}),\\ r=${r}`], why: '$h=-D/2,\\ k=-E/2,\\ r=\\frac12\\sqrt{D^2+E^2-4F}$', dedupe: true }; },
    () => { const opts = [[1, 0, 1, 'Circunferencia'], [rnd(2, 5), 0, 1, 'Elipse'], [1, 0, -rnd(1, 5), 'Hipérbola'], [0, 0, rnd(1, 4), 'Parábola'], [1, 2, 1, 'Parábola'], [0, rnd(1, 5), 0, 'Hipérbola'], [2, 1, 3, 'Elipse']];
      const [A, B, Cc, ans] = pick(opts);
      return { q: `¿Qué cónica representa $${poly([[A, 'x^2'], [B, 'xy'], [Cc, 'y^2'], [rnd(-5, 5), 'x'], [rnd(1, 5), 'y'], [-rnd(1, 9), '']])}=0$? (no degenerada)`, ok: `\\text{${ans}}`, bad: ['Circunferencia', 'Elipse', 'Parábola', 'Hipérbola'].filter(s => s !== ans).map(s => `\\text{${s}}`), why: `$B^2-4AC=${B * B - 4 * A * Cc}$` }; },
    () => { const p = rndNZ(-4, 4), vert = Math.random() < 0.5;
      return { q: `Foco de la parábola $${vert ? 'x^2' : 'y^2'}=${4 * p}${vert ? 'y' : 'x'}$:`, ok: vert ? `(0,${p})` : `(${p},0)`, bad: vert ? [`(${p},0)`, `(0,${4 * p})`, `(0,${-p})`] : [`(0,${p})`, `(${4 * p},0)`, `(${-p},0)`], why: `$4p=${4 * p}\\Rightarrow p=${p}$` }; },
    () => { const [a, b, c] = pick([[5, 4, 3], [5, 3, 4], [13, 12, 5], [10, 8, 6], [17, 15, 8]]);
      return { q: `Excentricidad de $\\frac{x^2}{${a * a}}+\\frac{y^2}{${b * b}}=1$:`, ok: frac(c, a), bad: [frac(b, a), frac(a, c), frac(c, b)], why: `$c=\\sqrt{${a * a}-${b * b}}=${c}$, así que $e=\\frac ca=${frac(c, a)}$`, dedupe: true }; },
    () => { const tri = pick([[3, 4, 5], [6, 8, 10]]); const x = rnd(-3, 3), y = rnd(-3, 3); const val = rnd(1, 4) * tri[2]; const Cc = val - tri[0] * x - tri[1] * y;
      return { q: `Distancia del punto $(${x},${y})$ a la recta $${poly([[tri[0], 'x'], [tri[1], 'y'], [Cc, '']])}=0$:`, ok: `${val / tri[2]}`, bad: [`${val}`, `${val / tri[2] + 1}`, `${nice(val / Math.sqrt(tri[0] + tri[1]))}`], why: `$\\frac{|${val}|}{\\sqrt{${tri[0] ** 2}+${tri[1] ** 2}}}=${val / tri[2]}$`, dedupe: true }; },
    () => { const a = rnd(2, 6), b = rnd(1, 6);
      return { q: `Asíntotas de $\\frac{x^2}{${a * a}}-\\frac{y^2}{${b * b}}=1$:`, ok: `y=\\pm${nice(b / a)}x`, bad: [`y=\\pm${nice(a / b)}x`, `y=\\pm${nice((b * b) / (a * a))}x`, `y=\\pm${a * b}x`], why: '$y=\\pm\\frac ba x$', dedupe: true }; },
    () => { const x = rnd(-6, 6), y = rnd(-6, 6), m = rndNZ(-4, 4), b = y - m * x;
      return { q: `Ecuación de la recta con pendiente $${m}$ que pasa por $(${x},${y})$:`, ok: `y=${poly([[m, 'x'], [b, '']])}`, bad: [`y=${poly([[m, 'x'], [-b, '']])}`, `y=${poly([[-m, 'x'], [b, '']])}`, `y=${poly([[m, 'x'], [y + m * x, '']])}`], why: `$y-(${y})=${m}(x-(${x}))$`, dedupe: true }; },
    // Ángulos y áreas
    () => { const [m1, m2, al] = pick([['\\tfrac12', '3', 45], ['3', '\\tfrac12', 135], ['\\tfrac13', '2', 45], ['2', '\\tfrac13', 135], ['-\\tfrac12', '\\tfrac13', 45], ['2', '-3', 45], ['-3', '2', 135], ['-2', '-\\tfrac13', 45], ['-\\tfrac13', '-2', 135], ['\\tfrac23', '-\\tfrac32', 90]]);
      return { q: `$\\ell_1$ tiene pendiente $${m1}$ y $\\ell_2$ tiene pendiente $${m2}$. ¿Cuánto mide el ángulo de $\\ell_1$ a $\\ell_2$?`, ok: `${al}^\\circ`, bad: [45, 90, 135, 60].filter(v => v !== al).map(v => `${v}^\\circ`), why: al === 90 ? '$m_1m_2=-1$: son perpendiculares.' : `$\\tan\\alpha=\\frac{m_2-m_1}{1+m_2m_1}=${al === 45 ? 1 : -1}$, así que $\\alpha=${al}^\\circ$.` }; },
    () => { let a, b, c, d, D; do { a = rnd(1, 7); b = rnd(-3, 4); c = rnd(-4, 4); d = rnd(1, 7); D = a * d - b * c; } while (D <= 0 || !b || !c);
      return { q: `Área del triángulo de vértices $(0,0)$, $(${a},${b})$ y $(${c},${d})$:`, ok: `${nice(D / 2)}\\ u^2`, bad: [`${D}\\ u^2`, `${nice(Math.abs(a * d + b * c) / 2)}\\ u^2`, `${nice(D / 2 + 2)}\\ u^2`], why: `$\\frac12\\left[(${a})(${d})-(${c})(${b})\\right]=\\frac12(${D})$`, dedupe: true }; },
    // Los dos problemas
    () => { const k = rnd(2, 9), S = ['\\text{solo al eje X}', '\\text{solo al eje Y}', '\\text{solo al origen}', '\\text{a ninguno}'];
      const [e, j, why] = pick([[`x^2-y-${k}=0`, 1, 'Solo $x$ está al cuadrado: al cambiar $x$ por $-x$ queda igual.'], [`y^2-${k}x=0`, 0, 'Solo $y$ está al cuadrado: al cambiar $y$ por $-y$ queda igual.'], [`xy=${k}`, 2, 'Queda igual solo cuando cambias los dos signos: $(-x)(-y)=xy$.'], [`y=x^3-${k}x`, 2, 'Al cambiar los dos signos y multiplicar por $-1$ sale la misma ecuación.'], [`xy-x-${k}=0`, 3, 'Con cualquiera de los tres cambios sale una ecuación distinta.']]);
      return { q: `¿Respecto a qué es simétrica la gráfica de $${e}$?`, ok: S[j], bad: S.filter((_, i) => i !== j), why }; },
    () => { const a = rndNZ(-6, 6), b = rnd(2, 5); let n; do n = rndNZ(-6, 6); while (n === -a * b);
      return { q: `Asíntota vertical de $y=\\frac{${poly([[b, 'x'], [n, '']])}}{${poly([[1, 'x'], [-a, '']])}}$:`, ok: `x=${a}`, bad: [`x=${-a}`, `y=${b}`, `y=${a}`], why: `El denominador vale 0 cuando $x=${a}$. (La horizontal es $y=${b}$.)`, dedupe: true }; },
    () => { const a = rndNZ(-6, 6), b = rndNZ(-6, 6), g = GA.gcd(a, b), s = b < 0 ? -1 : 1, A = s * b / g, B = s * a / g, K = -s * a * b / g;
      return { q: `¿En qué punto corta al eje X la recta $${poly([[A, 'x'], [B, 'y'], [K, '']])}=0$?`, ok: `(${a},0)`, bad: [`(0,${b})`, `(${-a},0)`, `(0,${a})`], why: `En el eje X se cumple $y=0$: $${poly([[A, 'x'], [K, '']])}=0$, así que $x=${a}$.`, dedupe: true }; },
    // Forma normal
    () => { const [A, B, n] = pick([[3, 4, 5], [4, -3, 5], [5, 12, 13], [6, 8, 10], [12, -5, 13]]), p = rnd(2, 4), s = pick([1, -1]);
      return { q: `En la forma normal de $${poly([[A, 'x'], [B, 'y'], [-s * p * n, '']])}=0$, ¿cuánto vale $p$?`, ok: `${p}`, bad: [`${p * n}`, `${n}`, `${-p}`], why: `$p$ es la distancia del origen a la recta: $\\frac{${p * n}}{\\sqrt{${A * A}+${B * B}}}=${p}$. Nunca es negativa.`, dedupe: true }; },
    // Cónicas
    () => { const a = rnd(2, 6), b = rnd(2, 6), x = (d) => `\\frac{x^2}{${d}}`, y = (d) => `\\frac{y^2}{${d}}`;
      return { q: `Hipérbola conjugada de $${x(a * a)}-${y(b * b)}=1$:`, ok: `${y(b * b)}-${x(a * a)}=1`, bad: [`${y(a * a)}-${x(b * b)}=1`, `${x(b * b)}-${y(a * a)}=1`, `${x(a * a)}+${y(b * b)}=1`], why: 'Se cambian los signos y cada denominador se queda con su letra.', dedupe: true }; },
    () => { const [a, b, el] = pick([[5, 4, 1], [5, 3, 1], [4, 2, 1], [6, 3, 1], [3, 2, 1], [4, 3, 0], [3, 4, 0], [2, 3, 0], [6, 4, 0]]);
      return { q: `Longitud del lado recto de la ${el ? 'elipse' : 'hipérbola'} $\\frac{x^2}{${a * a}}${el ? '+' : '-'}\\frac{y^2}{${b * b}}=1$:`, ok: frac(2 * b * b, a), bad: [frac(2 * a * a, b), frac(b * b, a), frac(2 * b, a)], why: `$LR=\\frac{2b^2}{a}=\\frac{2(${b * b})}{${a}}=${frac(2 * b * b, a)}$`, dedupe: true }; },
  ];

  /* ---------- Preguntas visuales ---------- */
  function hyp(P, h, k, a, b, horiz) {
    const rx = horiz ? a : b, ry = horiz ? b : a;
    P.lineThrough(h, k, h + rx, k + ry, '#8a8f9c80', 1, [4, 4]);
    P.lineThrough(h, k, h + rx, k - ry, '#8a8f9c80', 1, [4, 4]);
    if (horiz) {
      P.param(s => h + a * Math.cosh(s), s => k + b * Math.sinh(s), -3, 3, C.blue, 3, 300);
      P.param(s => h - a * Math.cosh(s), s => k + b * Math.sinh(s), -3, 3, C.blue, 3, 300);
    } else {
      P.param(s => h + b * Math.sinh(s), s => k + a * Math.cosh(s), -3, 3, C.blue, 3, 300);
      P.param(s => h + b * Math.sinh(s), s => k - a * Math.cosh(s), -3, 3, C.blue, 3, 300);
    }
    P.point(h, k, C.ink, '');
  }
  function ell(P, h, k, rx, ry) {
    P.param(s => h + rx * Math.cos(s), s => k + ry * Math.sin(s), 0, 2 * Math.PI, C.blue, 3, 200);
    P.point(h, k, C.ink, '');
  }
  const VIS = [
    function recta() {
      const m = pick([1, 2, 3, -1, -2, -3, 0.5, -0.5]), b = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
      const mk = (mm, bb) => ({ tex: `y=${poly([[mm, 'x'], [bb, '']])}`, draw: P => { P.fn(x => mm * x + bb, C.blue, 3); P.point(0, bb, C.green, ''); } });
      return { ok: mk(m, b), bad: [mk(-m, b), mk(m, -b), mk(-m, -b)], why: `Mira dónde corta al eje Y (ahí está $b=${b}$) y si la recta sube o baja (el signo de $m$).` };
    },
    function circunferencia() {
      let h, k; do { h = rnd(-3, 3); k = rnd(-3, 3); } while (!h || !k || Math.abs(h) === Math.abs(k));
      const r = rnd(2, 3);
      const mk = (hh, kk, rr, rtxt) => ({ tex: `${shift('x', hh)}^2+${shift('y', kk)}^2=${rtxt ?? rr * rr}`, draw: P => { P.circle(hh, kk, rr, C.blue, 3); P.point(hh, kk, C.blue, ''); } });
      return { ok: mk(h, k, r), bad: [mk(-h, -k, r), mk(k, h, r), mk(h, k, Math.sqrt(r), r)], why: `En $(x-h)^2+(y-k)^2=r^2$ el centro es $(h,k)$: ¡cuidado con los signos! Aquí el centro es $(${h},${k})$ y el radio es $${r}$ porque $r^2=${r * r}$.` };
    },
    function parabola() {
      const h = pick([-2, -1, 1, 2]), k = pick([-2, -1, 1, 2]), p = pick([0.5, 1, -0.5, -1]), vert = Math.random() < 0.5;
      const mk = (v, hh, kk, pp) => ({
        tex: v ? `${shift('x', hh)}^2=${fmt(4 * pp)}${shift('y', kk)}` : `${shift('y', kk)}^2=${fmt(4 * pp)}${shift('x', hh)}`,
        draw: P => {
          if (v) P.fn(x => kk + (x - hh) ** 2 / (4 * pp), C.blue, 3);
          else P.param(t => hh + t * t / (4 * pp), t => kk + t, -20, 20, C.blue, 3, 600);
          P.point(hh, kk, C.ink, '');
        }
      });
      return { ok: mk(vert, h, k, p), bad: [mk(vert, h, k, -p), mk(!vert, h, k, p), mk(vert, -h, -k, p)], why: `${vert ? 'Si la <i>x</i> está al cuadrado, abre hacia arriba o hacia abajo' : 'Si la <i>y</i> está al cuadrado, abre hacia la derecha o la izquierda'}; el signo de $4p$ dice hacia dónde. El vértice es $(${h},${k})$.` };
    },
    function elipse() {
      const h = pick([-2, -1, 0, 1, 2]), k = pick([-2, -1, 1, 2]), A = pick([3, 4]), B = pick([1, 2]), horiz = Math.random() < 0.5;
      const rx = horiz ? A : B, ry = horiz ? B : A;
      const mk = (hh, kk, a2, b2, minus) => ({
        tex: `${term('x', hh, a2 * a2)}${minus ? '-' : '+'}${term('y', kk, b2 * b2)}=1`,
        draw: P => minus ? hyp(P, hh, kk, a2, b2, true) : ell(P, hh, kk, a2, b2)
      });
      return { ok: mk(h, k, rx, ry), bad: [mk(h, k, ry, rx), mk(-h, -k, rx, ry), mk(h, k, rx, ry, true)], why: `El número mayor (${A * A}) está debajo de $${horiz ? 'x' : 'y'}$: por eso la elipse es más ${horiz ? 'ancha que alta' : 'alta que ancha'}. Su centro es $(${h},${k})$.` };
    },
    function hiperbola() {
      const h = pick([-1, 0, 1]), k = pick([-1, 0, 1]), a = pick([1, 2]), b = pick([1, 2, 3]), horiz = Math.random() < 0.5;
      const mk = (o, hh, kk, aa, bb, plus) => ({
        tex: o ? `${term('x', hh, aa * aa)}${plus ? '+' : '-'}${term('y', kk, bb * bb)}=1`
          : `${term('y', kk, aa * aa)}${plus ? '+' : '-'}${term('x', hh, bb * bb)}=1`,
        draw: P => plus ? ell(P, hh, kk, o ? aa : bb, o ? bb : aa) : hyp(P, hh, kk, aa, bb, o)
      });
      const third = (h || k) ? mk(horiz, -h, -k, a, b) : mk(horiz, h, k, a + 1, b);
      return { ok: mk(horiz, h, k, a, b), bad: [mk(!horiz, h, k, a, b), mk(horiz, h, k, a, b, true), third], why: `El término <b>positivo</b> manda: si es el de $${horiz ? 'x' : 'y'}$, las ramas abren hacia ${horiz ? 'los lados' : 'arriba y abajo'}. Con signo $+$ sería una elipse.` };
    },
  ];

  /* ---------- Armado del cuestionario ---------- */
  let answered = 0, correct = 0, total = 0, plots = [], pending = [];

  function score() {
    $('quizScore').textContent = `Puntaje: ${correct} / ${answered}` + (answered === total ? (correct === total ? ' · ¡Perfecto! 🎉' : ' · Revisa las explicaciones y vuelve a intentarlo') : '');
  }
  function answer(div, od, opts, chosen, ok, why, btn) {
    if (div.dataset.done) return;
    div.dataset.done = '1'; answered++;
    [...od.children].forEach((bb, j) => { if (opts[j] === ok) bb.classList.add('correct'); });
    const fb = div.querySelector('.fb');
    if (chosen === ok) { correct++; fb.innerHTML = '✅ ¡Correcto! ' + why; }
    else { btn.classList.add('wrong'); fb.innerHTML = '❌ Incorrecto. ' + why; }
    renderMath(fb);
    score();
  }

  function textQuestion(g, i) {
    let q, tries = 0;
    do { q = g(); tries++; } while (q.dedupe && new Set([q.ok, ...q.bad]).size < 4 && tries < 20);
    const bad = [...new Set(q.bad.filter(b => b !== q.ok))].slice(0, 3);
    const opts = shuffle([q.ok, ...bad]);
    const div = document.createElement('div'); div.className = 'quiz-q';
    div.innerHTML = `<div><b>${i + 1}.</b> ${q.q}</div><div class="opts"></div><div class="fb"></div>`;
    const od = div.querySelector('.opts');
    opts.forEach(o => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = tex(o);
      b.onclick = () => answer(div, od, opts, o, q.ok, q.why, b);
      od.appendChild(b);
    });
    return div;
  }

  function visualQuestion(g, mode, i) {
    let q, tries = 0;
    do { q = g(); tries++; } while (tries < 20 && new Set([q.ok.tex, ...q.bad.map(b => b.tex)]).size < 4);
    const opts = shuffle([q.ok, ...q.bad.slice(0, 3)]);
    const div = document.createElement('div'); div.className = 'quiz-q visual-q';
    const mkPlot = (canvas, draw, ticks) => pending.push(() => {
      const P = new Plot(canvas, { range: 7, zoom: false, ticks, draw });
      plots.push(P); P.render();
    });
    if (mode === 'graph2eq') {
      div.innerHTML = `<div><b>${i + 1}.</b> 👁 ¿Qué ecuación corresponde a esta gráfica?</div><canvas class="mini"></canvas><div class="opts"></div><div class="fb"></div>`;
      const od = div.querySelector('.opts');
      opts.forEach(o => {
        const b = document.createElement('button'); b.type = 'button'; b.innerHTML = tex(o.tex);
        b.onclick = () => answer(div, od, opts, o, q.ok, q.why, b);
        od.appendChild(b);
      });
      mkPlot(div.querySelector('canvas'), q.ok.draw, 7);
    } else {
      div.innerHTML = `<div><b>${i + 1}.</b> 👁 ¿Cuál es la gráfica de ${tex(q.ok.tex)}?</div><div class="opts-graph"></div><div class="fb"></div>`;
      const od = div.querySelector('.opts-graph');
      opts.forEach((o, j) => {
        const b = document.createElement('button'); b.type = 'button';
        b.setAttribute('aria-label', 'Opción ' + 'ABCD'[j]);
        b.innerHTML = `<canvas></canvas><span class="tag">${'ABCD'[j]}</span>`;
        b.onclick = () => answer(div, od, opts, o, q.ok, q.why, b);
        od.appendChild(b);
        mkPlot(b.querySelector('canvas'), o.draw, 5);
      });
    }
    return div;
  }

  function newQuiz() {
    plots.forEach(P => P._ro.disconnect());
    plots = []; pending = [];
    answered = 0; correct = 0;
    const box = $('quizBox'); box.innerHTML = '';
    const items = shuffle(TEXT.slice()).slice(0, 4).map(g => ({ g, mode: 'text' }))
      .concat(shuffle(VIS.slice()).slice(0, 4).map((g, j) => ({ g, mode: j % 2 ? 'eq2graph' : 'graph2eq' })));
    shuffle(items);
    total = items.length;
    items.forEach((it, i) => box.appendChild(it.mode === 'text' ? textQuestion(it.g, i) : visualQuestion(it.g, it.mode, i)));
    renderMath(box);
    pending.forEach(fn => fn()); pending = [];
    $('quizScore').textContent = '';
  }

  boot.push(() => { newQuiz(); $('b-quiz-new').onclick = newQuiz; });
})();
