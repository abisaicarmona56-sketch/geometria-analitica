/* Laboratorios de cónicas: circunferencia (con tres puntos y tangentes), elipse, parábola, hipérbola,
   ecuación general y transformación de ejes. */
(function () {
  'use strict';
  const { $, fmt, num, raiz, raizTex, enteros, general, tex, poly, shift, rows, slider, deg, rad, rnd, pick, ease, playButton, pasos, whileVisible, reto, LABS, boot } = GA;
  const C = window.PC;
  const GHOST = C.purple;
  const labOf = (id) => $(id).closest('.lab');
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const plusFirst = (s) => s.replace(/^(?!-)/, '+ ');
  const CON = ['x^2', 'y^2', 'x', 'y', ''];
  const forma = (h, k) => h === 0 && k === 0 ? 'Canónica' : 'Ordinaria'; // con el centro (o vértice) en el origen, canónica
  // h + s·√v2 en TeX: exacto si se puede
  function mas(h, s, v2) {
    const t = raizTex(v2), v = h + s * Math.sqrt(v2);
    if (t === null) return fmt(v);
    if (!t.includes('sqrt')) return num(v);
    return `${h ? num(h) : ''}${s < 0 ? '-' : h ? '+' : ''}${t}`;
  }
  const put = (s, x) => { s.v = x; s.show(x); }; // coloca un deslizador y muestra el valor exacto
  const den = (v2) => { const t = num(v2, 400); return t.replace(/\\tfrac\{(\d+)\}\{(\d+)\}/, '$1/$2'); }; // denominador compacto: 9/4

  /* ---------- Circunferencia ---------- */
  function labCirc() {
    const h = slider('s-circ-h'), k = slider('s-circ-k'), r = slider('s-circ-r');
    const kt = $('k-circ-t');
    let T, ex = null, R = null; // ex: circunferencia exacta que viene de una ecuación {H, K, r2}
    const cur = () => ex || { H: h.v, K: k.v, r2: r.v * r.v };
    const p = new Plot($('c-circ'), {
      range: 10,
      draw(P) {
        if (R && R.active && R.ghost) { const t = R.target; P.circle(t.h, t.k, t.r, GHOST, 2.5, 'rgba(122,63,160,.06)', [8, 6]); }
        const { H, K, r2 } = cur();
        if (!(r2 > 0)) { if (r2 === 0) P.point(H, K, C.blue, 'C'); return; }
        const Rr = Math.sqrt(r2);
        P.circle(H, K, Rr, C.blue, 2.5, 'rgba(42,93,159,.06)');
        P.point(H, K, C.blue, 'C');
        let ang = Math.atan2(T.y - K, T.x - H); if (!isFinite(ang)) ang = 0;
        const X = kt.checked ? ang : 0.6;
        const Tx = H + Rr * Math.cos(X), Ty = K + Rr * Math.sin(X);
        P.segment(H, K, Tx, Ty, C.gold, 2, [5, 4]);
        P.text('r = ' + fmt(Rr), (H + Tx) / 2, (K + Ty) / 2, C.gold, 6, -4, '700 12.5px Inter, sans-serif');
        if (kt.checked) {
          T.x = +Tx.toFixed(4); T.y = +Ty.toFixed(4);
          P.lineABC(Tx - H, Ty - K, -((Tx - H) * Tx + (Ty - K) * Ty), C.red, 2);
        }
      },
      onChange: out, snap: 0
    });
    T = p.addPoint('T', 2 + 4 * Math.cos(1), -1 + 4 * Math.sin(1), C.red);
    function out() {
      const { H, K, r2 } = cur();
      if (!(r2 > 0)) { $('o-circ').innerHTML = r2 === 0 ? 'Solo existe el punto C.' : 'No hay ningún punto real que graficar.'; return; }
      const list = [
        [forma(H, K), `${shift('x', H)}^2+${shift('y', K)}^2=\\oro{${num(r2)}}`],
        ['General', general([1, 1, -2 * H, -2 * K, H * H + K * K - r2], CON)],
        ['Centro y radio', `\\azul{C(${num(H)},\\,${num(K)})},\\quad \\oro{r=${raiz(r2)}}`],
        ['Área / perímetro', `\\pi r^2=${fmt(Math.PI * r2)},\\quad 2\\pi r=${fmt(2 * Math.PI * Math.sqrt(r2))}`],
      ];
      if (kt.checked) {
        const a = T.x - H, b = T.y - K;
        list.push(['Tangente en T', poly([[a, 'x'], [b, 'y'], [-(a * T.x + b * T.y), '']]) + '=0']);
      }
      $('o-circ').innerHTML = rows(list);
      if (R) R.update();
    }
    const upd = () => { out(); p.render(); };
    const caja = () => { const q = Math.max(1, r.v); return [[h.v - q, k.v - q], [h.v + q, k.v + q]]; };
    [h, k, r].forEach(s => s.on(() => { ex = null; p.follow(caja()); upd(); }));
    kt.addEventListener('change', () => { p.points = kt.checked ? [T] : []; p.render(); out(); });
    function calcular() {
      const [A, D0, E0, F0] = ['A', 'D', 'E', 'F'].map(q => +$('i-circ-' + q).value || 0), box = $('o-circ-calc');
      if (!A) { box.textContent = 'El coeficiente de x² + y² no puede ser 0.'; return; }
      const D = D0 / A, E = E0 / A, F = F0 / A, H = -D / 2 + 0, K = -E / 2 + 0, r2 = H * H + K * K - F;
      const cuad = (v, c) => c === 0 ? `${v}^2` : `\\left(${v}^2${c > 0 ? '+' : '-'}${Math.abs(c) === 1 ? '' : num(Math.abs(c))}${v}\\oro{+${num(c * c / 4)}}\\right)`;
      const lin = (c, v) => c === 0 ? '' : `${c > 0 ? '+' : '-'}${Math.abs(c) === 1 && v ? '' : num(Math.abs(c))}${v}`;
      const list = [];
      if (A !== 1) list.push([`Divide todo entre ${fmt(A)}`, `x^2+y^2${lin(D, 'x')}${lin(E, 'y')}${lin(F, '')}=0`]);
      list.push(
        ['Agrupa y completa cuadrados', `${cuad('x', D)}+${cuad('y', E)}=${num(-F + 0)}\\oro{${D ? `+${num(D * D / 4)}` : ''}${E ? `+${num(E * E / 4)}` : ''}}`],
        ['Factoriza', `${shift('x', H)}^2+${shift('y', K)}^2=${num(r2)}`],
        ['Lee el centro', `\\azul{C(${num(H)},\\,${num(K)})}`]);
      if (r2 > 1e-12) list.push(['Saca raíz para el radio', `\\oro{r}=\\sqrt{${num(r2)}}=\\oro{${raiz(r2)}}`]);
      box.innerHTML = rows(list.map(([a, b], i) => [`${i + 1}. ${a}`, b])) + (r2 > 1e-12 ? '' : Math.abs(r2) <= 1e-12 ? '<div><b>El radio es 0: es un solo punto.</b></div>' : '<div><b>r² es negativo: no hay ningún punto real.</b></div>');
      ex = { H, K, r2: Math.abs(r2) < 1e-12 ? 0 : r2 };
      put(h, H); put(k, K); put(r, Math.sqrt(Math.max(0, r2)));
      kt.checked = false; p.points = [];
      const q = Math.max(1, Math.sqrt(Math.max(0, r2)));
      p.focus([[H - q, K - q], [H + q, K + q]]); upd();
    }
    $('b-circ-calc').onclick = calcular;
    R = reto($('r-circ'), {
      make() { return { h: rnd(-6, 6), k: rnd(-6, 6), r: rnd(2, 7) }; },
      tex(t) { return `x^2+y^2 ${plusFirst(poly([[-2 * t.h, 'x'], [-2 * t.k, 'y'], [t.h * t.h + t.k * t.k - t.r * t.r, '']]))}=0`; },
      check(t) { return !ex && h.v === t.h && k.v === t.k && r.v === t.r; },
      redraw() { p.render(); },
    });
    LABS.circ = { el: labOf('c-circ'), load(d) { ['A', 'D', 'E', 'F'].forEach(q => { $('i-circ-' + q).value = d[q] ?? 1; }); calcular(); } };
    out(); p.render();
  }

  /* ---------- Circunferencia por tres puntos ---------- */
  // Mediatriz del segmento UV: puntos (x,y) que equidistan de U y V, como [A, B, C] con enteros.
  function mediatriz(U, V) {
    const l = [2 * (V[0] - U[0]), 2 * (V[1] - U[1]), U[0] ** 2 + U[1] ** 2 - V[0] ** 2 - V[1] ** 2];
    return enteros(l) || l;
  }
  function cruce(l, m) { // punto común de dos rectas [A, B, C], o null si son paralelas
    const det = l[0] * m[1] - m[0] * l[1];
    return Math.abs(det) < 1e-9 ? null : [(l[1] * m[2] - m[1] * l[2]) / det + 0, (m[0] * l[2] - l[0] * m[2]) / det + 0];
  }
  function labC3() {
    let A, B, D;
    const xy = (q) => [q.x, q.y];
    const data = () => {
      const P1 = xy(A), Q1 = xy(B), R1 = xy(D), m1 = mediatriz(P1, Q1), m2 = mediatriz(Q1, R1), c = cruce(m1, m2);
      return { P1, Q1, R1, m1, m2, c, r2: c ? (P1[0] - c[0]) ** 2 + (P1[1] - c[1]) ** 2 : 0 };
    };
    const p = new Plot($('c-c3'), {
      range: 9,
      draw(P) {
        const { P1, Q1, R1, m1, m2, c, r2 } = data(), i = st.i;
        if (i === 3 && c) P.circle(c[0], c[1], Math.sqrt(r2), C.blue, 3, 'rgba(42,93,159,.06)');
        [[P1, Q1, m1, C.gold], [Q1, R1, m2, C.teal]].forEach(([U, V, m, col]) => {
          P.segment(...U, ...V, col, 2.5);
          const M = [(U[0] + V[0]) / 2, (U[1] + V[1]) / 2], L = Math.hypot(V[0] - U[0], V[1] - U[1]);
          if (i >= 1 && L > 0) {
            P.lineABC(...m, col, 2, [8, 5]);
            const u = [(V[0] - U[0]) / L, (V[1] - U[1]) / L]; P.rightAngle(M, u, [-u[1], u[0]], C.ink);
          }
          P.point(...M, col, i === 0 ? 'M' + (m === m1 ? '₁' : '₂') : '');
        });
        if (i >= 2 && c) {
          [P1, Q1, R1].forEach(X => P.segment(...c, ...X, C.red, 2, i === 3 ? [5, 5] : null));
          P.point(...c, C.blue, 'C', true);
        }
      },
      onChange: () => out()
    });
    A = p.addPoint('P', 5, 7, C.ink); B = p.addPoint('Q', -2, 6, C.ink); D = p.addPoint('R', 2, -2, C.ink);
    const st = pasos($('p-c3'), ['Cuerdas', 'Mediatrices', 'Centro', 'Circunferencia'], () => { out(); p.render(); });
    function out() {
      const { P1, Q1, R1, m1, m2, c, r2 } = data(), o = $('o-c3'), pt = (X) => `(${num(X[0])},\\,${num(X[1])})`;
      if (!c) { o.innerHTML = '<b>Los tres puntos están alineados</b>: ninguna circunferencia pasa por ellos.'; return; }
      const pend = (U, V) => U[0] === V[0] ? '\\text{vertical}' : `m=${num((V[1] - U[1]) / (V[0] - U[0]), 400)}`;
      const medio = (U, V) => pt([(U[0] + V[0]) / 2, (U[1] + V[1]) / 2]);
      const html = [
        () => '<div>Une P con Q y Q con R. De cada cuerda saca el punto medio y la pendiente:</div>' + rows([['Cuerda PQ', `\\oro{M_1${medio(P1, Q1)},\\ ${pend(P1, Q1)}}`], ['Cuerda QR', `\\turq{M_2${medio(Q1, R1)},\\ ${pend(Q1, R1)}}`]]),
        () => '<div>La <b>mediatriz</b> pasa por el punto medio y es perpendicular a la cuerda:</div>' + rows([['Mediatriz de PQ', `\\oro{${general(m1)}}`], ['Mediatriz de QR', `\\turq{${general(m2)}}`]]),
        () => '<div>El centro equidista de P, Q y R, así que está en las <b>dos</b> mediatrices. Resuelve el sistema:</div>' + rows([['Centro', `\\azul{C${pt(c)}}`], ['Radio', `\\rojo{r}=d(C,P)=\\rojo{${raiz(r2)}}`]]),
        () => rows([[forma(...c), `${shift('x', c[0])}^2+${shift('y', c[1])}^2=${num(r2, 400)}`], ['General', general([1, 1, -2 * c[0], -2 * c[1], c[0] ** 2 + c[1] ** 2 - r2], CON)]]) + '<div class="hint">Arrastra P, Q o R: siempre hay una sola circunferencia que pasa por tres puntos no alineados.</div>',
      ];
      o.innerHTML = html[st.i]();
    }
    LABS.c3 = {
      el: labOf('c-c3'),
      load(d) {
        [[A, d.P], [B, d.Q], [D, d.R]].forEach(([q, v]) => { [q.x, q.y] = v; });
        const { c, r2 } = data(), r = Math.sqrt(r2);
        p.focus([d.P, d.Q, d.R, ...(c ? [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]] : [])], 5, 1.2);
        st.go(3);
      }
    };
    st.go(1);
  }

  /* ---------- Tangentes paralelas a una recta dada ---------- */
  function labTan() {
    const h = slider('s-tan-h'), k = slider('s-tan-k'), r = slider('s-tan-r'), a = slider('s-tan-a'), b = slider('s-tan-b');
    let ex = null;
    const cur = () => ex || { h: h.v, k: k.v, r2: r.v * r.v, A: a.v, B: b.v };
    const p = new Plot($('c-tan'), {
      range: 10,
      draw(P) {
        const { h: H, k: K, r2, A, B } = cur(), R = Math.sqrt(r2), n = Math.hypot(A, B);
        P.circle(H, K, R, C.blue, 2.8, 'rgba(42,93,159,.06)');
        if (!n) { P.point(H, K, C.blue, 'C'); return; }
        const u = [A / n, B / n], s0 = A * H + B * K;
        P.lineABC(A, B, -s0, C.grey, 1.5, [4, 5]);
        P.segment(H - R * u[0], K - R * u[1], H + R * u[0], K + R * u[1], C.gold, 2.5);
        [1, -1].forEach((g, i) => {
          const T = [H + g * R * u[0], K + g * R * u[1]];
          P.lineABC(A, B, -(A * T[0] + B * T[1]), C.red, 2.8);
          P.lineLabel('t' + '₁₂'[i], T[0], T[1], B, -A, C.red);
          P.rightAngle(T, [-g * u[0], -g * u[1]], [-u[1], u[0]], C.ink);
          P.point(T[0], T[1], C.red, 'T' + '₁₂'[i]);
        });
        P.text('r', H + R * u[0] / 2, K + R * u[1] / 2, C.gold, 8, -4, '700 14px Inter, sans-serif');
        P.point(H, K, C.blue, 'C');
      }
    });
    function out() {
      const { h: H, k: K, r2, A, B } = cur(), o = $('o-tan');
      if (!A && !B) { o.textContent = 'A y B no pueden ser ambos 0.'; return; }
      const n2 = A * A + B * B, s0 = A * H + B * K, q2 = r2 * n2, q = Math.sqrt(q2), li = poly([[A, 'x'], [B, 'y']]);
      const cc = [1, -1].map(g => -s0 + g * q), ok = raizTex(q2), fin = (v) => ok && !ok.includes('sqrt') ? general([A, B, v]) : `${li}${v < 0 ? '-' : '+'}${fmt(Math.abs(v))}=0`;
      o.innerHTML = rows([
        ['Centro y radio', `\\azul{C(${num(H)},\\,${num(K)})},\\quad \\oro{r=${raiz(r2)}}`],
        ['1. Rectas buscadas', `${li}+\\rojo{c}=0`],
        ['2. Distancia de C a la recta = r', `\\frac{|${s0 ? num(s0) : ''}${s0 ? '+' : ''}\\rojo{c}|}{${raizTex(n2)}}=\\oro{${raizTex(r2) || fmt(Math.sqrt(r2))}}`],
        ['3. Despeja', `${s0 ? num(s0) + '+' : ''}\\rojo{c}=\\pm ${raiz(q2)}\\ \\Rightarrow\\ \\rojo{c}=${num(cc[0])},\\ \\rojo{c}=${num(cc[1])}`],
        ['4. Tangentes', `\\rojo{${fin(cc[0])}}`], ['', `\\rojo{${fin(cc[1])}}`],
      ]) + '<div class="hint">Toda tangente es perpendicular al radio en el punto de contacto: por eso el centro queda justo a la distancia r.</div>';
    }
    const upd = () => { out(); p.render(); };
    const caja = () => [[h.v - r.v, k.v - r.v], [h.v + r.v, k.v + r.v]];
    [h, k, r, a, b].forEach(s => s.on(() => { ex = null; p.follow(caja()); upd(); }));
    LABS.tan = {
      el: labOf('c-tan'),
      load(d) {
        ex = { ...d }; put(h, d.h); put(k, d.k); put(r, Math.sqrt(d.r2)); put(a, d.A); put(b, d.B);
        const q = Math.sqrt(d.r2); p.focus([[d.h - q, d.k - q], [d.h + q, d.k + q]]); upd();
      }
    };
    upd();
  }

  /* ---------- Elipse ---------- */
  function labElip() {
    const o = $('s-elip-o'), h = slider('s-elip-h'), k = slider('s-elip-k'), a = slider('s-elip-a'), b = slider('s-elip-b'), t = slider('s-elip-t', v => v.toFixed(2));
    const kabc = $('k-elip-abc'), klr = $('k-elip-lr'), kd = $('k-elip-d');
    const play = playButton($('b-elip-jard'), ['▶ Método del jardinero', '⏹ Detener']);
    let trace = null, R = null, ex = null; // trace: ángulo trazado en la animación; ex: valores exactos de un ejercicio
    function params() {
      let a2 = ex ? ex.a2 : a.v * a.v, b2 = ex ? ex.b2 : b.v * b.v;
      if (b2 > a2) [a2, b2] = [b2, a2];
      const horiz = o.value === 'h', c2 = a2 - b2, H = ex ? ex.h : h.v, K = ex ? ex.k : k.v;
      const A = Math.sqrt(a2), B = Math.sqrt(b2);
      return { H, K, a2, b2, c2, A, B, c: Math.sqrt(c2), horiz, rx: horiz ? A : B, ry: horiz ? B : A, rx2: horiz ? a2 : b2, ry2: horiz ? b2 : a2 };
    }
    const eje = (q, d) => q.horiz ? [q.H + d, q.K] : [q.H, q.K + d]; // punto sobre el eje focal, a distancia d del centro
    const p = new Plot($('c-elip'), {
      range: 10,
      draw(P) {
        if (R && R.active && R.ghost) { const g = R.target; P.ellipse(g.h, g.k, g.rx, g.ry, GHOST, 2.5, [8, 6]); }
        const q = params(), { H, K, A, B, c, horiz, rx, ry } = q;
        if (trace === null) P.ellipse(H, K, rx, ry, C.blue, 3);
        else P.param(s => H + rx * Math.cos(s), s => K + ry * Math.sin(s), 0, trace, C.blue, 3.5, Math.max(2, Math.round(trace * 70)));
        P.segment(H - rx, K, H + rx, K, '#999', 1, [3, 3]); P.segment(H, K - ry, H, K + ry, '#999', 1, [3, 3]);
        const F1 = eje(q, -c), F2 = eje(q, c);
        if (kd.checked && c > 1e-9) [1, -1].forEach(g => { // directrices a distancia a/e del centro
          const d = g * A * A / c;
          if (horiz) P.lineABC(1, 0, -(H + d), C.grey, 1.5, [6, 4]); else P.lineABC(0, 1, -(K + d), C.grey, 1.5, [6, 4]);
        });
        if (klr.checked) [F1, F2].forEach(F => {
          const l = B * B / A;
          if (horiz) P.segment(F[0], F[1] - l, F[0], F[1] + l, C.gold, 3); else P.segment(F[0] - l, F[1], F[0] + l, F[1], C.gold, 3);
        });
        const ang = trace === null ? t.v : trace, X = H + rx * Math.cos(ang), Y = K + ry * Math.sin(ang);
        if (trace !== null) {
          P.path([F1, [X, Y], F2], '#8b5a2b', 2.5);
          [F1, F2].forEach(f => P.circle(f[0], f[1], 0.22, '#3b2a1a', 2, '#fff'));
          P.text('hilo de largo 2a = ' + fmt(2 * A, 2), H, K - ry, '#8b5a2b', 0, 22, '700 12.5px Inter, sans-serif', 'center');
        } else {
          P.segment(X, Y, F1[0], F1[1], C.green, 2); P.segment(X, Y, F2[0], F2[1], C.purple, 2);
        }
        if (kabc.checked && trace === null) {
          const V = horiz ? [H, K + B] : [H + B, K];
          P.segment(H, K, V[0], V[1], C.green, 3); P.segment(H, K, F2[0], F2[1], C.purple, 3); P.segment(V[0], V[1], F2[0], F2[1], C.red, 3);
          P.text('b', (H + V[0]) / 2, (K + V[1]) / 2, C.green, horiz ? -14 : 0, horiz ? 4 : -8, '700 14px Inter, sans-serif');
          P.text('c', (H + F2[0]) / 2, (K + F2[1]) / 2, C.purple, horiz ? 0 : 8, horiz ? 18 : 4, '700 14px Inter, sans-serif');
          P.text('a', (V[0] + F2[0]) / 2, (V[1] + F2[1]) / 2, C.red, 8, -6, '700 14px Inter, sans-serif');
          const m = (s, X0, dx, dy) => { P.point(X0[0], X0[1], C.ink, ''); P.text(s, X0[0], X0[1], C.ink, dx, dy, '600 13px Inter, sans-serif', 'center'); };
          const side = horiz ? [[-14, 5], [13, 5], [0, 19], [0, -11]] : [[0, 19], [0, -11], [-15, 5], [14, 5]];
          m("V'", eje(q, -A), ...side[0]); m('V', eje(q, A), ...side[1]);
          m("B'", horiz ? [H, K - B] : [H - B, K], ...side[2]); m('B', horiz ? [H, K + B] : [H + B, K], ...side[3]);
        }
        P.point(F1[0], F1[1], C.red, "F'"); P.point(F2[0], F2[1], C.red, 'F'); P.point(H, K, C.ink, 'C');
        P.point(X, Y, C.gold, trace !== null ? '✎' : 'P');
      }
    });
    function out() {
      const q = params(), { H, K, a2, b2, c2, A, c, horiz, rx, ry, rx2, ry2 } = q;
      const ang = trace === null ? t.v : trace, X = H + rx * Math.cos(ang), Y = K + ry * Math.sin(ang);
      const F1 = eje(q, -c), F2 = eje(q, c), d1 = Math.hypot(X - F1[0], Y - F1[1]), d2 = Math.hypot(X - F2[0], Y - F2[1]);
      const pt = (s, v2) => horiz ? `(${mas(H, s, v2)},\\,${num(K)})` : `(${num(H)},\\,${mas(K, s, v2)})`; // sobre el eje focal
      const pn = (s, v2) => horiz ? `(${num(H)},\\,${mas(K, s, v2)})` : `(${mas(H, s, v2)},\\,${num(K)})`; // sobre el eje normal
      const circ = c2 < 1e-9;
      $('o-elip').innerHTML = rows([
        [forma(H, K), `\\frac{${shift('x', H)}^2}{${den(rx2)}}+\\frac{${shift('y', K)}^2}{${den(ry2)}}=1`],
        ['General', general([ry2, rx2, -2 * ry2 * H, -2 * rx2 * K, ry2 * H * H + rx2 * K * K - rx2 * ry2], CON)],
        ['Semiejes', `\\rojo{a=${raiz(a2)}},\\quad \\verde{b=${raiz(b2)}}`],
        ['Relación', `\\morado{c}^2=\\rojo{a}^2-\\verde{b}^2=${num(a2)}-${num(b2)}=${num(c2)}\\ \\Rightarrow\\ \\morado{c=${raiz(c2)}}`],
        ['Centro', `C(${num(H)},\\,${num(K)})`],
        ['Vértices', `V'${pt(-1, a2)},\\quad V${pt(1, a2)}`],
        ['Focos', `\\rojo{F'${pt(-1, c2)},\\quad F${pt(1, c2)}}`],
        ['Extremos del eje menor', `B'${pn(-1, b2)},\\quad B${pn(1, b2)}`],
        ['Excentricidad', `e=\\frac ca=${raiz(c2 / a2)}`],
        ['Lado recto', `\\oro{LR=\\frac{2b^2}{a}=${raiz(4 * b2 * b2 / a2)}}`],
        ['Radios vectores', `\\verde{F'P}+\\morado{FP}=${fmt(d1, 2)}+${fmt(d2, 2)}=${fmt(d1 + d2, 2)}=2a`],
      ]) + (!ex && b.v > a.v ? '<div class="hint">Como b &gt; a, se intercambiaron para que a sea el semieje mayor.</div>' : '') + (circ ? '<div><b>a = b: ¡es una circunferencia!</b></div>' : '');
      if (R) R.update();
    }
    const upd = () => { out(); p.render(); };
    const caja = () => { const q = params(); return [[q.H - q.rx, q.K - q.ry], [q.H + q.rx, q.K + q.ry]]; };
    [h, k, a, b].forEach(s => s.on(() => { ex = null; p.follow(caja()); upd(); })); t.on(upd); o.addEventListener('change', upd);
    [kabc, klr, kd].forEach(q => q.addEventListener('change', upd));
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
    LABS.elip = {
      el: labOf('c-elip'),
      load(d) { // {o, h, k, a, b} o bien {…, a2, b2} cuando a o b son raíces
        const a2 = d.a2 ?? d.a * d.a, b2 = d.b2 ?? d.b * d.b;
        o.value = d.o; put(h, d.h); put(k, d.k); put(a, Math.sqrt(a2)); put(b, Math.sqrt(b2));
        ex = { h: d.h, k: d.k, a2, b2 };
        p.focus(caja()); upd();
      }
    };
    upd();
  }

  /* ---------- Parábola ---------- */
  function labPar() {
    const o = $('s-par-o'), h = slider('s-par-h'), k = slider('s-par-k'), pp = slider('s-par-p'), kd = $('k-par-d'), kr = $('k-par-r');
    let Q, R = null, ex = null;
    const cur = () => ex || { h: h.v, k: k.v, p: pp.v };
    const p = new Plot($('c-par'), {
      range: 10, snap: 0,
      draw(P) {
        if (R && R.active && R.ghost) { const t = R.target; P.parabola(t.o === 'v', t.h, t.k, t.p, GHOST, 2.5, [8, 6]); }
        const { h: H, k: K, p: p4 } = cur(), vert = o.value === 'v';
        if (p4 === 0) { P.text('p = 0: la parábola degenera', -8, 8, C.red, 0, 0); return; }
        const F = vert ? [H, K + p4] : [H + p4, K];
        if (kr.checked) rays(P, vert, H, K, p4, F);
        P.parabola(vert, H, K, p4, C.blue, 3);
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
          P.text('d = ' + fmt(d, 2), (Q.x + Dp[0]) / 2, (Q.y + Dp[1]) / 2, C.green, vert ? 6 : 0, vert ? -4 : 17, '700 12.5px Inter, sans-serif', vert ? 'left' : 'center');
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
      const { h: H, k: K, p: p4 } = cur(), vert = o.value === 'v';
      if (p4 === 0) { $('o-par').innerHTML = 'Elige p ≠ 0.'; return; }
      const cuatro = (v) => `${Math.abs(4 * p4) === 1 ? (p4 < 0 ? '-' : '') : num(4 * p4)}${v}`;
      const gen = vert ? general([1, -2 * H, -4 * p4, H * H + 4 * p4 * K], ['x^2', 'x', 'y', '']) : general([1, -4 * p4, -2 * K, K * K + 4 * p4 * H], ['y^2', 'x', 'y', '']);
      const l = 2 * Math.abs(p4), F = vert ? [H, K + p4] : [H + p4, K], pt = (x, y) => `(${num(x)},\\,${num(y)})`;
      $('o-par').innerHTML = rows([
        [forma(H, K), vert ? `${shift('x', H)}^2=${cuatro(shift('y', K))}` : `${shift('y', K)}^2=${cuatro(shift('x', H))}`],
        ['General', gen],
        ['Distancia focal', `4p=${num(4 * p4)}\\ \\Rightarrow\\ p=${num(p4)}`],
        ['Vértice', `V${pt(H, K)}`],
        ['Foco', `\\rojo{F${pt(...F)}}`],
        ['Directriz', `\\rojo{${vert ? `y=${num(K - p4)}` : `x=${num(H - p4)}`}}`],
        ['Eje focal', vert ? `x=${num(H)}` : `y=${num(K)}`],
        ['Lado recto', `\\oro{LR=|4p|=${num(Math.abs(4 * p4))}}`],
        ['Extremos del lado recto', `L'${vert ? pt(H - l, F[1]) : pt(F[0], K - l)},\\ L${vert ? pt(H + l, F[1]) : pt(F[0], K + l)}`],
      ]) + `<div><b>${vert ? 'Vertical' : 'Horizontal'}: abre hacia ${vert ? (p4 > 0 ? 'arriba' : 'abajo') : (p4 > 0 ? 'la derecha' : 'la izquierda')}</b>${kd.checked ? '. Cada punto está a la <b style="color:#2f7d4f">misma distancia</b> del foco y de la directriz.' : '.'}</div>` +
        (kr.checked ? '<div class="hint">Los rayos que llegan paralelos al eje rebotan y pasan todos por el foco: así funcionan las antenas parabólicas.</div>' : '');
      if (R) R.update();
    }
    const upd = () => { out(); p.render(); };
    const caja = () => { const c = cur(), l = 2 * Math.abs(c.p); return o.value === 'v' ? [[c.h - l, c.k], [c.h + l, c.k + c.p]] : [[c.h, c.k - l], [c.h + c.p, c.k + l]]; };
    [h, k, pp].forEach(s => s.on(() => { ex = null; p.follow(caja()); upd(); })); o.addEventListener('change', upd);
    kd.addEventListener('change', () => { p.points = kd.checked ? [Q] : []; upd(); });
    kr.addEventListener('change', () => { loop.on = kr.checked && !reduceMotion(); p.dashOffset = 0; upd(); });
    R = reto($('r-par'), {
      make() { return { o: pick(['v', 'h']), h: rnd(-5, 5), k: rnd(-5, 5), p: pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]) }; },
      tex(t) { return t.o === 'v' ? `${shift('x', t.h)}^2=${fmt(4 * t.p)}${shift('y', t.k)}` : `${shift('y', t.k)}^2=${fmt(4 * t.p)}${shift('x', t.h)}`; },
      check(t) { const q = cur(); return o.value === t.o && q.h === t.h && q.k === t.k && q.p === t.p; },
      redraw() { p.render(); },
    });
    LABS.par = {
      el: labOf('c-par'),
      load(d) { // {o, h, k, p}; opcionales: P (punto de la curva donde colocar P) y rayos
        o.value = d.o; put(h, d.h); put(k, d.k); put(pp, d.p); ex = { h: d.h, k: d.k, p: d.p };
        kr.checked = !!d.rayos; loop.on = kr.checked && !reduceMotion();
        const l = 2 * Math.abs(d.p), vert = d.o === 'v', F = vert ? [d.h, d.k + d.p] : [d.h + d.p, d.k];
        const L = vert ? [[F[0] - l, F[1]], [F[0] + l, F[1]]] : [[F[0], F[1] - l], [F[0], F[1] + l]];
        [Q.x, Q.y] = d.P || L[1];
        p.focus([...caja(), [Q.x, Q.y]], 3); upd();
      }
    };
    upd();
  }

  /* ---------- Hipérbola ---------- */
  function labHip() {
    const o = $('s-hip-o'), h = slider('s-hip-h'), k = slider('s-hip-k'), a = slider('s-hip-a'), b = slider('s-hip-b'), t = slider('s-hip-t', v => v.toFixed(2));
    const kc = $('k-hip-c'), kj = $('k-hip-conj'), klr = $('k-hip-lr');
    const play = playButton($('b-hip-trazar'), ['▶ Trazar punto a punto', '⏹ Detener']);
    let trace = null, R = null, ex = null; // trace ∈ [0,1]: primera mitad rama derecha/superior, segunda mitad la otra
    const S = 2.3;
    const params = () => {
      const a2 = ex ? ex.a2 : a.v * a.v, b2 = ex ? ex.b2 : b.v * b.v;
      return { H: ex ? ex.h : h.v, K: ex ? ex.k : k.v, a2, b2, c2: a2 + b2, A: Math.sqrt(a2), B: Math.sqrt(b2), c: Math.sqrt(a2 + b2), horiz: o.value === 'h' };
    };
    const eje = (q, d) => q.horiz ? [q.H + d, q.K] : [q.H, q.K + d];
    const pt = (H, K, A, B, horiz, s, sign = 1) => horiz ? [H + sign * A * Math.cosh(s), K + B * Math.sinh(s)] : [H + B * Math.sinh(s), K + sign * A * Math.cosh(s)];
    const p = new Plot($('c-hip'), {
      range: 10,
      draw(P) {
        if (R && R.active && R.ghost) { const g = R.target; P.hyperbola(g.h, g.k, g.a, g.b, g.o === 'h', GHOST, 2.5, [8, 6]); }
        const q = params(), { H, K, A, B, c, horiz } = q;
        const rx = horiz ? A : B, ry = horiz ? B : A;
        P.polygon([[H - rx, K - ry], [H + rx, K - ry], [H + rx, K + ry], [H - rx, K + ry]], '#c9c2b0', null, 1.3);
        P.lineThrough(H, K, H + rx, K + ry, C.grey, 1.3, [6, 4]);
        P.lineThrough(H, K, H + rx, K - ry, C.grey, 1.3, [6, 4]);
        if (kj.checked) P.hyperbola(H, K, B, A, !horiz, C.teal, 2.2, [9, 5]);
        if (trace === null) P.hyperbola(H, K, A, B, horiz, C.blue, 3);
        else {
          const q1 = Math.min(1, trace * 2), q2 = Math.max(0, trace * 2 - 1);
          P.param(s => pt(H, K, A, B, horiz, s)[0], s => pt(H, K, A, B, horiz, s)[1], -S, -S + 2 * S * q1, C.blue, 3.5, 300);
          if (q2 > 0) P.param(s => pt(H, K, A, B, horiz, s, -1)[0], s => pt(H, K, A, B, horiz, s, -1)[1], -S, -S + 2 * S * q2, C.blue, 3.5, 300);
        }
        const F1 = eje(q, -c), F2 = eje(q, c);
        if (klr.checked) [F1, F2].forEach(F => {
          const l = B * B / A;
          if (horiz) P.segment(F[0], F[1] - l, F[0], F[1] + l, C.gold, 3); else P.segment(F[0] - l, F[1], F[0] + l, F[1], C.gold, 3);
        });
        if (kc.checked) {
          P.circle(H, K, c, C.purple, 1.3, null, [6, 5]);
          P.segment(H, K, H + rx, K + ry, C.purple, 3);
          if (horiz) { P.segment(H, K, H + A, K, C.red, 3); P.segment(H + A, K, H + A, K + B, C.green, 3); }
          else { P.segment(H, K, H, K + A, C.red, 3); P.segment(H, K + A, H + B, K + A, C.green, 3); }
          P.text('c', H + rx / 2, K + ry / 2, C.purple, -12, -6, '700 14px Inter, sans-serif');
          P.text('a', horiz ? H + A / 2 : H, horiz ? K : K + A / 2, C.red, horiz ? 0 : -14, horiz ? 18 : 4, '700 14px Inter, sans-serif');
          P.text('b', horiz ? H + A : H + B / 2, horiz ? K + B / 2 : K + A, C.green, horiz ? 8 : 0, horiz ? 4 : -8, '700 14px Inter, sans-serif');
        }
        const [X, Y] = trace === null ? pt(H, K, A, B, horiz, t.v)
          : trace <= 0.5 ? pt(H, K, A, B, horiz, -S + 4 * S * trace) : pt(H, K, A, B, horiz, -S + 2 * S * (trace * 2 - 1), -1);
        P.segment(X, Y, F1[0], F1[1], C.green, 2); P.segment(X, Y, F2[0], F2[1], C.purple, 2);
        P.point(...eje(q, -A), C.ink, "V'"); P.point(...eje(q, A), C.ink, 'V');
        const ld = horiz ? 'abajo' : 'izq'; P.point(F1[0], F1[1], C.red, "F'", false, ld); P.point(F2[0], F2[1], C.red, 'F', false, ld); P.point(H, K, C.ink, 'C');
        P.point(X, Y, C.gold, 'P');
        if (trace !== null) {
          const d1 = Math.hypot(X - F1[0], Y - F1[1]), d2 = Math.hypot(X - F2[0], Y - F2[1]);
          P.text(`|F'P − FP| = ${fmt(Math.abs(d1 - d2), 2)} = 2a`, H, K + (horiz ? -ry : -A), C.ink, 0, 24, '700 13px Inter, sans-serif', 'center');
        }
      }
    });
    const ecu = (H, K, a2, b2, horiz) => {
      const X = `\\frac{${shift('x', H)}^2}{${den(horiz ? a2 : b2)}}`, Y = `\\frac{${shift('y', K)}^2}{${den(horiz ? b2 : a2)}}`;
      return horiz ? `${X}-${Y}=1` : `${Y}-${X}=1`;
    };
    // Forma general con el término positivo primero, como se acostumbra.
    const gene = (H, K, a2, b2, horiz) => horiz
      ? general([b2, -a2, -2 * b2 * H, 2 * a2 * K, b2 * H * H - a2 * K * K - a2 * b2], CON)
      : general([b2, -a2, 2 * a2 * H, -2 * b2 * K, b2 * K * K - a2 * H * H - a2 * b2], ['y^2', 'x^2', 'x', 'y', '']);
    function out() {
      const q = params(), { H, K, a2, b2, c2, A, B, c, horiz } = q;
      const F1 = eje(q, -c), F2 = eje(q, c), [X, Y] = pt(H, K, A, B, horiz, t.v);
      const d1 = Math.hypot(X - F1[0], Y - F1[1]), d2 = Math.hypot(X - F2[0], Y - F2[1]);
      const pe = (s, v2) => horiz ? `(${mas(H, s, v2)},\\,${num(K)})` : `(${num(H)},\\,${mas(K, s, v2)})`;
      const pn = (s, v2) => horiz ? `(${num(H)},\\,${mas(K, s, v2)})` : `(${mas(H, s, v2)},\\,${num(K)})`;
      // Pendiente de las asíntotas: b/a si el eje transverso es horizontal, a/b si es vertical.
      const m2 = horiz ? b2 / a2 : a2 / b2, m = raizTex(m2), sl = m === '1' ? '' : m || fmt(Math.sqrt(m2));
      $('o-hip').innerHTML = rows([
        [forma(H, K), ecu(H, K, a2, b2, horiz)],
        ['General', gene(H, K, a2, b2, horiz)],
        ['Semiejes', `\\rojo{a=${raiz(a2)}},\\quad \\verde{b=${raiz(b2)}}`],
        ['Relación', `\\morado{c}^2=\\rojo{a}^2+\\verde{b}^2=${num(a2)}+${num(b2)}=${num(c2)}\\ \\Rightarrow\\ \\morado{c=${raiz(c2)}}`],
        ['Centro', `C(${num(H)},\\,${num(K)})`],
        ['Vértices', `V'${pe(-1, a2)},\\quad V${pe(1, a2)}`],
        ['Focos', `\\rojo{F'${pe(-1, c2)},\\quad F${pe(1, c2)}}`],
        ['Extremos del eje conjugado', `B'${pn(-1, b2)},\\quad B${pn(1, b2)}`],
        ['Asíntotas', `${shift('y', K)}=\\pm ${sl}${shift('x', H)}`],
        ['Excentricidad', `e=\\frac ca=${raiz(c2 / a2)}`],
        ['Lado recto', `\\oro{LR=\\frac{2b^2}{a}=${raiz(4 * b2 * b2 / a2)}}`],
        ['Radios vectores', `|\\verde{F'P}-\\morado{FP}|=|${fmt(d1, 2)}-${fmt(d2, 2)}|=${fmt(Math.abs(d1 - d2), 2)}=2a`],
        ...(kj.checked ? [['Conjugada', `\\turq{${ecu(H, K, b2, a2, !horiz)}}`]] : []),
      ]) + (Math.abs(a2 - b2) < 1e-9 ? '<div><b>a = b: hipérbola equilátera (rectangular).</b> Sus asíntotas son perpendiculares y e = √2.</div>' : '') +
        (kj.checked ? '<div class="hint">La conjugada (línea verde azulada) comparte el centro, el rectángulo y las asíntotas; solo se intercambian el eje transverso y el conjugado.</div>' : '') +
        (kc.checked ? '<div class="hint">La diagonal del rectángulo mide c: por eso el círculo morado pasa por los focos.</div>' : '');
      if (R) R.update();
    }
    const upd = () => { out(); p.render(); };
    const caja = () => { const q = params(); return [[q.H - q.c, q.K - q.c], [q.H + q.c, q.K + q.c]]; };
    [h, k, a, b].forEach(s => s.on(() => { ex = null; p.follow(caja()); upd(); })); t.on(upd); o.addEventListener('change', upd);
    [kc, kj, klr].forEach(q => q.addEventListener('change', upd));
    $('b-hip-equi').onclick = () => { ex = null; b.v = a.v; p.follow(caja()); upd(); };
    $('b-hip-trazar').onclick = () => {
      if (play.playing) { play.stop(); trace = null; upd(); return; }
      play.start(7000, (q) => { trace = q; p.render(); }, () => { trace = null; upd(); });
    };
    R = reto($('r-hip'), {
      make() { return { o: pick(['h', 'v']), h: rnd(-3, 3), k: rnd(-3, 3), a: rnd(1, 5), b: rnd(1, 5) }; },
      tex(g) { return g.o === 'h' ? `\\frac{${shift('x', g.h)}^2}{${g.a * g.a}}-\\frac{${shift('y', g.k)}^2}{${g.b * g.b}}=1` : `\\frac{${shift('y', g.k)}^2}{${g.a * g.a}}-\\frac{${shift('x', g.h)}^2}{${g.b * g.b}}=1`; },
      check(g) { const q = params(); return o.value === g.o && q.H === g.h && q.K === g.k && q.A === g.a && q.B === g.b; },
      redraw() { p.render(); },
    });
    LABS.hip = {
      el: labOf('c-hip'),
      load(d) { // {o, h, k, a, b} o {…, a2, b2}; conj: mostrar también la conjugada
        const a2 = d.a2 ?? d.a * d.a, b2 = d.b2 ?? d.b * d.b, c = Math.sqrt(a2 + b2);
        o.value = d.o; put(h, d.h); put(k, d.k); put(a, Math.sqrt(a2)); put(b, Math.sqrt(b2));
        ex = { h: d.h, k: d.k, a2, b2 }; kj.checked = !!d.conj;
        p.focus(caja(), 4, 1.6); upd();
      }
    };
    upd();
  }

  /* ---------- Ecuación general de segundo grado ---------- */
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
    LABS.gen = {
      el: labOf('c-gen'),
      load(d) { // {c: [A, B, C, D, E, F], r: alcance de la vista}
        ids.forEach((q, i) => { $('i-gen-' + q).value = d.c[i]; });
        p.range = d.r || p.range0; p._resize(); run();
      }
    };
    $('b-gen').onclick = run;
    ids.forEach(k => $('i-gen-' + k).addEventListener('change', run));
    $('s-gen-ej').addEventListener('change', (e) => {
      if (!e.target.value) return;
      e.target.value.split(',').forEach((v, i) => { $('i-gen-' + ids[i]).value = v; });
      run();
    });
    run();
  }

  /* ---------- Traslación y rotación ---------- */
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

  Object.assign(GA, { mediatriz, cruce });
  boot.push(labCirc, labC3, labTan, labElip, labPar, labHip, labGen, labTrans);
})();
