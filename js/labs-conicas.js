/* Laboratorios 11–16: circunferencia, parábola, elipse, hipérbola, ecuación general, transformaciones. */
(function () {
  'use strict';
  const { $, fmt, nice, tex, poly, shift, rows, slider, deg, rad, rnd, pick, ease, playButton, whileVisible, reto, LABS, boot } = GA;
  const C = window.PC;
  const GHOST = C.purple;
  const labOf = (id) => $(id).closest('.lab');
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const plusFirst = (s) => s.replace(/^(?!-)/, '+ ');

  // Dibuja una hipérbola completa (ambas ramas)
  function hyperbola(P, H, K, A, B, horiz, color, width, dash, s0 = -4, s1 = 4) {
    if (horiz) {
      P.param(s => H + A * Math.cosh(s), s => K + B * Math.sinh(s), s0, s1, color, width, 600, dash);
      P.param(s => H - A * Math.cosh(s), s => K + B * Math.sinh(s), s0, s1, color, width, 600, dash);
    } else {
      P.param(s => H + B * Math.sinh(s), s => K + A * Math.cosh(s), s0, s1, color, width, 600, dash);
      P.param(s => H + B * Math.sinh(s), s => K - A * Math.cosh(s), s0, s1, color, width, 600, dash);
    }
  }
  function parabola(P, vert, H, K, p4, color, width, dash) {
    if (vert) P.fn(x => K + (x - H) ** 2 / (4 * p4), color, width, dash);
    else P.param(t => H + t * t / (4 * p4), t => K + t, -40, 40, color, width, 1200, dash);
  }

  /* ---------- 11. Circunferencia ---------- */
  function labCirc() {
    const h = slider('s-circ-h'), k = slider('s-circ-k'), r = slider('s-circ-r');
    const kt = $('k-circ-t');
    let T, custom = null, R = null;
    const p = new Plot($('c-circ'), {
      range: 10,
      draw(P) {
        if (R && R.active && R.ghost) { const t = R.target; P.circle(t.h, t.k, t.r, GHOST, 2.5, 'rgba(122,63,160,.06)', [8, 6]); }
        let H = h.v, K = k.v, Rr = r.v;
        if (custom) ({ H, K, R: Rr } = custom);
        if (!(Rr > 0)) { if (custom && Rr === 0) P.point(H, K, C.blue, 'C'); return; }
        P.circle(H, K, Rr, C.blue, 2.5, 'rgba(42,93,159,.06)');
        P.point(H, K, C.blue, 'C');
        if (kt.checked && !custom) {
          let ang = Math.atan2(T.y - K, T.x - H);
          if (!isFinite(ang)) ang = 0;
          T.x = +(H + Rr * Math.cos(ang)).toFixed(4); T.y = +(K + Rr * Math.sin(ang)).toFixed(4);
          P.segment(H, K, T.x, T.y, C.gold, 2, [5, 4]);
          P.text('r = ' + fmt(Rr), (H + T.x) / 2, (K + T.y) / 2, C.gold, 6, -4, '700 12.5px Inter, sans-serif');
          P.lineABC(T.x - H, T.y - K, -((T.x - H) * T.x + (T.y - K) * T.y), C.red, 2);
        }
      },
      onChange: out, snap: 0
    });
    T = p.addPoint('T', 2 + 4 * Math.cos(1), -1 + 4 * Math.sin(1), C.red);
    function out() {
      const H = h.v, K = k.v, Rr = r.v;
      const D = -2 * H, E = -2 * K, F = H * H + K * K - Rr * Rr;
      const list = [
        ['Ordinaria', `${shift('x', H)}^2+${shift('y', K)}^2=\\oro{${fmt(Rr)}}^2=${fmt(Rr * Rr)}`],
        ['General', `x^2+y^2 ${plusFirst(poly([[D, 'x'], [E, 'y'], [F, '']]))}=0`],
        ['Centro y radio', `\\azul{C(${fmt(H)},\\,${fmt(K)})},\\quad \\oro{r=${fmt(Rr)}}`],
        ['Área / perímetro', `\\pi r^2=${fmt(Math.PI * Rr * Rr)},\\quad 2\\pi r=${fmt(2 * Math.PI * Rr)}`],
      ];
      if (kt.checked) {
        const a = T.x - H, b = T.y - K;
        list.push(['Tangente en T', poly([[a, 'x'], [b, 'y'], [-(a * T.x + b * T.y), '']]) + '=0']);
      }
      $('o-circ').innerHTML = rows(list);
      if (R) R.update();
    }
    const upd = () => { custom = null; out(); p.render(); };
    [h, k, r].forEach(s => s.on(upd));
    kt.addEventListener('change', () => { p.points = kt.checked ? [T] : []; upd(); });
    $('b-circ-calc').onclick = () => {
      const D = +$('i-circ-D').value, E = +$('i-circ-E').value, F = +$('i-circ-F').value;
      const H = -D / 2, K = -E / 2, disc = D * D + E * E - 4 * F;
      let html = rows([
        ['1. Agrupa y completa cuadrados', `\\left(x^2${D >= 0 ? '+' : ''}${fmt(D)}x\\oro{+${fmt(D * D / 4)}}\\right)+\\left(y^2${E >= 0 ? '+' : ''}${fmt(E)}y\\oro{+${fmt(E * E / 4)}}\\right)=${fmt(-F)}\\oro{+${fmt(D * D / 4)}+${fmt(E * E / 4)}}`],
        ['2. Factoriza', `${shift('x', H)}^2+${shift('y', K)}^2=${fmt(disc / 4)}`],
        ['3. Lee el centro', `\\azul{C(${nice(H)},\\,${nice(K)})}`],
      ]);
      if (disc > 0) html += rows([['4. Radio', `\\oro{r}=\\sqrt{${fmt(disc / 4)}}=${nice(Math.sqrt(disc) / 2)}`]]);
      else if (disc === 0) html += '<div><b>Degenerada: es un solo punto.</b></div>';
      else html += '<div><b>No hay lugar geométrico real</b> (circunferencia imaginaria).</div>';
      $('o-circ-calc').innerHTML = html;
      custom = { H, K, R: disc >= 0 ? Math.sqrt(disc) / 2 : NaN };
      kt.checked = false;
      p.points = [];
      p.render();
    };
    R = reto($('r-circ'), {
      make() { return { h: rnd(-6, 6), k: rnd(-6, 6), r: rnd(2, 7) }; },
      tex(t) { return `x^2+y^2 ${plusFirst(poly([[-2 * t.h, 'x'], [-2 * t.k, 'y'], [t.h * t.h + t.k * t.k - t.r * t.r, '']]))}=0`; },
      check(t) { return !custom && h.v === t.h && k.v === t.k && r.v === t.r; },
      redraw() { p.render(); },
    });
    out(); p.render();
  }

  /* ---------- 12. Parábola ---------- */
  function labPar() {
    const o = $('s-par-o'), h = slider('s-par-h'), k = slider('s-par-k'), pp = slider('s-par-p'), kd = $('k-par-d'), kr = $('k-par-r');
    let Q, R = null;
    const p = new Plot($('c-par'), {
      range: 10, snap: 0,
      draw(P) {
        if (R && R.active && R.ghost) { const t = R.target; parabola(P, t.o === 'v', t.h, t.k, t.p, GHOST, 2.5, [8, 6]); }
        const H = h.v, K = k.v, p4 = pp.v, vert = o.value === 'v';
        if (p4 === 0) { P.text('p = 0: la parábola degenera', -8, 8, C.red, 0, 0); return; }
        const F = vert ? [H, K + p4] : [H + p4, K];
        if (kr.checked) rays(P, vert, H, K, p4, F);
        parabola(P, vert, H, K, p4, C.blue, 3);
        if (vert) {
          P.lineABC(0, 1, -(K - p4), C.red, 1.8, [7, 4]);
          P.lineABC(1, 0, -H, '#bbb', 1, [2, 4]);
          P.segment(H - 2 * Math.abs(p4), F[1], H + 2 * Math.abs(p4), F[1], C.gold, 2.5);
        } else {
          P.lineABC(1, 0, -(H - p4), C.red, 1.8, [7, 4]);
          P.lineABC(0, 1, -K, '#bbb', 1, [2, 4]);
          P.segment(F[0], K - 2 * Math.abs(p4), F[0], K + 2 * Math.abs(p4), C.gold, 2.5);
        }
        P.point(H, K, C.ink, 'V'); P.point(F[0], F[1], C.red, 'F');
        if (kd.checked) {
          if (vert) Q.y = K + (Q.x - H) ** 2 / (4 * p4); else Q.x = H + (Q.y - K) ** 2 / (4 * p4);
          const Dp = vert ? [Q.x, K - p4] : [H - p4, Q.y];
          const d = Math.hypot(Q.x - F[0], Q.y - F[1]);
          P.segment(Q.x, Q.y, F[0], F[1], C.green, 2);
          P.segment(Q.x, Q.y, Dp[0], Dp[1], C.green, 2);
          P.text('d = ' + fmt(d, 2), (Q.x + F[0]) / 2, (Q.y + F[1]) / 2, C.green, 6, -4, '700 12.5px Inter, sans-serif');
          P.text('d = ' + fmt(d, 2), (Q.x + Dp[0]) / 2, (Q.y + Dp[1]) / 2, C.green, 6, -4, '700 12.5px Inter, sans-serif');
        }
      },
      onChange: () => out()
    });
    Q = p.addPoint('P', 3, 0, C.green);

    // Rayos de luz paralelos al eje que se reflejan hacia el foco
    function rays(P, vert, H, K, p4, F) {
      const w = Math.min(7, 4 * Math.abs(p4) + 2);
      [-3, -2, -1, 1, 2, 3].forEach(i => {
        const u = i * w / 3;
        let start, hit;
        if (vert) { hit = [H + u, K + u * u / (4 * p4)]; start = [H + u, p4 > 0 ? P.ymax + 1 : P.ymin - 1]; if ((p4 > 0) !== (start[1] > hit[1])) return; }
        else { hit = [H + u * u / (4 * p4), K + u]; start = [p4 > 0 ? P.xmax + 1 : P.xmin - 1, K + u]; if ((p4 > 0) !== (start[0] > hit[0])) return; }
        P.path([start, hit, F], '#e0a526', 2.2, [10, 8]);
      });
    }
    const loop = whileVisible($('c-par'), (t) => { p.dashOffset = -((t / 25) % 18); p.render(); });

    function out() {
      const H = h.v, K = k.v, p4 = pp.v, vert = o.value === 'v';
      if (p4 === 0) { $('o-par').innerHTML = 'Elige p ≠ 0.'; return; }
      const gen = vert
        ? 'x^2 ' + plusFirst(poly([[-2 * H, 'x'], [-4 * p4, 'y'], [H * H + 4 * p4 * K, '']])) + '=0'
        : 'y^2 ' + plusFirst(poly([[-4 * p4, 'x'], [-2 * K, 'y'], [K * K + 4 * p4 * H, '']])) + '=0';
      $('o-par').innerHTML = rows([
        ['Ordinaria', vert ? `${shift('x', H)}^2=${fmt(4 * p4)}${shift('y', K)}` : `${shift('y', K)}^2=${fmt(4 * p4)}${shift('x', H)}`],
        ['General', gen],
        ['Vértice', `V(${fmt(H)},\\,${fmt(K)})`],
        ['Foco', vert ? `\\rojo{F(${fmt(H)},\\,${fmt(K + p4)})}` : `\\rojo{F(${fmt(H + p4)},\\,${fmt(K)})}`],
        ['Directriz', vert ? `\\rojo{y=${fmt(K - p4)}}` : `\\rojo{x=${fmt(H - p4)}}`],
        ['Eje', vert ? `x=${fmt(H)}` : `y=${fmt(K)}`],
        ['Lado recto', `\\oro{LR=|4p|=${fmt(Math.abs(4 * p4))}}`],
      ]) + `<div><b>Abre hacia ${vert ? (p4 > 0 ? 'arriba' : 'abajo') : (p4 > 0 ? 'la derecha' : 'la izquierda')}</b>${kd.checked ? ': cada punto está a la <b style="color:#2f7d4f">misma distancia</b> del foco y de la directriz.' : '.'}</div>` +
        (kr.checked ? '<div class="hint">Los rayos que llegan paralelos al eje rebotan y pasan todos por el foco: así funcionan las antenas parabólicas.</div>' : '');
      if (R) R.update();
    }
    const upd = () => { out(); p.render(); };
    [h, k, pp].forEach(s => s.on(upd)); o.addEventListener('change', upd);
    kd.addEventListener('change', () => { p.points = kd.checked ? [Q] : []; upd(); });
    kr.addEventListener('change', () => { loop.on = kr.checked && !reduceMotion(); p.dashOffset = 0; upd(); });
    R = reto($('r-par'), {
      make() { return { o: pick(['v', 'h']), h: rnd(-5, 5), k: rnd(-5, 5), p: pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]) }; },
      tex(t) { return t.o === 'v' ? `${shift('x', t.h)}^2=${fmt(4 * t.p)}${shift('y', t.k)}` : `${shift('y', t.k)}^2=${fmt(4 * t.p)}${shift('x', t.h)}`; },
      check(t) { return o.value === t.o && h.v === t.h && k.v === t.k && pp.v === t.p; },
      redraw() { p.render(); },
    });
    LABS.par = { el: labOf('c-par'), load(d) { o.value = d.o; h.v = d.h; k.v = d.k; pp.v = d.p; upd(); } };
    upd();
  }

  /* ---------- 13. Elipse ---------- */
  function labElip() {
    const o = $('s-elip-o'), h = slider('s-elip-h'), k = slider('s-elip-k'), a = slider('s-elip-a'), b = slider('s-elip-b'), t = slider('s-elip-t', v => v.toFixed(2));
    const kabc = $('k-elip-abc');
    const play = playButton($('b-elip-jard'), ['▶ Método del jardinero', '⏹ Detener']);
    let trace = null, R = null; // trace: ángulo trazado durante la animación
    function params() {
      let A = a.v, B = b.v;
      if (B > A) [A, B] = [B, A];
      const horiz = o.value === 'h';
      const rx = horiz ? A : B, ry = horiz ? B : A;
      return { H: h.v, K: k.v, A, B, c: Math.sqrt(A * A - B * B), horiz, rx, ry };
    }
    const p = new Plot($('c-elip'), {
      range: 10,
      draw(P) {
        if (R && R.active && R.ghost) { const g = R.target; P.param(s => g.h + g.rx * Math.cos(s), s => g.k + g.ry * Math.sin(s), 0, 2 * Math.PI, GHOST, 2.5, 300, [8, 6]); }
        const { H, K, A, B, c, horiz, rx, ry } = params();
        if (trace === null) P.param(s => H + rx * Math.cos(s), s => K + ry * Math.sin(s), 0, 2 * Math.PI, C.blue, 3, 400);
        else P.param(s => H + rx * Math.cos(s), s => K + ry * Math.sin(s), 0, trace, C.blue, 3.5, Math.max(2, Math.round(trace * 70)));
        P.segment(H - rx, K, H + rx, K, '#999', 1, [3, 3]); P.segment(H, K - ry, H, K + ry, '#999', 1, [3, 3]);
        const F1 = horiz ? [H - c, K] : [H, K - c], F2 = horiz ? [H + c, K] : [H, K + c];
        if (c > 1e-9) {
          const dd = A * A / c; // directrices a distancia a/e del centro
          if (horiz) { P.lineABC(1, 0, -(H + dd), C.grey, 1, [6, 4]); P.lineABC(1, 0, -(H - dd), C.grey, 1, [6, 4]); }
          else { P.lineABC(0, 1, -(K + dd), C.grey, 1, [6, 4]); P.lineABC(0, 1, -(K - dd), C.grey, 1, [6, 4]); }
        }
        const ang = trace === null ? t.v : trace;
        const X = H + rx * Math.cos(ang), Y = K + ry * Math.sin(ang);
        if (trace !== null) {
          P.path([F1, [X, Y], F2], '#8b5a2b', 2.5);
          [F1, F2].forEach(f => P.circle(f[0], f[1], 0.22, '#3b2a1a', 2, '#fff'));
          P.text('hilo de largo 2a = ' + fmt(2 * A, 2), H, K - ry, '#8b5a2b', 0, 22, '700 12.5px Inter, sans-serif', 'center');
        } else {
          P.segment(X, Y, F1[0], F1[1], C.green, 2); P.segment(X, Y, F2[0], F2[1], C.purple, 2);
        }
        if (kabc.checked) {
          const V = horiz ? [H, K + B] : [H + B, K];
          P.segment(H, K, V[0], V[1], C.green, 3);
          P.segment(H, K, F2[0], F2[1], C.purple, 3);
          P.segment(V[0], V[1], F2[0], F2[1], C.red, 3);
          P.text('b', (H + V[0]) / 2, (K + V[1]) / 2, C.green, horiz ? -14 : 0, horiz ? 4 : -8, '700 14px Inter, sans-serif');
          P.text('c', (H + F2[0]) / 2, (K + F2[1]) / 2, C.purple, horiz ? 0 : 8, horiz ? 18 : 4, '700 14px Inter, sans-serif');
          P.text('a', (V[0] + F2[0]) / 2, (V[1] + F2[1]) / 2, C.red, 8, -6, '700 14px Inter, sans-serif');
        }
        P.point(F1[0], F1[1], C.red, 'F₁'); P.point(F2[0], F2[1], C.red, 'F₂'); P.point(H, K, C.ink, 'C');
        P.point(X, Y, C.gold, trace !== null ? '✎' : 'P');
      }
    });
    function out() {
      const { H, K, A, B, c, horiz, rx, ry } = params();
      const ang = trace === null ? t.v : trace;
      const X = H + rx * Math.cos(ang), Y = K + ry * Math.sin(ang);
      const F1 = horiz ? [H - c, K] : [H, K - c], F2 = horiz ? [H + c, K] : [H, K + c];
      const d1 = Math.hypot(X - F1[0], Y - F1[1]), d2 = Math.hypot(X - F2[0], Y - F2[1]);
      const Ax = ry * ry, Cy = rx * rx;
      const gen = poly([[Ax, 'x^2'], [Cy, 'y^2'], [-2 * Ax * H, 'x'], [-2 * Cy * K, 'y'], [Ax * H * H + Cy * K * K - Ax * Cy, '']]) + '=0';
      $('o-elip').innerHTML = rows([
        ['Ordinaria', `\\frac{${shift('x', H)}^2}{${fmt(rx * rx)}}+\\frac{${shift('y', K)}^2}{${fmt(ry * ry)}}=1`],
        ['General', gen],
        ['a, b, c', `\\rojo{a=${fmt(A)}},\\ \\verde{b=${fmt(B)}},\\ \\morado{c}=\\sqrt{a^2-b^2}=\\morado{${fmt(c)}}`],
        ['Relación', `\\rojo{a}^2=\\verde{b}^2+\\morado{c}^2:\\ ${fmt(A * A)}=${fmt(B * B)}+${fmt(c * c)}`],
        ['Vértices', horiz ? `(${fmt(H - A)},${fmt(K)}),\\ (${fmt(H + A)},${fmt(K)})` : `(${fmt(H)},${fmt(K - A)}),\\ (${fmt(H)},${fmt(K + A)})`],
        ['Focos', `\\rojo{(${fmt(F1[0])},${fmt(F1[1])}),\\ (${fmt(F2[0])},${fmt(F2[1])})}`],
        ['Excentricidad', `e=\\frac ca=${fmt(c / A)}`],
        ['Lado recto', `\\frac{2b^2}{a}=${fmt(2 * B * B / A)}`],
        ['Propiedad', `\\verde{d_1}+\\morado{d_2}=${fmt(d1)}+${fmt(d2)}=${fmt(d1 + d2)}=2a`],
      ]) + (b.v > a.v ? '<div class="hint">Como b &gt; a, se intercambiaron para que a sea el semieje mayor.</div>' : '') + (c < 1e-9 ? '<div><b>a = b: ¡es una circunferencia!</b></div>' : '');
      if (R) R.update();
    }
    const upd = () => { out(); p.render(); };
    [h, k, a, b, t].forEach(s => s.on(upd)); o.addEventListener('change', upd);
    kabc.addEventListener('change', upd);
    $('b-elip-jard').onclick = () => {
      if (play.playing) { play.stop(); trace = null; upd(); return; }
      play.start(6000, (q) => { trace = ease(q) * 2 * Math.PI; t.v = Math.min(6.283, trace); upd(); }, () => { trace = null; upd(); });
    };
    R = reto($('r-elip'), {
      make() {
        const A = rnd(3, 8), B = rnd(1, A - 1), horiz = Math.random() < 0.5;
        return { h: rnd(-4, 4), k: rnd(-4, 4), rx: horiz ? A : B, ry: horiz ? B : A };
      },
      tex(g) { return `\\frac{${shift('x', g.h)}^2}{${g.rx * g.rx}}+\\frac{${shift('y', g.k)}^2}{${g.ry * g.ry}}=1`; },
      check(g) { const q = params(); return q.H === g.h && q.K === g.k && q.rx === g.rx && q.ry === g.ry; },
      redraw() { p.render(); },
    });
    LABS.elip = { el: labOf('c-elip'), load(d) { o.value = d.o; h.v = d.h; k.v = d.k; a.v = d.a; b.v = d.b; upd(); } };
    upd();
  }

  /* ---------- 14. Hipérbola ---------- */
  function labHip() {
    const o = $('s-hip-o'), h = slider('s-hip-h'), k = slider('s-hip-k'), a = slider('s-hip-a'), b = slider('s-hip-b'), t = slider('s-hip-t', v => v.toFixed(2));
    const kc = $('k-hip-c');
    const play = playButton($('b-hip-trazar'), ['▶ Trazar punto a punto', '⏹ Detener']);
    let trace = null, R = null; // trace ∈ [0,1]: primera mitad rama derecha/superior, segunda mitad la otra
    const S = 2.3;
    const pt = (H, K, A, B, horiz, s, sign = 1) => horiz ? [H + sign * A * Math.cosh(s), K + B * Math.sinh(s)] : [H + B * Math.sinh(s), K + sign * A * Math.cosh(s)];
    const p = new Plot($('c-hip'), {
      range: 10,
      draw(P) {
        if (R && R.active && R.ghost) { const g = R.target; hyperbola(P, g.h, g.k, g.a, g.b, g.o === 'h', GHOST, 2.5, [8, 6]); }
        const H = h.v, K = k.v, A = a.v, B = b.v, c = Math.hypot(A, B), horiz = o.value === 'h';
        const rx = horiz ? A : B, ry = horiz ? B : A;
        P.polygon([[H - rx, K - ry], [H + rx, K - ry], [H + rx, K + ry], [H - rx, K + ry]], '#c9c2b0', null, 1);
        P.lineThrough(H, K, H + rx, K + ry, C.grey, 1.3, [6, 4]);
        P.lineThrough(H, K, H + rx, K - ry, C.grey, 1.3, [6, 4]);
        if (trace === null) hyperbola(P, H, K, A, B, horiz, C.blue, 3);
        else {
          const q1 = Math.min(1, trace * 2), q2 = Math.max(0, trace * 2 - 1);
          P.param(s => pt(H, K, A, B, horiz, s)[0], s => pt(H, K, A, B, horiz, s)[1], -S, -S + 2 * S * q1, C.blue, 3.5, 300);
          if (q2 > 0) P.param(s => pt(H, K, A, B, horiz, s, -1)[0], s => pt(H, K, A, B, horiz, s, -1)[1], -S, -S + 2 * S * q2, C.blue, 3.5, 300);
        }
        if (kc.checked) {
          P.circle(H, K, c, C.purple, 1.3, null, [6, 5]);
          P.segment(H, K, H + rx, K + ry, C.purple, 3);
          if (horiz) { P.segment(H, K, H + A, K, C.red, 3); P.segment(H + A, K, H + A, K + B, C.green, 3); }
          else { P.segment(H, K, H, K + A, C.red, 3); P.segment(H, K + A, H + B, K + A, C.green, 3); }
          P.text('c', H + rx / 2, K + ry / 2, C.purple, -12, -6, '700 14px Inter, sans-serif');
          P.text('a', horiz ? H + A / 2 : H, horiz ? K : K + A / 2, C.red, horiz ? 0 : -14, horiz ? 18 : 4, '700 14px Inter, sans-serif');
          P.text('b', horiz ? H + A : H + B / 2, horiz ? K + B / 2 : K + A, C.green, horiz ? 8 : 0, horiz ? 4 : -8, '700 14px Inter, sans-serif');
        }
        const F1 = horiz ? [H - c, K] : [H, K - c], F2 = horiz ? [H + c, K] : [H, K + c];
        const [X, Y] = trace === null ? pt(H, K, A, B, horiz, t.v)
          : trace <= 0.5 ? pt(H, K, A, B, horiz, -S + 4 * S * trace) : pt(H, K, A, B, horiz, -S + 2 * S * (trace * 2 - 1), -1);
        P.segment(X, Y, F1[0], F1[1], C.green, 2); P.segment(X, Y, F2[0], F2[1], C.purple, 2);
        P.point(F1[0], F1[1], C.red, 'F₁'); P.point(F2[0], F2[1], C.red, 'F₂'); P.point(H, K, C.ink, 'C');
        P.point(X, Y, C.gold, 'P');
        if (trace !== null) {
          const d1 = Math.hypot(X - F1[0], Y - F1[1]), d2 = Math.hypot(X - F2[0], Y - F2[1]);
          P.text(`|d₁ − d₂| = ${fmt(Math.abs(d1 - d2), 2)} = 2a`, H, K + (horiz ? -ry : -A), C.ink, 0, 24, '700 13px Inter, sans-serif', 'center');
        }
      }
    });
    function out() {
      const H = h.v, K = k.v, A = a.v, B = b.v, c = Math.hypot(A, B), horiz = o.value === 'h';
      const F1 = horiz ? [H - c, K] : [H, K - c], F2 = horiz ? [H + c, K] : [H, K + c];
      const [X, Y] = pt(H, K, A, B, horiz, t.v);
      const d1 = Math.hypot(X - F1[0], Y - F1[1]), d2 = Math.hypot(X - F2[0], Y - F2[1]);
      const sl = horiz ? B / A : A / B, rhs = A * A * B * B;
      const gen = horiz
        ? poly([[B * B, 'x^2'], [-A * A, 'y^2'], [-2 * B * B * H, 'x'], [2 * A * A * K, 'y'], [B * B * H * H - A * A * K * K - rhs, '']]) + '=0'
        : poly([[-B * B, 'x^2'], [A * A, 'y^2'], [2 * B * B * H, 'x'], [-2 * A * A * K, 'y'], [-B * B * H * H + A * A * K * K - rhs, '']]) + '=0';
      $('o-hip').innerHTML = rows([
        ['Ordinaria', horiz ? `\\frac{${shift('x', H)}^2}{${fmt(A * A)}}-\\frac{${shift('y', K)}^2}{${fmt(B * B)}}=1` : `\\frac{${shift('y', K)}^2}{${fmt(A * A)}}-\\frac{${shift('x', H)}^2}{${fmt(B * B)}}=1`],
        ['General', gen],
        ['a, b, c', `\\rojo{a=${fmt(A)}},\\ \\verde{b=${fmt(B)}},\\ \\morado{c}=\\sqrt{a^2+b^2}=\\morado{${fmt(c)}}`],
        ['Relación', `\\morado{c}^2=\\rojo{a}^2+\\verde{b}^2:\\ ${fmt(c * c)}=${fmt(A * A)}+${fmt(B * B)}`],
        ['Vértices', horiz ? `(${fmt(H - A)},${fmt(K)}),\\ (${fmt(H + A)},${fmt(K)})` : `(${fmt(H)},${fmt(K - A)}),\\ (${fmt(H)},${fmt(K + A)})`],
        ['Focos', `\\rojo{(${fmt(F1[0])},${fmt(F1[1])}),\\ (${fmt(F2[0])},${fmt(F2[1])})}`],
        ['Asíntotas', `${shift('y', K)}=\\pm${fmt(sl)}${shift('x', H)}`],
        ['Excentricidad', `e=\\frac ca=${fmt(c / A)}`],
        ['Lado recto', `\\frac{2b^2}{a}=${fmt(2 * B * B / A)}`],
        ['Propiedad', `|\\verde{d_1}-\\morado{d_2}|=|${fmt(d1)}-${fmt(d2)}|=${fmt(Math.abs(d1 - d2))}=2a`],
      ]) + (Math.abs(A - B) < 1e-9 ? '<div><b>a = b: hipérbola equilátera</b></div>' : '') +
        (kc.checked ? '<div class="hint">La diagonal del rectángulo mide c: por eso el círculo morado pasa por los focos.</div>' : '');
      if (R) R.update();
    }
    const upd = () => { out(); p.render(); };
    [h, k, a, b, t].forEach(s => s.on(upd)); o.addEventListener('change', upd);
    kc.addEventListener('change', upd);
    $('b-hip-trazar').onclick = () => {
      if (play.playing) { play.stop(); trace = null; upd(); return; }
      play.start(7000, (q) => { trace = q; p.render(); }, () => { trace = null; upd(); });
    };
    R = reto($('r-hip'), {
      make() { return { o: pick(['h', 'v']), h: rnd(-3, 3), k: rnd(-3, 3), a: rnd(1, 5), b: rnd(1, 5) }; },
      tex(g) { return g.o === 'h' ? `\\frac{${shift('x', g.h)}^2}{${g.a * g.a}}-\\frac{${shift('y', g.k)}^2}{${g.b * g.b}}=1` : `\\frac{${shift('y', g.k)}^2}{${g.a * g.a}}-\\frac{${shift('x', g.h)}^2}{${g.b * g.b}}=1`; },
      check(g) { return o.value === g.o && h.v === g.h && k.v === g.k && a.v === g.a && b.v === g.b; },
      redraw() { p.render(); },
    });
    LABS.hip = { el: labOf('c-hip'), load(d) { o.value = d.o; h.v = d.h; k.v = d.k; a.v = d.a; b.v = d.b; upd(); } };
    upd();
  }

  /* ---------- 15. Ecuación general de segundo grado ---------- */
  function det3(m) {
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  }
  function conicCenter(A, B, Cc, D, E) {
    const den = 4 * A * Cc - B * B;
    return Math.abs(den) < 1e-9 ? null : [(B * E - 2 * Cc * D) / den, (B * D - 2 * A * E) / den];
  }
  function rotationAngle(A, B, Cc) {
    let th = Math.abs(A - Cc) < 1e-9 ? 45 : deg(Math.atan2(B, A - Cc) / 2);
    if (th < 0) th += 90;
    return th;
  }
  function analyzeConic(A, B, Cc, D, E, F) {
    const disc = B * B - 4 * A * Cc, eps = 1e-9, info = [];
    const det = det3([[A, B / 2, D / 2], [B / 2, Cc, E / 2], [D / 2, E / 2, F]]);
    let type;
    if (Math.abs(A) < eps && Math.abs(B) < eps && Math.abs(Cc) < eps) {
      return { type: Math.abs(D) + Math.abs(E) > eps ? 'Recta (ecuación de primer grado)' : 'No es una curva', info, disc };
    }
    const degen = Math.abs(det) < 1e-7;
    const center = conicCenter(A, B, Cc, D, E);
    if (disc < -eps) {
      if (degen) type = 'Elipse degenerada: un solo punto';
      else {
        const Fp = F + (D * center[0] + E * center[1]) / 2;
        const rt = Math.sqrt((A - Cc) ** 2 + B * B), l1 = (A + Cc + rt) / 2, l2 = (A + Cc - rt) / 2;
        if (-Fp / l1 < 0) type = 'Elipse imaginaria (ningún punto real)';
        else {
          type = (Math.abs(B) < eps && Math.abs(A - Cc) < eps) ? 'Circunferencia' : 'Elipse';
          info.push(['Centro', `(${fmt(center[0])},\\,${fmt(center[1])})`]);
          const s1 = Math.sqrt(-Fp / l1), s2 = Math.sqrt(-Fp / l2);
          if (type === 'Circunferencia') info.push(['Radio', fmt(s1)]);
          else {
            const aa = Math.max(s1, s2), bb = Math.min(s1, s2), cc = Math.sqrt(aa * aa - bb * bb);
            info.push(['Semiejes', `a=${fmt(aa)},\\ b=${fmt(bb)}`], ['Excentricidad', `e=${fmt(cc / aa)}`]);
          }
        }
      }
    } else if (disc > eps) {
      type = degen ? 'Hipérbola degenerada: dos rectas que se cortan' : 'Hipérbola';
      info.push(['Centro', `(${fmt(center[0])},\\,${fmt(center[1])})`]);
      if (!degen) {
        const Fp = F + (D * center[0] + E * center[1]) / 2;
        const rt = Math.sqrt((A - Cc) ** 2 + B * B), l1 = (A + Cc + rt) / 2, l2 = (A + Cc - rt) / 2;
        const lp = -Fp / l1 > 0 ? l1 : l2, ln = lp === l1 ? l2 : l1;
        const aa = Math.sqrt(-Fp / lp), bb = Math.sqrt(Fp / ln);
        info.push(['Semiejes', `a=${fmt(aa)},\\ b=${fmt(bb)}`], ['Excentricidad', `e=${fmt(Math.hypot(aa, bb) / aa)}`]);
      }
    } else {
      type = degen ? 'Parábola degenerada: rectas paralelas, una recta o nada' : 'Parábola';
    }
    if (Math.abs(B) > eps) {
      const th = rotationAngle(A, B, Cc);
      info.push(['Rotación', `\\cot 2\\theta=\\frac{A-C}{B}=${Math.abs(A - Cc) < eps ? '0' : fmt((A - Cc) / B)}\\Rightarrow\\morado{\\theta=${fmt(th, 2)}^\\circ}`]);
      const tt = rad(th), c = Math.cos(tt), s = Math.sin(tt);
      const Ap = A * c * c + B * c * s + Cc * s * s, Cp = A * s * s - B * c * s + Cc * c * c;
      const Dp = D * c + E * s, Ep = -D * s + E * c;
      info.push(['Sin término xy', poly([[Ap, "x'^2"], [Cp, "y'^2"], [Dp, "x'"], [Ep, "y'"], [F, '']]) + '=0']);
    }
    return { type, info, disc, det, center };
  }

  // Termómetro del indicador B² − 4AC
  function meter(disc) {
    const pos = Math.abs(disc) < 1e-9 ? 50 : 50 + Math.sign(disc) * (3 + 45 * Math.tanh(Math.abs(disc) / 40));
    return `<div class="meter" role="img" aria-label="Indicador B² − 4AC = ${fmt(disc)}">
        <div class="zone el">elipse<br><small>&lt; 0</small></div><div class="zone pa"></div><div class="zone hi">hipérbola<br><small>&gt; 0</small></div>
        <div class="needle" style="left:${pos}%"><span style="transform:translateX(-${10 + 0.8 * pos}%)">${fmt(disc)}</span></div>
      </div><div class="meter-cap">parábola: justo en 0</div>`;
  }

  function labGen() {
    const ids = ['A', 'B', 'C', 'D', 'E', 'F'];
    let co = [1, 0, 4, -2, 8, -11];
    const p = new Plot($('c-gen'), {
      range: 10,
      draw(P) {
        const [A, B, Cc, D, E, F] = co;
        const r = analyzeConic(...co);
        if (Math.abs(B) > 1e-9) { // ejes girados x', y'
          const th = rad(rotationAngle(A, B, Cc)), c0 = r.center || [0, 0], L = 40;
          const c = Math.cos(th), s = Math.sin(th);
          P.segment(c0[0] - L * c, c0[1] - L * s, c0[0] + L * c, c0[1] + L * s, C.purple, 1.5, [8, 5]);
          P.segment(c0[0] + L * s, c0[1] - L * c, c0[0] - L * s, c0[1] + L * c, C.purple, 1.5, [8, 5]);
          P.text("x'", c0[0] + 8 * c, c0[1] + 8 * s, C.purple, 4, -4);
          P.text("y'", c0[0] - 8 * s, c0[1] + 8 * c, C.purple, 6, 0);
        }
        P.implicit((x, y) => A * x * x + B * x * y + Cc * y * y + D * x + E * y + F, C.blue, 2.5, 2);
        if (r.type.startsWith('Elipse degenerada')) P.point(r.center[0], r.center[1], C.blue, '');
        if (r.center && !r.type.startsWith('Elipse imaginaria')) P.point(r.center[0], r.center[1], C.ink, '');
      }
    });
    function run() {
      co = ids.map(k => +$('i-gen-' + k).value || 0);
      const [A, B, Cc, D, E, F] = co;
      const r = analyzeConic(...co);
      $('o-gen').innerHTML = rows([
        ['Ecuación', poly([[A, 'x^2'], [B, 'xy'], [Cc, 'y^2'], [D, 'x'], [E, 'y'], [F, '']]) + '=0'],
        ['Indicador', `B^2-4AC=${fmt(B * B)}-4(${fmt(A)})(${fmt(Cc)})=${fmt(r.disc)}`],
      ]) + meter(r.disc) + `<div class="verdict">${r.type}</div>` + rows(r.info) +
        (Math.abs(B) > 1e-9 ? '<div class="hint">Las rectas moradas son los ejes girados: sobre ellos la cónica ya no está “chueca”.</div>' : '');
      p.render();
    }
    $('b-gen').onclick = run;
    ids.forEach(k => $('i-gen-' + k).addEventListener('change', run));
    $('s-gen-ej').addEventListener('change', (e) => {
      if (!e.target.value) return;
      e.target.value.split(',').forEach((v, i) => { $('i-gen-' + ids[i]).value = v; });
      run();
    });
    run();
  }

  /* ---------- 16. Traslación y rotación ---------- */
  function labTrans() {
    const h = slider('s-trans-h'), k = slider('s-trans-k'), t = slider('s-trans-t', v => v + '°');
    const play = playButton($('b-trans-anim'), ['▶ Ver el movimiento', '⏹ Detener']);
    let P0, anim = null; // durante la animación: valores intermedios {h, k, t}
    const cur = () => anim || { h: h.v, k: k.v, t: t.v };
    const p = new Plot($('c-trans'), {
      range: 8,
      draw(P) {
        const { h: H, k: K, t: T } = cur(), th = rad(T), c = Math.cos(th), s = Math.sin(th), L = 30;
        P.segment(H - L * c, K - L * s, H + L * c, K + L * s, C.purple, 2);
        P.segment(H + L * s, K - L * c, H - L * s, K + L * c, C.purple, 2);
        P.arrow(H, K, H + 2 * c, K + 2 * s, C.purple, 3);
        P.arrow(H, K, H - 2 * s, K + 2 * c, C.purple, 3);
        P.text("x'", H + 7 * c, K + 7 * s, C.purple, 4, -6);
        P.text("y'", H - 7 * s, K + 7 * c, C.purple, 6, 0);
        if (T > 0.5) P.arc(H, K, 26, 0, th, C.purple, 1.5);
        P.point(H, K, C.purple, "O'");
        const xp = (P0.x - H) * c + (P0.y - K) * s, yp = -(P0.x - H) * s + (P0.y - K) * c;
        P.segment(P0.x, P0.y, H + xp * c, K + xp * s, C.purple, 1, [4, 3]);
        P.segment(P0.x, P0.y, H - yp * s, K + yp * c, C.purple, 1, [4, 3]);
        P.segment(P0.x, P0.y, P0.x, 0, C.grey, 1, [4, 3]);
        P.segment(P0.x, P0.y, 0, P0.y, C.grey, 1, [4, 3]);
      },
      onChange: out
    });
    P0 = p.addPoint('P', 4, 3, C.red);
    function out() {
      const { h: H, k: K, t: T } = cur(), th = rad(T), c = Math.cos(th), s = Math.sin(th), Tt = fmt(T, 0);
      const x1 = P0.x - H, y1 = P0.y - K;
      const xp = x1 * c + y1 * s, yp = -x1 * s + y1 * c;
      $('o-trans').innerHTML = rows([
        ['Original', `P(${fmt(P0.x)},\\,${fmt(P0.y)})`],
        ["1. Trasladar a O'", `(x-h,\\,y-k)=(${fmt(x1)},\\,${fmt(y1)})`],
        ['2. Rotar θ', `x'=${fmt(x1)}\\cos${Tt}^\\circ+${fmt(y1)}\\sin${Tt}^\\circ=${fmt(xp)}`],
        ['', `y'=-${fmt(x1)}\\sin${Tt}^\\circ+${fmt(y1)}\\cos${Tt}^\\circ=${fmt(yp)}`],
        ['Nuevas coordenadas', `\\morado{P(x',y')=(${fmt(xp)},\\,${fmt(yp)})}`],
      ]);
    }
    const upd = () => { out(); p.render(); };
    [h, k, t].forEach(s => s.on(() => { if (play.playing) { play.stop(); anim = null; } upd(); }));
    $('b-trans-anim').onclick = () => {
      if (play.playing) { play.stop(); anim = null; upd(); return; }
      const goal = (h.v || k.v || t.v) ? { h: h.v, k: k.v, t: t.v } : { h: 2, k: 1, t: 40 };
      play.start(4000, (q) => {
        const a = ease(Math.min(1, q * 2)), b = ease(Math.max(0, q * 2 - 1));
        anim = { h: goal.h * a, k: goal.k * a, t: goal.t * b };
        upd();
      }, () => { anim = null; h.v = goal.h; k.v = goal.k; t.v = goal.t; upd(); });
    };
    upd();
  }

  boot.push(labCirc, labPar, labElip, labHip, labGen, labTrans);
})();
