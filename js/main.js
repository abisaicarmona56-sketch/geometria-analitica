/* Laboratorios interactivos de geometría analítica */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const C = window.PC;

  /* ---------- Utilidades ---------- */
  function fmt(v, d = 3) {
    if (!isFinite(v)) return v > 0 ? '\\infty' : '-\\infty';
    let r = +v.toFixed(d);
    if (Object.is(r, -0) || Math.abs(r) < 1e-12) r = 0;
    return String(r);
  }
  // Fracción aproximada si es "bonita" (denominador ≤ 12), si no decimal
  function nice(v) {
    if (!isFinite(v)) return fmt(v);
    if (Math.abs(v - Math.round(v)) < 1e-9) return fmt(Math.round(v));
    for (let q = 2; q <= 12; q++) {
      const p = Math.round(v * q);
      if (Math.abs(v - p / q) < 1e-9) return (p < 0 ? '-' : '') + `\\tfrac{${Math.abs(p)}}{${q}}`;
    }
    const s = v * v; // raíces cuadradas de enteros
    if (Math.abs(s - Math.round(s)) < 1e-9 && Math.round(s) < 1000) {
      let n = Math.round(s), out = 1;
      for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; out *= i; }
      return (v < 0 ? '-' : '') + (out > 1 ? out : '') + `\\sqrt{${n}}` + ` \\approx ${fmt(v)}`;
    }
    return fmt(v);
  }
  function tex(s, display) {
    if (window.katex) {
      try { return katex.renderToString(s, { throwOnError: false, displayMode: !!display }); } catch (e) { /* */ }
    }
    return s;
  }
  // Polinomio lineal: [[coef, 'x'], [coef, 'y'], [coef, '']]
  function poly(terms) {
    let s = '';
    for (const [c, v] of terms) {
      if (Math.abs(c) < 1e-10) continue;
      const a = Math.abs(c), sign = c < 0 ? '-' : '+';
      const num = (a === 1 && v) ? '' : fmt(a);
      s += (s ? ` ${sign} ` : (c < 0 ? '-' : '')) + num + v;
    }
    return s || '0';
  }
  function shift(v, h) { // (x - h) con signo correcto
    if (Math.abs(h) < 1e-10) return v;
    return `(${v} ${h > 0 ? '-' : '+'} ${fmt(Math.abs(h))})`;
  }
  function rows(list) {
    return list.map(([k, v]) => `<div><span class="k">${k}:</span> ${tex(v)}</div>`).join('');
  }
  function slider(id, fmtFn) {
    const el = $(id), out = $('v' + id.slice(1));
    const upd = () => { if (out) out.textContent = fmtFn ? fmtFn(+el.value) : el.value; };
    upd();
    return { el, get v() { return +el.value; }, set v(x) { el.value = x; upd(); }, on(cb) { el.addEventListener('input', () => { upd(); cb(); }); } };
  }
  const deg = (r) => r * 180 / Math.PI;
  const rad = (d) => d * Math.PI / 180;

  /* ---------- 1. Plano ---------- */
  function labPlano() {
    const pts = [];
    const p = new Plot($('c-plano'), {
      range: 8,
      draw(P) {
        ['I', 'II', 'III', 'IV'].forEach((q, i) => {
          const sx = i === 0 || i === 3 ? 1 : -1, sy = i < 2 ? 1 : -1;
          P.text(q, sx * 6, sy * 6.6, '#c9c2b0', -8, 6, 'bold 26px Georgia, serif');
        });
        pts.forEach(([x, y], i) => {
          P.segment(x, 0, x, y, C.grey, 1, [4, 4]);
          P.segment(0, y, x, y, C.grey, 1, [4, 4]);
          P.point(x, y, C.red, `P${i + 1}(${fmt(x)}, ${fmt(y)})`);
        });
      },
      onClick(x, y) {
        x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
        pts.push([x, y]); if (pts.length > 8) pts.shift();
        p.render(); out();
      }
    });
    function quad(x, y) {
      if (x === 0 && y === 0) return 'el origen';
      if (x === 0) return 'el eje y';
      if (y === 0) return 'el eje x';
      return 'el cuadrante ' + (x > 0 ? (y > 0 ? 'I' : 'IV') : (y > 0 ? 'II' : 'III'));
    }
    function out() {
      $('o-plano').innerHTML = pts.length ? pts.map(([x, y], i) =>
        `<div>${tex(`P_{${i + 1}}(${fmt(x)},\\,${fmt(y)})`)} está en <b>${quad(x, y)}</b>. Distancia al origen: ${tex(nice(Math.hypot(x, y)))}</div>`).join('') : 'Haz clic en el plano…';
    }
    $('b-plano-clear').onclick = () => { pts.length = 0; p.render(); out(); };
    p.render();
  }

  /* ---------- 2. Distancia ---------- */
  function labDist() {
    let A, B;
    const p = new Plot($('c-dist'), {
      range: 8,
      draw(P) {
        P.segment(A.x, A.y, B.x, A.y, C.gold, 1.5, [5, 4]);
        P.segment(B.x, A.y, B.x, B.y, C.gold, 1.5, [5, 4]);
        P.segment(A.x, A.y, B.x, B.y, C.blue, 3);
        const M = [(A.x + B.x) / 2, (A.y + B.y) / 2];
        P.point(M[0], M[1], C.green, 'M');
        P.text('Δx = ' + fmt(B.x - A.x), (A.x + B.x) / 2, A.y, C.gold, -20, A.y > B.y ? -8 : 16, '12px Inter, sans-serif');
        P.text('Δy = ' + fmt(B.y - A.y), B.x, (A.y + B.y) / 2, C.gold, 6, 4, '12px Inter, sans-serif');
      },
      onChange: out
    });
    A = p.addPoint('A', -3, -2, C.red); B = p.addPoint('B', 3, 4, C.blue);
    function out() {
      const dx = B.x - A.x, dy = B.y - A.y;
      $('o-dist').innerHTML = rows([
        ['Puntos', `A(${fmt(A.x)},${fmt(A.y)}),\\; B(${fmt(B.x)},${fmt(B.y)})`],
        ['Distancia', `d=\\sqrt{(${fmt(dx)})^2+(${fmt(dy)})^2}=\\sqrt{${fmt(dx * dx + dy * dy)}}=${nice(Math.hypot(dx, dy))}`],
        ['Punto medio', `M\\left(${nice((A.x + B.x) / 2)},\\;${nice((A.y + B.y) / 2)}\\right)`],
      ]);
    }
    out(); p.render();
  }

  /* ---------- 3. División ---------- */
  function labDiv() {
    let A, B;
    const r = slider('s-div-r', (v) => v.toFixed(1));
    const p = new Plot($('c-div'), {
      range: 10,
      draw(P) {
        P.lineThrough(A.x, A.y, B.x, B.y, '#c7cfdc', 1, [4, 4]);
        P.segment(A.x, A.y, B.x, B.y, C.blue, 3);
        const k = r.v;
        if (Math.abs(1 + k) > 1e-6) {
          const x = (A.x + k * B.x) / (1 + k), y = (A.y + k * B.y) / (1 + k);
          P.point(x, y, C.purple, 'P');
        }
      },
      onChange: out
    });
    A = p.addPoint('P₁', -4, -2, C.red); B = p.addPoint('P₂', 4, 3, C.red);
    r.on(() => { out(); p.render(); });
    function out() {
      const k = r.v;
      if (Math.abs(1 + k) < 1e-6) { $('o-div').innerHTML = `Con ${tex('r=-1')} el punto no existe (está en el infinito).`; return; }
      const x = (A.x + k * B.x) / (1 + k), y = (A.y + k * B.y) / (1 + k);
      $('o-div').innerHTML = rows([
        ['x', `\\frac{${fmt(A.x)}+(${fmt(k)})(${fmt(B.x)})}{1+(${fmt(k)})}=${fmt(x)}`],
        ['y', `\\frac{${fmt(A.y)}+(${fmt(k)})(${fmt(B.y)})}{1+(${fmt(k)})}=${fmt(y)}`],
      ]) + `<div><b>${k > 0 ? 'División interna' : k === 0 ? 'P coincide con P₁' : 'División externa'}</b></div>`;
    }
    out(); p.render();
  }

  /* ---------- 4. Pendiente ---------- */
  function labPend() {
    let A, B;
    const p = new Plot($('c-pend'), {
      range: 8,
      draw(P) {
        if (A.x === B.x && A.y === B.y) return;
        P.lineThrough(A.x, A.y, B.x, B.y, C.blue, 2.5);
        // ángulo con el eje x
        let th = Math.atan2(B.y - A.y, B.x - A.x); if (th < 0) th += Math.PI; if (th >= Math.PI - 1e-9) th = 0;
        if (Math.abs(B.y - A.y) > 1e-9 && Math.abs(B.x - A.x) > 1e-9) {
          const m = (B.y - A.y) / (B.x - A.x);
          const x0 = A.x - A.y / m; // corte con eje x
          P.arc(x0, 0, 30, 0, th, C.red, 2);
          P.text('θ = ' + fmt(deg(th), 1) + '°', x0, 0, C.red, 34, -6);
        }
        P.segment(A.x, A.y, B.x, A.y, C.gold, 1.5, [5, 4]);
        P.segment(B.x, A.y, B.x, B.y, C.gold, 1.5, [5, 4]);
      },
      onChange: out
    });
    A = p.addPoint('A', -2, -1, C.red); B = p.addPoint('B', 3, 3, C.red);
    function out() {
      const dx = B.x - A.x, dy = B.y - A.y;
      if (Math.abs(dx) < 1e-9) { $('o-pend').innerHTML = rows([['Pendiente', 'm\\ \\text{no definida (recta vertical)}'], ['Ángulo', '\\theta=90^\\circ']]); return; }
      const m = dy / dx; let th = deg(Math.atan(m)); if (th < 0) th += 180;
      $('o-pend').innerHTML = rows([
        ['Pendiente', `m=\\frac{${fmt(dy)}}{${fmt(dx)}}=${nice(m)}`],
        ['Ángulo', `\\theta=${m < 0 ? '180^\\circ+' : ''}\\arctan(${fmt(m)})=${fmt(th, 2)}^\\circ`],
      ]) + `<div><b>${m > 0 ? 'Creciente' : m < 0 ? 'Decreciente' : 'Horizontal'}</b></div>`;
    }
    out(); p.render();
  }

  /* ---------- 5. Recta ---------- */
  function labRecta() {
    let A, B;
    const p = new Plot($('c-recta'), {
      range: 8,
      draw(P) {
        if (A.x === B.x && A.y === B.y) return;
        P.lineThrough(A.x, A.y, B.x, B.y, C.blue, 2.5);
        const a = A.y - B.y, b = B.x - A.x, c = A.x * B.y - B.x * A.y;
        if (Math.abs(b) > 1e-9) P.point(0, -c / b, C.green, 'b');
        if (Math.abs(a) > 1e-9) P.point(-c / a, 0, C.gold, 'a');
      },
      onChange: out
    });
    A = p.addPoint('A', -2, -1, C.red); B = p.addPoint('B', 4, 2, C.red);
    function out() {
      let Ag = A.y - B.y, Bg = B.x - A.x, Cg = A.x * B.y - B.x * A.y;
      if (Math.abs(Ag) < 1e-9 && Math.abs(Bg) < 1e-9) { $('o-recta').textContent = 'Los puntos coinciden.'; return; }
      // normalizar: A > 0 (o B > 0)
      if (Ag < 0 || (Ag === 0 && Bg < 0)) { Ag = -Ag; Bg = -Bg; Cg = -Cg; }
      // simplificar si son enteros
      const allInt = [Ag, Bg, Cg].every(v => Math.abs(v - Math.round(v)) < 1e-9);
      if (allInt) {
        const g = (a, b) => b ? g(b, a % b) : a;
        const d = Math.abs(g(g(Math.round(Ag), Math.round(Bg)), Math.round(Cg))) || 1;
        Ag /= d; Bg /= d; Cg /= d;
      }
      const list = [];
      if (Math.abs(Bg) < 1e-9) {
        list.push(['Pendiente', 'm\\ \\text{no definida}'], ['Ecuación', `x=${nice(A.x)}`]);
      } else {
        const m = -Ag / Bg, b = -Cg / Bg;
        list.push(
          ['Pendiente', `m=${nice(m)}`],
          ['Punto–pendiente', `y${A.y >= 0 ? '-' : '+'}${fmt(Math.abs(A.y))}=${nice(m)}\\left(x${A.x >= 0 ? '-' : '+'}${fmt(Math.abs(A.x))}\\right)`],
          ['Pendiente–ordenada', `y=${poly([[m, 'x'], [b, '']])}`]
        );
        if (Math.abs(Ag) > 1e-9 && Math.abs(Cg) > 1e-9) {
          list.push(['Simétrica', `\\frac{x}{${nice(-Cg / Ag)}}+\\frac{y}{${nice(-Cg / Bg)}}=1`]);
        }
      }
      list.push(['General', poly([[Ag, 'x'], [Bg, 'y'], [Cg, '']]) + '=0']);
      const n = Math.hypot(Ag, Bg) * (Cg > 0 ? -1 : 1);
      list.push(['Normal', `${fmt(Ag / n)}x ${Bg / n >= 0 ? '+' : '-'} ${fmt(Math.abs(Bg / n))}y ${Cg / n >= 0 ? '+' : '-'} ${fmt(Math.abs(Cg / n))}=0`]);
      $('o-recta').innerHTML = rows(list);
    }
    out(); p.render();
  }

  /* ---------- 6. Relaciones ---------- */
  function labRel() {
    const m1 = slider('s-rel-m1', v => v.toFixed(1)), b1 = slider('s-rel-b1'), m2 = slider('s-rel-m2', v => v.toFixed(1)), b2 = slider('s-rel-b2');
    const p = new Plot($('c-rel'), {
      range: 10,
      draw(P) {
        P.fn(x => m1.v * x + b1.v, C.blue, 2.5);
        P.fn(x => m2.v * x + b2.v, C.red, 2.5);
        if (Math.abs(m1.v - m2.v) > 1e-9) {
          const x = (b2.v - b1.v) / (m1.v - m2.v);
          P.point(x, m1.v * x + b1.v, C.purple, 'I');
        }
        P.text('L₁', 7, m1.v * 7 + b1.v, C.blue, 4, -6);
        P.text('L₂', -8, m2.v * -8 + b2.v, C.red, 4, -6);
      }
    });
    function out() {
      const list = [['L_1', `y=${poly([[m1.v, 'x'], [b1.v, '']])}`], ['L_2', `y=${poly([[m2.v, 'x'], [b2.v, '']])}`]];
      let rel;
      if (Math.abs(m1.v - m2.v) < 1e-9) {
        rel = Math.abs(b1.v - b2.v) < 1e-9 ? 'Coincidentes' : 'Paralelas (no se cortan)';
        if (rel.startsWith('Par')) list.push(['Distancia', `d=\\frac{|${fmt(b2.v)}-(${fmt(b1.v)})|}{\\sqrt{1+${fmt(m1.v)}^2}}=${fmt(Math.abs(b2.v - b1.v) / Math.sqrt(1 + m1.v ** 2))}`]);
      } else {
        const x = (b2.v - b1.v) / (m1.v - m2.v), y = m1.v * x + b1.v;
        list.push(['Intersección', `I(${fmt(x)},\\,${fmt(y)})`]);
        const den = 1 + m1.v * m2.v;
        if (Math.abs(den) < 1e-9) { rel = 'Perpendiculares'; list.push(['Ángulo', '90^\\circ']); }
        else {
          let a = deg(Math.atan((m2.v - m1.v) / den)); if (a < 0) a += 180;
          list.push(['Ángulo de L_1 a L_2', `\\tan\\alpha=\\frac{${fmt(m2.v)}-(${fmt(m1.v)})}{1+(${fmt(m1.v)})(${fmt(m2.v)})}\\Rightarrow\\alpha=${fmt(a, 2)}^\\circ`]);
          rel = 'Oblicuas';
        }
      }
      $('o-rel').innerHTML = rows(list) + `<div><b>${rel}</b></div>`;
    }
    const upd = () => { out(); p.render(); };
    [m1, b1, m2, b2].forEach(s => s.on(upd));
    $('b-rel-par').onclick = () => { m2.v = m1.v; upd(); };
    $('b-rel-perp').onclick = () => {
      // pendientes cuyo recíproco negativo también cabe en el paso 0.1 del deslizador
      const ok = [0.2, 0.4, 0.5, 1, 2, 2.5, 5].flatMap(v => [v, -v]);
      const m = ok.reduce((best, v) => Math.abs(v - m1.v) < Math.abs(best - m1.v) ? v : best, 1);
      m1.v = m; m2.v = -1 / m; upd();
    };
    upd();
  }

  /* ---------- 7. Distancia punto-recta ---------- */
  function labDpr() {
    const sA = slider('s-dpr-A'), sB = slider('s-dpr-B'), sC = slider('s-dpr-C');
    let P0;
    const p = new Plot($('c-dpr'), {
      range: 8,
      draw(P) {
        const A = sA.v, B = sB.v, Cc = sC.v;
        if (A === 0 && B === 0) return;
        P.lineABC(A, B, Cc, C.blue, 2.5);
        const t = (A * P0.x + B * P0.y + Cc) / (A * A + B * B);
        const fx = P0.x - A * t, fy = P0.y - B * t;
        P.segment(P0.x, P0.y, fx, fy, C.red, 2, [6, 4]);
        P.point(fx, fy, C.green, 'Q');
      },
      onChange: out
    });
    P0 = p.addPoint('P', 3, 4, C.red);
    function out() {
      const A = sA.v, B = sB.v, Cc = sC.v;
      if (A === 0 && B === 0) { $('o-dpr').textContent = 'A y B no pueden ser ambos 0.'; return; }
      const num = A * P0.x + B * P0.y + Cc, den = Math.hypot(A, B);
      const t = num / (A * A + B * B);
      $('o-dpr').innerHTML = rows([
        ['Recta', poly([[A, 'x'], [B, 'y'], [Cc, '']]) + '=0'],
        ['Distancia', `d=\\frac{|(${fmt(A)})(${fmt(P0.x)})+(${fmt(B)})(${fmt(P0.y)})+(${fmt(Cc)})|}{\\sqrt{${fmt(A * A)}+${fmt(B * B)}}}=\\frac{${fmt(Math.abs(num))}}{${nice(den).split(' ')[0]}}=${fmt(Math.abs(num) / den)}`],
        ['Pie de la perpendicular', `Q(${fmt(P0.x - A * t)},\\,${fmt(P0.y - B * t)})`],
      ]) + `<div class="hint">El signo de ${tex('Ax_1+By_1+C')} (${num > 0 ? 'positivo' : num < 0 ? 'negativo' : 'cero'}) indica de qué lado de la recta está P.</div>`;
    }
    [sA, sB, sC].forEach(s => s.on(() => { out(); p.render(); }));
    out(); p.render();
  }

  /* ---------- 8. Triángulo ---------- */
  function triCenters(A, B, Cc) {
    const G = [(A.x + B.x + Cc.x) / 3, (A.y + B.y + Cc.y) / 3];
    const D = 2 * (A.x * (B.y - Cc.y) + B.x * (Cc.y - A.y) + Cc.x * (A.y - B.y));
    let O = null, H = null;
    if (Math.abs(D) > 1e-9) {
      const a2 = A.x ** 2 + A.y ** 2, b2 = B.x ** 2 + B.y ** 2, c2 = Cc.x ** 2 + Cc.y ** 2;
      O = [(a2 * (B.y - Cc.y) + b2 * (Cc.y - A.y) + c2 * (A.y - B.y)) / D,
           (a2 * (Cc.x - B.x) + b2 * (A.x - Cc.x) + c2 * (B.x - A.x)) / D];
      H = [A.x + B.x + Cc.x - 2 * O[0], A.y + B.y + Cc.y - 2 * O[1]];
    }
    const a = Math.hypot(B.x - Cc.x, B.y - Cc.y), b = Math.hypot(A.x - Cc.x, A.y - Cc.y), c = Math.hypot(A.x - B.x, A.y - B.y);
    const s = a + b + c;
    const I = s > 0 ? [(a * A.x + b * B.x + c * Cc.x) / s, (a * A.y + b * B.y + c * Cc.y) / s] : null;
    const area = Math.abs(D) / 4;
    return { G, O, H, I, a, b, c, area, r: s > 0 ? area / (s / 2) : 0, R: O ? Math.hypot(A.x - O[0], A.y - O[1]) : 0 };
  }
  function labTri() {
    let A, B, Cc;
    const ks = ['G', 'O', 'H', 'I', 'E'].reduce((o, k) => (o[k] = $('k-tri-' + k), o), {});
    const p = new Plot($('c-tri'), {
      range: 9,
      draw(P) {
        const t = triCenters(A, B, Cc);
        P.polygon([[A.x, A.y], [B.x, B.y], [Cc.x, Cc.y]], C.blue, 'rgba(42,93,159,.08)', 2.5);
        if (ks.G.checked) {
          [[A, B, Cc], [B, Cc, A], [Cc, A, B]].forEach(([u, v, w]) => P.segment(u.x, u.y, (v.x + w.x) / 2, (v.y + w.y) / 2, C.green, 1, [4, 3]));
          P.point(t.G[0], t.G[1], C.green, 'G');
        }
        if (ks.O.checked && t.O) { P.circle(t.O[0], t.O[1], t.R, C.gold, 1.2, null, [5, 4]); P.point(t.O[0], t.O[1], C.gold, 'O'); }
        if (ks.H.checked && t.H) {
          [[A, B, Cc], [B, Cc, A], [Cc, A, B]].forEach(([u, v, w]) => {
            const dx = w.x - v.x, dy = w.y - v.y, tt = ((u.x - v.x) * dx + (u.y - v.y) * dy) / (dx * dx + dy * dy || 1);
            P.segment(u.x, u.y, v.x + dx * tt, v.y + dy * tt, C.purple, 1, [4, 3]);
          });
          P.point(t.H[0], t.H[1], C.purple, 'H');
        }
        if (ks.I.checked && t.I) { P.circle(t.I[0], t.I[1], t.r, C.teal, 1.2); P.point(t.I[0], t.I[1], C.teal, 'I'); }
        if (ks.E.checked && t.O && t.H && Math.hypot(t.O[0] - t.H[0], t.O[1] - t.H[1]) > 1e-6) P.lineThrough(t.O[0], t.O[1], t.H[0], t.H[1], C.red, 1.2, [8, 4]);
      },
      onChange: out
    });
    A = p.addPoint('A', -5, -3, C.red); B = p.addPoint('B', 5, -2, C.red); Cc = p.addPoint('C', 1, 5, C.red);
    Object.values(ks).forEach(k => k.addEventListener('change', () => { out(); p.render(); }));
    function out() {
      const t = triCenters(A, B, Cc);
      const sides = [t.a, t.b, t.c].sort((x, y) => x - y);
      const eq = (x, y) => Math.abs(x - y) < 1e-6;
      let type = eq(t.a, t.b) && eq(t.b, t.c) ? 'equilátero' : (eq(t.a, t.b) || eq(t.b, t.c) || eq(t.a, t.c)) ? 'isósceles' : 'escaleno';
      const pyth = sides[2] ** 2 - sides[0] ** 2 - sides[1] ** 2;
      type += Math.abs(pyth) < 1e-6 ? ', rectángulo' : pyth > 0 ? ', obtusángulo' : ', acutángulo';
      if (t.area < 1e-9) { $('o-tri').innerHTML = '<b>Los tres puntos son colineales</b> (área = 0).'; return; }
      const list = [
        ['Área', `\\tfrac12|(${fmt(A.x)})(${fmt(B.y - Cc.y)})+(${fmt(B.x)})(${fmt(Cc.y - A.y)})+(${fmt(Cc.x)})(${fmt(A.y - B.y)})|=${fmt(t.area)}`],
        ['Lados', `a=${fmt(t.a)},\\ b=${fmt(t.b)},\\ c=${fmt(t.c)}`],
        ['Perímetro', fmt(t.a + t.b + t.c)],
        ['Baricentro', `G(${fmt(t.G[0])},\\,${fmt(t.G[1])})`],
      ];
      if (t.O) list.push(['Circuncentro', `O(${fmt(t.O[0])},\\,${fmt(t.O[1])}),\\ R=${fmt(t.R)}`], ['Ortocentro', `H(${fmt(t.H[0])},\\,${fmt(t.H[1])})`]);
      list.push(['Incentro', `I(${fmt(t.I[0])},\\,${fmt(t.I[1])}),\\ r=${fmt(t.r)}`]);
      $('o-tri').innerHTML = rows(list) + `<div><b>Triángulo ${type}</b></div>`;
    }
    out(); p.render();
  }

  /* ---------- 9. Circunferencia ---------- */
  function labCirc() {
    const h = slider('s-circ-h'), k = slider('s-circ-k'), r = slider('s-circ-r');
    const kt = $('k-circ-t');
    let T, custom = null;
    const p = new Plot($('c-circ'), {
      range: 10,
      draw(P) {
        let H = h.v, K = k.v, R = r.v;
        if (custom) ({ H, K, R } = custom);
        if (!(R > 0)) { if (custom && R === 0) P.point(H, K, C.blue, 'C'); return; }
        P.circle(H, K, R, C.blue, 2.5, 'rgba(42,93,159,.06)');
        P.point(H, K, C.blue, 'C');
        if (kt.checked && !custom) {
          // proyectar T sobre la circunferencia
          let ang = Math.atan2(T.y - K, T.x - H);
          if (!isFinite(ang)) ang = 0;
          T.x = +(H + R * Math.cos(ang)).toFixed(4); T.y = +(K + R * Math.sin(ang)).toFixed(4);
          P.segment(H, K, T.x, T.y, C.gold, 1.5, [5, 4]);
          P.lineABC(T.x - H, T.y - K, -((T.x - H) * T.x + (T.y - K) * T.y), C.red, 2);
        }
      },
      onChange: out, snap: 0
    });
    T = p.addPoint('T', 2 + 4 * Math.cos(1), -1 + 4 * Math.sin(1), C.red);
    function out() {
      const H = h.v, K = k.v, R = r.v;
      const D = -2 * H, E = -2 * K, F = H * H + K * K - R * R;
      const list = [
        ['Ordinaria', `${shift('x', H)}^2+${shift('y', K)}^2=${fmt(R * R)}`],
        ['General', `x^2+y^2 ${poly([[D, 'x'], [E, 'y'], [F, '']]).replace(/^(?!-)/, '+ ')}=0`],
        ['Área / perímetro', `\\pi r^2=${fmt(Math.PI * R * R)},\\quad 2\\pi r=${fmt(2 * Math.PI * R)}`],
      ];
      if (kt.checked) {
        const a = T.x - H, b = T.y - K;
        list.push(['Tangente en T', poly([[a, 'x'], [b, 'y'], [-(a * T.x + b * T.y), '']]) + '=0']);
      }
      $('o-circ').innerHTML = rows(list);
    }
    const upd = () => { custom = null; out(); p.render(); };
    [h, k, r].forEach(s => s.on(upd));
    kt.addEventListener('change', () => { p.points = kt.checked ? [T] : []; upd(); });
    $('b-circ-calc').onclick = () => {
      const D = +$('i-circ-D').value, E = +$('i-circ-E').value, F = +$('i-circ-F').value;
      const H = -D / 2, K = -E / 2, disc = D * D + E * E - 4 * F;
      let html = rows([
        ['Completando cuadrados', `\\left(x^2${D >= 0 ? '+' : ''}${fmt(D)}x+${fmt(D * D / 4)}\\right)+\\left(y^2${E >= 0 ? '+' : ''}${fmt(E)}y+${fmt(E * E / 4)}\\right)=${fmt(-F)}+${fmt(D * D / 4)}+${fmt(E * E / 4)}`],
        ['Ordinaria', `${shift('x', H)}^2+${shift('y', K)}^2=${fmt(disc / 4)}`],
        ['Centro', `C(${nice(H)},\\,${nice(K)})`],
      ]);
      if (disc > 0) html += rows([['Radio', `r=\\tfrac12\\sqrt{${fmt(disc)}}=${nice(Math.sqrt(disc) / 2)}`]]);
      else if (disc === 0) html += '<div><b>Degenerada: es un solo punto.</b></div>';
      else html += '<div><b>No hay lugar geométrico real</b> (circunferencia imaginaria).</div>';
      $('o-circ-calc').innerHTML = html;
      custom = { H, K, R: disc >= 0 ? Math.sqrt(disc) / 2 : NaN };
      p.points = [];
      p.render();
    };
    $('b-circ-calc').addEventListener('click', () => { kt.checked = false; });
    out(); p.render();
  }

  /* ---------- 10. Parábola ---------- */
  function labPar() {
    const o = $('s-par-o'), h = slider('s-par-h'), k = slider('s-par-k'), pp = slider('s-par-p'), kd = $('k-par-d');
    let Q;
    const p = new Plot($('c-par'), {
      range: 10, snap: 0,
      draw(P) {
        const H = h.v, K = k.v, p4 = pp.v; const vert = o.value === 'v';
        if (p4 === 0) { P.text('p = 0: la parábola degenera', -8, 8, C.red, 0, 0); return; }
        const F = vert ? [H, K + p4] : [H + p4, K];
        if (vert) {
          P.fn(x => K + (x - H) ** 2 / (4 * p4), C.blue, 2.5);
          P.lineABC(0, 1, -(K - p4), C.red, 1.8, [7, 4]);
          P.lineABC(1, 0, -H, '#bbb', 1, [2, 4]);
          P.segment(H - 2 * Math.abs(p4), F[1], H + 2 * Math.abs(p4), F[1], C.gold, 2);
        } else {
          P.param(t => H + t * t / (4 * p4), t => K + t, -40, 40, C.blue, 2.5, 1200);
          P.lineABC(1, 0, -(H - p4), C.red, 1.8, [7, 4]);
          P.lineABC(0, 1, -K, '#bbb', 1, [2, 4]);
          P.segment(F[0], K - 2 * Math.abs(p4), F[0], K + 2 * Math.abs(p4), C.gold, 2);
        }
        P.point(H, K, C.ink, 'V'); P.point(F[0], F[1], C.red, 'F');
        if (kd.checked) {
          // Q sobre la parábola (proyección por parámetro)
          if (vert) { Q.y = K + (Q.x - H) ** 2 / (4 * p4); } else { Q.x = H + (Q.y - K) ** 2 / (4 * p4); }
          const Dp = vert ? [Q.x, K - p4] : [H - p4, Q.y];
          P.segment(Q.x, Q.y, F[0], F[1], C.green, 1.5);
          P.segment(Q.x, Q.y, Dp[0], Dp[1], C.green, 1.5);
          P.text('d = ' + fmt(Math.hypot(Q.x - F[0], Q.y - F[1]), 2), Q.x, Q.y, C.green, 10, 18);
        }
      },
      onChange: () => { out(); }
    });
    Q = p.addPoint('P', 3, 0, C.green);
    function out() {
      const H = h.v, K = k.v, p4 = pp.v; const vert = o.value === 'v';
      if (p4 === 0) { $('o-par').innerHTML = 'Elige p ≠ 0.'; return; }
      let gen;
      if (vert) { // x^2 - 2Hx + H^2 - 4p y + 4pK = 0
        gen = 'x^2 ' + poly([[-2 * H, 'x'], [-4 * p4, 'y'], [H * H + 4 * p4 * K, '']]).replace(/^(?!-)/, '+ ') + '=0';
      } else {
        gen = 'y^2 ' + poly([[-4 * p4, 'x'], [-2 * K, 'y'], [K * K + 4 * p4 * H, '']]).replace(/^(?!-)/, '+ ') + '=0';
      }
      $('o-par').innerHTML = rows([
        ['Ordinaria', vert ? `${shift('x', H)}^2=${fmt(4 * p4)}${shift('y', K)}` : `${shift('y', K)}^2=${fmt(4 * p4)}${shift('x', H)}`],
        ['General', gen],
        ['Vértice', `V(${fmt(H)},\\,${fmt(K)})`],
        ['Foco', vert ? `F(${fmt(H)},\\,${fmt(K + p4)})` : `F(${fmt(H + p4)},\\,${fmt(K)})`],
        ['Directriz', vert ? `y=${fmt(K - p4)}` : `x=${fmt(H - p4)}`],
        ['Eje', vert ? `x=${fmt(H)}` : `y=${fmt(K)}`],
        ['Lado recto', `LR=|4p|=${fmt(Math.abs(4 * p4))}`],
      ]) + `<div><b>Abre hacia ${vert ? (p4 > 0 ? 'arriba' : 'abajo') : (p4 > 0 ? 'la derecha' : 'la izquierda')}</b></div>`;
    }
    const upd = () => { out(); p.render(); };
    [h, k, pp].forEach(s => s.on(upd)); o.addEventListener('change', upd);
    kd.addEventListener('change', () => { p.points = kd.checked ? [Q] : []; upd(); });
    upd();
  }

  /* ---------- 11. Elipse ---------- */
  function labElip() {
    const o = $('s-elip-o'), h = slider('s-elip-h'), k = slider('s-elip-k'), a = slider('s-elip-a'), b = slider('s-elip-b'), t = slider('s-elip-t', v => v.toFixed(2));
    function params() {
      let A = a.v, B = b.v;
      if (B > A) [A, B] = [B, A];
      const horiz = o.value === 'h';
      return { H: h.v, K: k.v, A, B, c: Math.sqrt(A * A - B * B), horiz };
    }
    const p = new Plot($('c-elip'), {
      range: 10,
      draw(P) {
        const { H, K, A, B, c, horiz } = params();
        const rx = horiz ? A : B, ry = horiz ? B : A;
        P.param(s => H + rx * Math.cos(s), s => K + ry * Math.sin(s), 0, 2 * Math.PI, C.blue, 2.5, 400);
        P.segment(H - rx, K, H + rx, K, '#999', 1, [3, 3]); P.segment(H, K - ry, H, K + ry, '#999', 1, [3, 3]);
        const F1 = horiz ? [H - c, K] : [H, K - c], F2 = horiz ? [H + c, K] : [H, K + c];
        const X = H + rx * Math.cos(t.v), Y = K + ry * Math.sin(t.v);
        P.segment(X, Y, F1[0], F1[1], C.green, 1.8); P.segment(X, Y, F2[0], F2[1], C.purple, 1.8);
        P.point(F1[0], F1[1], C.red, 'F₁'); P.point(F2[0], F2[1], C.red, 'F₂'); P.point(H, K, C.ink, 'C');
        P.point(X, Y, C.gold, 'P');
        if (c > 1e-9) {
          const e = c / A, dd = A / e;
          if (horiz) { P.lineABC(1, 0, -(H + dd), C.grey, 1, [6, 4]); P.lineABC(1, 0, -(H - dd), C.grey, 1, [6, 4]); }
          else { P.lineABC(0, 1, -(K + dd), C.grey, 1, [6, 4]); P.lineABC(0, 1, -(K - dd), C.grey, 1, [6, 4]); }
        }
      }
    });
    function out() {
      const { H, K, A, B, c, horiz } = params();
      const rx = horiz ? A : B, ry = horiz ? B : A;
      const X = H + rx * Math.cos(t.v), Y = K + ry * Math.sin(t.v);
      const F1 = horiz ? [H - c, K] : [H, K - c], F2 = horiz ? [H + c, K] : [H, K + c];
      const d1 = Math.hypot(X - F1[0], Y - F1[1]), d2 = Math.hypot(X - F2[0], Y - F2[1]);
      // general: b'^2 (x-h)^2 + a'^2 (y-k)^2 = a'^2 b'^2 con rx, ry
      const Ax = ry * ry, Cy = rx * rx;
      const gen = poly([[Ax, 'x^2'], [Cy, 'y^2'], [-2 * Ax * H, 'x'], [-2 * Cy * K, 'y'], [Ax * H * H + Cy * K * K - Ax * Cy, '']]) + '=0';
      $('o-elip').innerHTML = rows([
        ['Ordinaria', `\\frac{${shift('x', H)}^2}{${fmt(rx * rx)}}+\\frac{${shift('y', K)}^2}{${fmt(ry * ry)}}=1`],
        ['General', gen],
        ['a, b, c', `a=${fmt(A)},\\ b=${fmt(B)},\\ c=\\sqrt{a^2-b^2}=${fmt(c)}`],
        ['Vértices', horiz ? `(${fmt(H - A)},${fmt(K)}),\\ (${fmt(H + A)},${fmt(K)})` : `(${fmt(H)},${fmt(K - A)}),\\ (${fmt(H)},${fmt(K + A)})`],
        ['Focos', `(${fmt(F1[0])},${fmt(F1[1])}),\\ (${fmt(F2[0])},${fmt(F2[1])})`],
        ['Excentricidad', `e=\\frac ca=${fmt(c / A)}`],
        ['Lado recto', `\\frac{2b^2}{a}=${fmt(2 * B * B / A)}`],
        ['Propiedad', `d_1+d_2=${fmt(d1)}+${fmt(d2)}=${fmt(d1 + d2)}=2a`],
      ]) + (b.v > a.v ? `<div class="hint">Como b &gt; a, se intercambiaron para que a sea el semieje mayor.</div>` : '') + (c < 1e-9 ? '<div><b>a = b: ¡es una circunferencia!</b></div>' : '');
    }
    const upd = () => { out(); p.render(); };
    [h, k, a, b, t].forEach(s => s.on(upd)); o.addEventListener('change', upd);
    upd();
  }

  /* ---------- 12. Hipérbola ---------- */
  function labHip() {
    const o = $('s-hip-o'), h = slider('s-hip-h'), k = slider('s-hip-k'), a = slider('s-hip-a'), b = slider('s-hip-b'), t = slider('s-hip-t', v => v.toFixed(2));
    const p = new Plot($('c-hip'), {
      range: 10,
      draw(P) {
        const H = h.v, K = k.v, A = a.v, B = b.v, c = Math.hypot(A, B), horiz = o.value === 'h';
        // rectángulo auxiliar
        const rx = horiz ? A : B, ry = horiz ? B : A;
        P.polygon([[H - rx, K - ry], [H + rx, K - ry], [H + rx, K + ry], [H - rx, K + ry]], '#c9c2b0', null, 1);
        P.lineThrough(H, K, H + rx, K + ry, C.grey, 1.3, [6, 4]);
        P.lineThrough(H, K, H + rx, K - ry, C.grey, 1.3, [6, 4]);
        if (horiz) {
          P.param(s => H + A * Math.cosh(s), s => K + B * Math.sinh(s), -4, 4, C.blue, 2.5, 600);
          P.param(s => H - A * Math.cosh(s), s => K + B * Math.sinh(s), -4, 4, C.blue, 2.5, 600);
        } else {
          P.param(s => H + B * Math.sinh(s), s => K + A * Math.cosh(s), -4, 4, C.blue, 2.5, 600);
          P.param(s => H + B * Math.sinh(s), s => K - A * Math.cosh(s), -4, 4, C.blue, 2.5, 600);
        }
        const F1 = horiz ? [H - c, K] : [H, K - c], F2 = horiz ? [H + c, K] : [H, K + c];
        const X = horiz ? H + A * Math.cosh(t.v) : H + B * Math.sinh(t.v), Y = horiz ? K + B * Math.sinh(t.v) : K + A * Math.cosh(t.v);
        P.segment(X, Y, F1[0], F1[1], C.green, 1.8); P.segment(X, Y, F2[0], F2[1], C.purple, 1.8);
        P.point(F1[0], F1[1], C.red, 'F₁'); P.point(F2[0], F2[1], C.red, 'F₂'); P.point(H, K, C.ink, 'C');
        P.point(X, Y, C.gold, 'P');
      }
    });
    function out() {
      const H = h.v, K = k.v, A = a.v, B = b.v, c = Math.hypot(A, B), horiz = o.value === 'h';
      const F1 = horiz ? [H - c, K] : [H, K - c], F2 = horiz ? [H + c, K] : [H, K + c];
      const X = horiz ? H + A * Math.cosh(t.v) : H + B * Math.sinh(t.v), Y = horiz ? K + B * Math.sinh(t.v) : K + A * Math.cosh(t.v);
      const d1 = Math.hypot(X - F1[0], Y - F1[1]), d2 = Math.hypot(X - F2[0], Y - F2[1]);
      const sl = horiz ? B / A : A / B;
      const Ax = horiz ? B * B : -A * A, Cy = horiz ? -A * A : B * B; // b²(x-h)² - a²(y-k)² = a²b²  (o vertical)
      const rhs = horiz ? A * A * B * B : A * A * B * B;
      const gen = horiz
        ? poly([[Ax, 'x^2'], [Cy, 'y^2'], [-2 * Ax * H, 'x'], [-2 * Cy * K, 'y'], [Ax * H * H + Cy * K * K - rhs, '']]) + '=0'
        : poly([[-B * B, 'x^2'], [A * A, 'y^2'], [2 * B * B * H, 'x'], [-2 * A * A * K, 'y'], [-B * B * H * H + A * A * K * K - rhs, '']]) + '=0';
      $('o-hip').innerHTML = rows([
        ['Ordinaria', horiz ? `\\frac{${shift('x', H)}^2}{${fmt(A * A)}}-\\frac{${shift('y', K)}^2}{${fmt(B * B)}}=1` : `\\frac{${shift('y', K)}^2}{${fmt(A * A)}}-\\frac{${shift('x', H)}^2}{${fmt(B * B)}}=1`],
        ['General', gen],
        ['a, b, c', `a=${fmt(A)},\\ b=${fmt(B)},\\ c=\\sqrt{a^2+b^2}=${fmt(c)}`],
        ['Vértices', horiz ? `(${fmt(H - A)},${fmt(K)}),\\ (${fmt(H + A)},${fmt(K)})` : `(${fmt(H)},${fmt(K - A)}),\\ (${fmt(H)},${fmt(K + A)})`],
        ['Focos', `(${fmt(F1[0])},${fmt(F1[1])}),\\ (${fmt(F2[0])},${fmt(F2[1])})`],
        ['Asíntotas', `${shift('y', K)}=\\pm${fmt(sl)}${shift('x', H)}`],
        ['Excentricidad', `e=\\frac ca=${fmt(c / A)}`],
        ['Lado recto', `\\frac{2b^2}{a}=${fmt(2 * B * B / A)}`],
        ['Propiedad', `|d_1-d_2|=|${fmt(d1)}-${fmt(d2)}|=${fmt(Math.abs(d1 - d2))}=2a`],
      ]) + (Math.abs(A - B) < 1e-9 ? '<div><b>a = b: hipérbola equilátera</b></div>' : '');
    }
    const upd = () => { out(); p.render(); };
    [h, k, a, b, t].forEach(s => s.on(upd)); o.addEventListener('change', upd);
    upd();
  }

  /* ---------- 13. Ecuación general ---------- */
  function det3(m) {
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  }
  function analyzeConic(A, B, Cc, D, E, F) {
    const disc = B * B - 4 * A * Cc;
    const M = [[A, B / 2, D / 2], [B / 2, Cc, E / 2], [D / 2, E / 2, F]];
    const det = det3(M);
    const eps = 1e-9;
    const info = [];
    let type;
    if (Math.abs(A) < eps && Math.abs(B) < eps && Math.abs(Cc) < eps) {
      return { type: Math.abs(D) + Math.abs(E) > eps ? 'Recta (ecuación de primer grado)' : 'No es una curva', info, disc };
    }
    const degen = Math.abs(det) < 1e-7;
    if (disc < -eps) {
      if (degen) type = 'Elipse degenerada: un solo punto';
      else {
        const center = [(B * E - 2 * Cc * D) / (4 * A * Cc - B * B), (B * D - 2 * A * E) / (4 * A * Cc - B * B)];
        const Fp = F + (D * center[0] + E * center[1]) / 2;
        const tr = A + Cc, l1 = (tr + Math.sqrt((A - Cc) ** 2 + B * B)) / 2, l2 = (tr - Math.sqrt((A - Cc) ** 2 + B * B)) / 2;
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
      const center = [(B * E - 2 * Cc * D) / (4 * A * Cc - B * B), (B * D - 2 * A * E) / (4 * A * Cc - B * B)];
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
      let th = Math.abs(A - Cc) < eps ? 45 : deg(Math.atan2(B, A - Cc) / 2);
      if (th < 0) th += 90;
      info.push(['Rotación', `\\cot 2\\theta=\\frac{A-C}{B}=${Math.abs(A - Cc) < eps ? '0' : fmt((A - Cc) / B)}\\Rightarrow\\theta=${fmt(th, 2)}^\\circ`]);
      const t = rad(th), c = Math.cos(t), s = Math.sin(t);
      const Ap = A * c * c + B * c * s + Cc * s * s, Cp = A * s * s - B * c * s + Cc * c * c;
      const Dp = D * c + E * s, Ep = -D * s + E * c;
      info.push(['Sin término xy', poly([[Ap, "x'^2"], [Cp, "y'^2"], [Dp, "x'"], [Ep, "y'"], [F, '']]) + '=0']);
    }
    return { type, info, disc, det };
  }
  function labGen() {
    const ids = ['A', 'B', 'C', 'D', 'E', 'F'];
    let co = [1, 0, 4, -2, 8, -11];
    const p = new Plot($('c-gen'), {
      range: 10,
      draw(P) {
        const [A, B, Cc, D, E, F] = co;
        P.implicit((x, y) => A * x * x + B * x * y + Cc * y * y + D * x + E * y + F, C.blue, 2.5, 2);
        const r = analyzeConic(...co);
        if (r.type.startsWith('Elipse degenerada')) {
          const den = 4 * A * Cc - B * B;
          P.point((B * E - 2 * Cc * D) / den, (B * D - 2 * A * E) / den, C.blue, '');
        }
      }
    });
    function run() {
      co = ids.map(k => +$('i-gen-' + k).value || 0);
      const [A, B, Cc, D, E, F] = co;
      const r = analyzeConic(...co);
      $('o-gen').innerHTML = rows([
        ['Ecuación', poly([[A, 'x^2'], [B, 'xy'], [Cc, 'y^2'], [D, 'x'], [E, 'y'], [F, '']]) + '=0'],
        ['Indicador', `B^2-4AC=${fmt(B * B)}-4(${fmt(A)})(${fmt(Cc)})=${fmt(r.disc)}`],
      ]) + `<div><b>${r.type}</b></div>` + rows(r.info);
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

  /* ---------- 14. Transformación ---------- */
  function labTrans() {
    const h = slider('s-trans-h'), k = slider('s-trans-k'), t = slider('s-trans-t', v => v + '°');
    let P0;
    const p = new Plot($('c-trans'), {
      range: 8,
      draw(P) {
        const th = rad(t.v), c = Math.cos(th), s = Math.sin(th), H = h.v, K = k.v;
        const L = 30;
        P.segment(H - L * c, K - L * s, H + L * c, K + L * s, C.purple, 2);
        P.segment(H + L * s, K - L * c, H - L * s, K + L * c, C.purple, 2);
        P.text("x'", H + 7 * c, K + 7 * s, C.purple, 4, -6);
        P.text("y'", H - 7 * s, K + 7 * c, C.purple, 6, 0);
        P.point(H, K, C.purple, "O'");
        // proyecciones sobre los nuevos ejes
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
      const th = rad(t.v), c = Math.cos(th), s = Math.sin(th), H = h.v, K = k.v;
      const x1 = P0.x - H, y1 = P0.y - K;
      const xp = x1 * c + y1 * s, yp = -x1 * s + y1 * c;
      $('o-trans').innerHTML = rows([
        ['Original', `P(${fmt(P0.x)},\\,${fmt(P0.y)})`],
        ['Tras trasladar a O\'', `(x-h,\\,y-k)=(${fmt(x1)},\\,${fmt(y1)})`],
        ['Tras rotar θ', `x'=${fmt(x1)}\\cos${t.v}^\\circ+${fmt(y1)}\\sin${t.v}^\\circ=${fmt(xp)}`],
        ['', `y'=-${fmt(x1)}\\sin${t.v}^\\circ+${fmt(y1)}\\cos${t.v}^\\circ=${fmt(yp)}`],
        ['Nuevas coordenadas', `P(x',y')=(${fmt(xp)},\\,${fmt(yp)})`],
      ]);
    }
    [h, k, t].forEach(s => s.on(() => { out(); p.render(); }));
    out(); p.render();
  }

  /* ---------- 15. Polares ---------- */
  function labPolar() {
    const sc = $('s-pol-c'), a = slider('s-pol-a', v => v.toFixed(1)), n = slider('s-pol-n', v => v.toFixed(1)), tm = slider('s-pol-t', v => v.toFixed(2));
    const curves = {
      rosa: { r: (t) => a.v * Math.cos(n.v * t), eq: () => `r=${fmt(a.v)}\\cos(${fmt(n.v)}\\theta)`, note: () => Number.isInteger(n.v) ? `Rosa de ${n.v % 2 ? n.v : 2 * n.v} pétalos` : 'n no entero: la curva no se cierra en 2π' },
      card: { r: (t) => a.v * (1 + Math.cos(t)), eq: () => `r=${fmt(a.v)}(1+\\cos\\theta)`, note: () => 'Cardioide (forma de corazón)' },
      limacon: { r: (t) => n.v + a.v * Math.cos(t), eq: () => `r=${fmt(n.v)}+${fmt(a.v)}\\cos\\theta`, note: () => n.v < a.v ? 'b < a: caracol con lazo interior' : n.v === a.v ? 'b = a: cardioide' : n.v < 2 * a.v ? 'a < b < 2a: caracol con hendidura' : 'b ≥ 2a: caracol convexo' },
      lemn: { r: null, eq: () => `r^2=${fmt(a.v * a.v)}\\cos 2\\theta`, note: () => 'Lemniscata de Bernoulli (∞)' },
      arq: { r: (t) => a.v * 0.2 * t, eq: () => `r=${fmt(a.v * 0.2)}\\,\\theta`, note: () => 'Espiral de Arquímedes: separación constante entre vueltas' },
      log: { r: (t) => a.v * 0.2 * Math.exp(0.15 * t), eq: () => `r=${fmt(a.v * 0.2)}\\,e^{0.15\\theta}`, note: () => 'Espiral logarítmica (concha de nautilo)' },
      conica: { r: (t) => (n.v * a.v * 0.5) / (1 - n.v * Math.cos(t)), eq: () => `r=\\frac{(${fmt(n.v)})(${fmt(a.v * 0.5)})}{1-${fmt(n.v)}\\cos\\theta}`, note: () => n.v < 1 ? 'e < 1: elipse' : n.v === 1 ? 'e = 1: parábola' : 'e > 1: hipérbola' },
    };
    const p = new Plot($('c-polar'), {
      range: 10,
      draw(P) {
        // círculos polares de referencia
        for (let r = 2; r <= 12; r += 2) P.circle(0, 0, r, '#efe9dc', 1);
        for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; P.segment(0, 0, 14 * Math.cos(t), 14 * Math.sin(t), '#efe9dc', 1); }
        const cv = curves[sc.value];
        if (sc.value === 'lemn') {
          const r = (t) => { const v = a.v * a.v * Math.cos(2 * t); return v >= 0 ? Math.sqrt(v) : NaN; };
          P.polar(r, 0, tm.v, C.blue, 2.5, 2000);
          P.polar(t => -r(t), 0, tm.v, C.blue, 2.5, 2000);
        } else {
          P.polar(cv.r, 0, tm.v, C.blue, 2.5, 2500);
          const r = cv.r(tm.v);
          if (isFinite(r)) { P.segment(0, 0, r * Math.cos(tm.v), r * Math.sin(tm.v), C.red, 1.5); P.point(r * Math.cos(tm.v), r * Math.sin(tm.v), C.red, ''); }
        }
      }
    });
    function out() {
      const cv = curves[sc.value];
      $('o-pol').innerHTML = `<div>${tex(cv.eq())}</div><div><b>${cv.note()}</b></div>`;
    }
    const upd = () => { out(); p.render(); };
    [a, n, tm].forEach(s => s.on(upd));
    sc.addEventListener('change', () => {
      const defs = { rosa: [5, 3], card: [4, 1], limacon: [4, 2], lemn: [7, 1], arq: [5, 1], log: [5, 1], conica: [6, 0.6] };
      [a.v, n.v] = defs[sc.value];
      tm.v = sc.value === 'arq' || sc.value === 'log' ? 12.57 : 6.28;
      upd();
    });
    $('b-pol-xy').onclick = () => {
      const x = +$('i-pol-x').value, y = +$('i-pol-y').value;
      let th = deg(Math.atan2(y, x)); if (th < 0) th += 360;
      $('o-pol-conv').innerHTML = rows([['r', `\\sqrt{${fmt(x)}^2+${fmt(y)}^2}=${nice(Math.hypot(x, y))}`], ['θ', `${fmt(th, 3)}^\\circ = ${fmt(rad(th), 4)}\\text{ rad}`]]);
    };
    $('b-pol-rt').onclick = () => {
      const r = +$('i-pol-r').value, th = rad(+$('i-pol-th').value);
      $('o-pol-conv').innerHTML = rows([['x', `${fmt(r)}\\cos(${fmt(+$('i-pol-th').value)}^\\circ)=${fmt(r * Math.cos(th))}`], ['y', `${fmt(r)}\\sin(${fmt(+$('i-pol-th').value)}^\\circ)=${fmt(r * Math.sin(th))}`]]);
    };
    upd();
  }

  /* ---------- 16. Paramétricas ---------- */
  function labParam() {
    const sc = $('s-par2-c'), ts = slider('s-par2-t', v => v.toFixed(2));
    const R = 1.4;
    const curves = {
      cic: { x: t => R * (t - Math.sin(t)) - 8.8, y: t => R * (1 - Math.cos(t)), t1: 4 * Math.PI, eq: 'x=r(t-\\sin t),\\quad y=r(1-\\cos t)', note: 'Trayectoria de un punto en el borde de una rueda que rueda sin deslizar.',
        extra(P, t) { const cx = R * t - 8.8; P.circle(cx, R, R, C.grey, 1.2); P.segment(cx, R, this.x(t), this.y(t), C.grey, 1.2); P.segment(-10, 0, 10, 0, C.ink, 1.5); } },
      elip: { x: t => 7 * Math.cos(t), y: t => 4 * Math.sin(t), t1: 2 * Math.PI, eq: 'x=7\\cos t,\\quad y=4\\sin t', note: 'Eliminando t: x²/49 + y²/16 = 1.',
        extra(P, t) { P.circle(0, 0, 7, '#ddd', 1); P.circle(0, 0, 4, '#ddd', 1); P.segment(0, 0, 7 * Math.cos(t), 7 * Math.sin(t), C.grey, 1); } },
      liss: { x: t => 7 * Math.sin(3 * t + Math.PI / 2), y: t => 7 * Math.sin(2 * t), t1: 2 * Math.PI, eq: 'x=7\\sin(3t+\\tfrac{\\pi}{2}),\\quad y=7\\sin 2t', note: 'Curvas de Lissajous: superposición de dos movimientos armónicos.' },
      epi: { x: t => 4 * Math.cos(t) - Math.cos(4 * t), y: t => 4 * Math.sin(t) - Math.sin(4 * t), t1: 2 * Math.PI, eq: 'x=4\\cos t-\\cos 4t,\\quad y=4\\sin t-\\sin 4t', note: 'Epicicloide de 3 cúspides: círculo de radio 1 rodando por fuera de uno de radio 3.',
        extra(P, t) { P.circle(0, 0, 3, C.grey, 1.2); P.circle(4 * Math.cos(t), 4 * Math.sin(t), 1, C.grey, 1.2); } },
      hipo: { x: t => 7 * Math.cos(t) ** 3, y: t => 7 * Math.sin(t) ** 3, t1: 2 * Math.PI, eq: 'x=7\\cos^3 t,\\quad y=7\\sin^3 t', note: 'Astroide: x^{2/3} + y^{2/3} = 7^{2/3}.',
        extra(P, t) { P.circle(0, 0, 7, C.grey, 1.2); P.circle(5.25 * Math.cos(t), 5.25 * Math.sin(t), 1.75, C.grey, 1.2); } },
      tiro: { x: t => 12 * Math.cos(rad(55)) * t - 9, y: t => 12 * Math.sin(rad(55)) * t - 4.9 * t * t - 3, t1: 2 * 12 * Math.sin(rad(55)) / 9.8, eq: 'x=v_0\\cos\\alpha\\,t,\\quad y=v_0\\sin\\alpha\\,t-\\tfrac12 g t^2', note: 'v₀ = 12 m/s, α = 55°, g = 9.8 m/s². La trayectoria es una parábola.',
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
      $('o-param').innerHTML = `<div>${tex(cv.eq)}</div><div>${tex(`t=${fmt(t, 2)}\\Rightarrow (${fmt(cv.x(t) + (sc.value === 'cic' ? 8.8 : sc.value === 'tiro' ? 9 : 0), 2)},\\,${fmt(cv.y(t) + (sc.value === 'tiro' ? 3 : 0), 2)})`)}</div><div class="hint">${cv.note}</div>`;
    }
    const upd = () => { out(); p.render(); };
    ts.on(upd);
    sc.addEventListener('change', () => { ts.v = 1; upd(); });
    let anim = null;
    $('b-par2-play').onclick = () => {
      if (anim) { cancelAnimationFrame(anim); anim = null; $('b-par2-play').textContent = '▶ Animar'; return; }
      $('b-par2-play').textContent = '⏸ Pausa';
      let start = null; const from = ts.v >= 1 ? 0 : ts.v;
      const step = (now) => {
        if (start === null) start = now;
        const v = from + (now - start) / 5000;
        ts.v = Math.min(1, v); upd();
        if (v < 1) anim = requestAnimationFrame(step); else { anim = null; $('b-par2-play').textContent = '▶ Animar'; }
      };
      anim = requestAnimationFrame(step);
    };
    upd();
  }

  /* ---------- Autoevaluación ---------- */
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const rndNZ = (a, b) => { let v; do v = rnd(a, b); while (v === 0); return v; };
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const generators = [
    () => { const tri = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]][rnd(0, 3)]; const x1 = rnd(-5, 5), y1 = rnd(-5, 5); const sx = rnd(0, 1) ? 1 : -1, sy = rnd(0, 1) ? 1 : -1;
      return { q: `Distancia entre $(${x1},${y1})$ y $(${x1 + sx * tri[0]},${y1 + sy * tri[1]})$:`, ok: `${tri[2]}`, bad: [`${tri[0] + tri[1]}`, `${tri[2] + 1}`, `\\sqrt{${tri[2]}}`], why: `$\\sqrt{${tri[0]}^2+${tri[1]}^2}=${tri[2]}$` }; },
    () => { const x1 = rnd(-8, 8), y1 = rnd(-8, 8), x2 = x1 + 2 * rnd(-4, 4), y2 = y1 + 2 * rndNZ(-4, 4);
      const M = `(${(x1 + x2) / 2},${(y1 + y2) / 2})`;
      return { q: `Punto medio entre $(${x1},${y1})$ y $(${x2},${y2})$:`, ok: M, bad: [`(${x2 - x1},${y2 - y1})`, `(${(x2 - x1) / 2},${(y2 - y1) / 2})`, `(${(x1 + x2) / 2},${-(y1 + y2) / 2})`], why: 'Promedia las coordenadas.' }; },
    () => { const a = rndNZ(-4, 4), b = rndNZ(-4, 4); const m = a / b;
      return { q: `Pendiente de una recta perpendicular a una de pendiente $${nice(m)}$:`, ok: nice(-1 / m), bad: [nice(m), nice(-m), nice(1 / m)], why: '$m_1 m_2=-1$', dedupe: true }; },
    () => { const h = rnd(-6, 6), k = rnd(-6, 6), r = rnd(1, 7); const D = -2 * h, E = -2 * k, F = h * h + k * k - r * r;
      return { q: `Centro y radio de $x^2+y^2${poly([[D, 'x'], [E, 'y'], [F, '']]).replace(/^(?!-)/, '+')}=0$:`, ok: `C(${h},${k}),\\ r=${r}`, bad: [`C(${-h},${-k}),\\ r=${r}`, `C(${h},${k}),\\ r=${r * r}`, `C(${D},${E}),\\ r=${r}`], why: '$h=-D/2,\\ k=-E/2,\\ r=\\frac12\\sqrt{D^2+E^2-4F}$', dedupe: true }; },
    () => { const opts = [[1, 0, 1, 'Circunferencia'], [rnd(2, 5), 0, 1, 'Elipse'], [1, 0, -rnd(1, 5), 'Hipérbola'], [0, 0, rnd(1, 4), 'Parábola'], [1, 2, 1, 'Parábola'], [0, rnd(1, 5), 0, 'Hipérbola'], [2, 1, 3, 'Elipse']];
      const [A, B, Cc, ans] = opts[rnd(0, opts.length - 1)];
      return { q: `¿Qué cónica representa $${poly([[A, 'x^2'], [B, 'xy'], [Cc, 'y^2'], [rnd(-5, 5), 'x'], [rnd(1, 5), 'y'], [-rnd(1, 9), '']])}=0$? (no degenerada)`, ok: `\\text{${ans}}`, bad: ['Circunferencia', 'Elipse', 'Parábola', 'Hipérbola'].filter(s => s !== ans).map(s => `\\text{${s}}`), why: `$B^2-4AC=${B * B - 4 * A * Cc}$` }; },
    () => { const p = rndNZ(-4, 4); const vert = rnd(0, 1);
      return { q: `Foco de la parábola $${vert ? 'x^2' : 'y^2'}=${4 * p}${vert ? 'y' : 'x'}$:`, ok: vert ? `(0,${p})` : `(${p},0)`, bad: vert ? [`(${p},0)`, `(0,${4 * p})`, `(0,${-p})`] : [`(0,${p})`, `(${4 * p},0)`, `(${-p},0)`], why: `$4p=${4 * p}\\Rightarrow p=${p}$` }; },
    () => { const [a, b, c] = [[5, 4, 3], [5, 3, 4], [13, 12, 5], [10, 8, 6], [17, 15, 8]][rnd(0, 4)];
      return { q: `Excentricidad de $\\frac{x^2}{${a * a}}+\\frac{y^2}{${b * b}}=1$:`, ok: nice(c / a), bad: [nice(b / a), nice(a / c), nice(c / b)], why: `$c=\\sqrt{${a * a}-${b * b}}=${c}$, $e=c/a$`, dedupe: true }; },
    () => { const A = rndNZ(-5, 5), B = rndNZ(-5, 5); const tri = [[3, 4, 5], [6, 8, 10]][rnd(0, 1)]; const AA = tri[0], BB = tri[1]; const x = rnd(-3, 3), y = rnd(-3, 3); const val = rnd(1, 4) * tri[2]; const Cc = val - AA * x - BB * y;
      void A; void B;
      return { q: `Distancia del punto $(${x},${y})$ a la recta $${poly([[AA, 'x'], [BB, 'y'], [Cc, '']])}=0$:`, ok: `${val / tri[2]}`, bad: [`${val}`, `${val / tri[2] + 1}`, `${nice(val / Math.sqrt(AA + BB))}`], why: `$\\frac{|${val}|}{\\sqrt{${AA * AA}+${BB * BB}}}=${val / tri[2]}$`, dedupe: true }; },
    () => { const a = rnd(2, 6), b = rnd(1, 6);
      return { q: `Asíntotas de $\\frac{x^2}{${a * a}}-\\frac{y^2}{${b * b}}=1$:`, ok: `y=\\pm${nice(b / a)}x`, bad: [`y=\\pm${nice(a / b)}x`, `y=\\pm${nice((b * b) / (a * a))}x`, `y=\\pm${a * b}x`], why: '$y=\\pm\\frac ba x$', dedupe: true }; },
    () => { const x = rnd(-6, 6), y = rnd(-6, 6), m = rndNZ(-4, 4); const b = y - m * x;
      return { q: `Ecuación de la recta con pendiente $${m}$ que pasa por $(${x},${y})$:`, ok: `y=${poly([[m, 'x'], [b, '']])}`, bad: [`y=${poly([[m, 'x'], [-b, '']])}`, `y=${poly([[-m, 'x'], [b, '']])}`, `y=${poly([[m, 'x'], [y + m * x, '']])}`], why: `$y-${y}=${m}(x-${x})$`, dedupe: true }; },
  ];
  let answered = 0, correct = 0;
  function newQuiz() {
    answered = 0; correct = 0;
    const box = $('quizBox'); box.innerHTML = '';
    const picks = shuffle(generators.slice()).slice(0, 6);
    picks.forEach((g, i) => {
      let q; let tries = 0;
      do { q = g(); tries++; } while (q.dedupe && new Set([q.ok, ...q.bad]).size < 4 && tries < 20);
      const bad = [...new Set(q.bad.filter(b => b !== q.ok))].slice(0, 3);
      const opts = shuffle([q.ok, ...bad]);
      const div = document.createElement('div'); div.className = 'quiz-q';
      div.innerHTML = `<div><b>${i + 1}.</b> ${q.q}</div><div class="opts"></div><div class="fb"></div>`;
      const od = div.querySelector('.opts');
      opts.forEach(o => {
        const b = document.createElement('button'); b.innerHTML = tex(o);
        b.onclick = () => {
          if (div.dataset.done) return; div.dataset.done = 1; answered++;
          od.querySelectorAll('button').forEach((bb, j) => { if (opts[j] === q.ok) bb.classList.add('correct'); });
          if (o === q.ok) { correct++; div.querySelector('.fb').innerHTML = '✅ ¡Correcto! ' + q.why; }
          else { b.classList.add('wrong'); div.querySelector('.fb').innerHTML = '❌ Incorrecto. ' + q.why; }
          if (window.renderMathInElement) renderMathInElement(div.querySelector('.fb'), mathOpts);
          $('quizScore').textContent = `Puntaje: ${correct} / ${answered}` + (answered === picks.length ? (correct === picks.length ? ' · ¡Perfecto! 🎉' : '') : '');
        };
        od.appendChild(b);
      });
      box.appendChild(div);
    });
    if (window.renderMathInElement) renderMathInElement(box, mathOpts);
    $('quizScore').textContent = '';
  }

  /* ---------- Navegación ---------- */
  function nav() {
    const links = [...document.querySelectorAll('#navList a')];
    const secs = links.map(a => document.querySelector(a.getAttribute('href')));
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    secs.forEach(s => s && io.observe(s));
    $('navSearch').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      links.forEach((l, i) => {
        const txt = (l.textContent + ' ' + (secs[i] ? secs[i].textContent.slice(0, 4000) : '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        l.parentElement.classList.toggle('hidden', q && !txt.includes(q));
      });
    });
    const sb = $('sidebar');
    $('menuBtn').onclick = () => sb.classList.toggle('open');
    links.forEach(l => l.addEventListener('click', () => sb.classList.remove('open')));
    const tt = $('toTop');
    window.addEventListener('scroll', () => tt.classList.toggle('show', window.scrollY > 600));
    tt.onclick = () => window.scrollTo({ top: 0 });
  }

  const mathOpts = {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
    throwOnError: false
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (window.renderMathInElement) renderMathInElement(document.body, mathOpts);
    const labs = [labPlano, labDist, labDiv, labPend, labRecta, labRel, labDpr, labTri, labCirc, labPar, labElip, labHip, labGen, labTrans, labPolar, labParam];
    labs.forEach(fn => { try { fn(); } catch (e) { console.error(fn.name, e); } });
    nav();
    newQuiz();
    $('b-quiz-new').onclick = newQuiz;
  });
})();
