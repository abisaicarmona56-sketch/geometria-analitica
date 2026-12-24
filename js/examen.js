/* Ejercicios tipo examen: cada generador inventa números nuevos, revisa la respuesta y explica la solución paso a paso. */
(function () {
  'use strict';
  const { $, fmt, num, raiz, raizTex, toFr, enteros, general, shift, renderMath, rnd, pick, shuffle, gcd, deg, boot,
    mediatriz, cruce, bisectrices, signoNormal } = GA;
  const C = window.PC;

  /* ---------- Ayudas para escribir ---------- */
  const T = (s) => `$${s}$`;
  const pt = (X) => `(${num(X[0])},\\,${num(X[1])})`;
  const neg = (v) => v < 0 ? `(${num(v)})` : num(v);              // -3 → (-3)
  const mas = (v, w = '') => `${v < 0 ? '-' : '+'}${Math.abs(v) === 1 && w ? '' : num(Math.abs(v))}${w}`; // +3x, -x
  const rndNZ = (a, b) => { let v; do v = rnd(a, b); while (v === 0); return v; };
  const CON = ['x^2', 'y^2', 'x', 'y', ''];
  function pol(terms) { // como GA.poly, pero con fracciones exactas
    let s = '';
    terms.forEach(([c, v]) => { if (Math.abs(c) > 1e-10) s += s ? mas(c, v) : (c < 0 ? '-' : '') + mas(Math.abs(c), v).slice(1); });
    return s || '0';
  }
  const li = (l) => pol([[l[0], 'x'], [l[1], 'y'], [l[2] || 0, '']]);
  const lineOf = (A, B) => enteros([B[1] - A[1], A[0] - B[0], A[1] * (B[0] - A[0]) - A[0] * (B[1] - A[1])]);
  const den = (v) => num(v, 400).replace(/\\tfrac\{(\d+)\}\{(\d+)\}/, '$1/$2');
  const eqE = (h, k, rx2, ry2) => `\\frac{${shift('x', h)}^2}{${den(rx2)}}+\\frac{${shift('y', k)}^2}{${den(ry2)}}=1`;
  const eqH = (h, k, a2, b2, hz) => {
    const X = `\\frac{${shift('x', h)}^2}{${den(hz ? a2 : b2)}}`, Y = `\\frac{${shift('y', k)}^2}{${den(hz ? b2 : a2)}}`;
    return hz ? `${X}-${Y}=1` : `${Y}-${X}=1`;
  };
  const eqP = (vert, h, k, p4) => { const c = Math.abs(p4) === 1 ? (p4 < 0 ? '-' : '') : num(p4); return vert ? `${shift('x', h)}^2=${c}${shift('y', k)}` : `${shift('y', k)}^2=${c}${shift('x', h)}`; };
  const suma = (h, s, v2) => { // h ± √v2
    const t = raizTex(v2); if (!t.includes('sqrt')) return num(h + s * Math.sqrt(v2));
    return `${h ? num(h) : ''}${s < 0 ? '-' : h ? '+' : ''}${t}`;
  };
  const enEje = (hz, h, k, s, v2) => hz ? `(${suma(h, s, v2)},\\,${num(k)})` : `(${num(h)},\\,${suma(k, s, v2)})`;

  /* ---------- Dibujos ---------- */
  const recta = (P, l, col, name, w = 2.6) => { P.lineABC(l[0], l[1], l[2], col, w); if (name) { const n = l[0] ** 2 + l[1] ** 2; P.lineLabel(name, -l[0] * l[2] / n, -l[1] * l[2] / n, l[1], -l[0], col); } };
  const pto = (P, X, col, name, lado) => P.point(X[0], X[1], col, name, false, lado);

  /* ---------- Temas ---------- */
  const TEMAS = [
    ['ang', 'Ángulos y áreas'], ['prob', 'Dos problemas'], ['recta', 'Recta'], ['circ', 'Circunferencia'],
    ['elip', 'Elipse'], ['par', 'Parábola'], ['hip', 'Hipérbola'],
  ];

  /* ---------- Generadores ----------
     make() → { q: enunciado, r: { html con {0},{1}…, sols: respuestas válidas, prop: grupos que valen salvo un factor },
                h: pista, s: pasos, g: { pts: lo que debe verse, draw }, d: datos para verificar } */
  const GENS = [];
  const add = (tema, sec, t, make) => GENS.push({ k: tema + GENS.length, tema, sec, t, make });

  /* ===== Ángulos y áreas ===== */
  add('ang', 'relaciones', 'Ángulo entre dos rectas', () => {
    let A, B, D, E, m1, m2, I;
    const dos = () => { let p, q, X, Y; do { q = rnd(1, 4); p = rnd(-4, 4); const s = pick([1, 2]) * pick([1, -1]); X = [rnd(-6, 6), rnd(-6, 6)]; Y = [X[0] + q * s, X[1] + p * s]; } while (Math.abs(Y[0]) > 7 || Math.abs(Y[1]) > 7); return [X, Y, p / q]; };
    do { [A, B, m1] = dos(); [D, E, m2] = dos(); I = m1 === m2 ? null : cruce(lineOf(A, B), lineOf(D, E)); }
    while (!I || Math.abs(1 + m1 * m2) < 1e-9 || Math.max(Math.abs(I[0]), Math.abs(I[1])) > 9);
    const t = (m2 - m1) / (1 + m1 * m2), a = deg(Math.atan(t)), al = a < 0 ? a + 180 : a, t1 = Math.atan(m1) < 0 ? Math.atan(m1) + Math.PI : Math.atan(m1);
    return {
      q: `La recta $\\ell_1$ pasa por $A${pt(A)}$ y $B${pt(B)}$. La recta $\\ell_2$ pasa por $C${pt(D)}$ y $D${pt(E)}$. Encuentra el ángulo $\\alpha$ que va de $\\ell_1$ a $\\ell_2$ y su suplementario $\\beta$ (en grados, con dos decimales).`,
      r: { html: '$\\alpha=$ {0}° &nbsp; $\\beta=$ {1}°', sols: [[al, 180 - al]] },
      h: 'Saca primero las dos pendientes. Después usa $\\alpha=\\arctan\\frac{m_2-m_1}{1+m_2m_1}$. Si sale negativo, suma 180°.',
      s: [
        `Pendientes: $m_1=\\frac{${num(B[1])}-${neg(A[1])}}{${num(B[0])}-${neg(A[0])}}=${num(m1)}$ y $m_2=\\frac{${num(E[1])}-${neg(D[1])}}{${num(E[0])}-${neg(D[0])}}=${num(m2)}$.`,
        `Se mide de $\\ell_1$ (lado inicial) a $\\ell_2$ (lado final): $\\alpha=\\arctan\\frac{${num(m2)}-${neg(m1)}}{1+${neg(m2)}\\left(${num(m1)}\\right)}=\\arctan\\left(${num(t, 400)}\\right)$.`,
        a < 0 ? `La calculadora da $${fmt(a, 2)}^\\circ$. Como es negativo, se suma $180^\\circ$: $\\alpha=${fmt(al, 2)}^\\circ$.` : `$\\alpha=${fmt(al, 2)}^\\circ$.`,
        `Suplementario: $\\beta=180^\\circ-${fmt(al, 2)}^\\circ=${fmt(180 - al, 2)}^\\circ$.`,
      ],
      g: {
        pts: [A, B, D, E, [I[0] - 2, I[1] - 2], [I[0] + 2, I[1] + 2]], draw(P) {
          recta(P, lineOf(A, B), C.blue, 'ℓ₁'); recta(P, lineOf(D, E), C.red, 'ℓ₂');
          P.arcArrow(I[0], I[1], 40, t1, t1 + al * Math.PI / 180, C.gold, 3);
          const mid = t1 + al * Math.PI / 360; P.text('α', I[0], I[1], C.gold, 56 * Math.cos(mid), -56 * Math.sin(mid) + 4, '700 16px Inter, sans-serif', 'center');
          pto(P, A, C.blue, 'A'); pto(P, B, C.blue, 'B'); pto(P, D, C.red, 'C'); pto(P, E, C.red, 'D');
        }
      },
      d: { A, B, D, E, al },
    };
  });

  add('ang', 'relaciones', 'Pendiente que falta', () => {
    let q, p; do { q = rnd(1, 5); p = rndNZ(-5, 5); } while (gcd(p, q) !== 1 || Math.abs(p) === q);
    const m1 = p / q, t = pick([1, -1]), al = t === 1 ? 45 : 135, m2 = (t + m1) / (1 - t * m1);
    const t1 = Math.atan(m1) < 0 ? Math.atan(m1) + Math.PI : Math.atan(m1);
    return {
      q: `La recta $\\ell_1$ tiene pendiente $m_1=${num(m1)}$. El ángulo que va de $\\ell_1$ a $\\ell_2$ mide $${al}^\\circ$. Encuentra la pendiente de $\\ell_2$.`,
      r: { html: '$m_2=$ {0}', sols: [[m2]] },
      h: `Sustituye en $\\tan\\alpha=\\frac{m_2-m_1}{1+m_2m_1}$ (recuerda que $\\tan ${al}^\\circ=${t}$) y despeja $m_2$.`,
      s: [
        `$\\tan ${al}^\\circ=${t}$, así que $${t}=\\frac{m_2${mas(-m1)}}{1${mas(m1, 'm_2')}}$.`,
        `Multiplica por el denominador: $${pol([[t, ''], [t * m1, 'm_2']])}=m_2${mas(-m1)}$.`,
        `Junta los términos con $m_2$: $${num(t + m1)}=${pol([[1 - t * m1, 'm_2']])}$.`,
        `Divide: $m_2=${num(m2)}$.`,
      ],
      g: {
        pts: [[-4, -4], [4, 4]], draw(P) {
          recta(P, [m1, -1, 0], C.blue, 'ℓ₁'); recta(P, [m2, -1, 0], C.red, 'ℓ₂');
          P.arcArrow(0, 0, 44, t1, t1 + al * Math.PI / 180, C.gold, 3);
          const mid = t1 + al * Math.PI / 360; P.text(al + '°', 0, 0, C.gold, 66 * Math.cos(mid), -66 * Math.sin(mid) + 4, '700 14px Inter, sans-serif', 'center');
        }
      },
      d: { m1, al, m2 },
    };
  });

  add('ang', 'poligono', 'Área de un polígono', () => {
    let V, ok;
    do {
      const n = pick([4, 5]), a0 = Math.random() * 6.28;
      V = Array.from({ length: n }, (_, i) => { const a = a0 + (i + 0.6 * Math.random()) * 2 * Math.PI / n, r = 3.5 + 3.5 * Math.random(); return [Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))]; });
      ok = V.every((_, i) => { const [a, b, c] = [V[i], V[(i + 1) % n], V[(i + 2) % n]]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0; });
    } while (!ok);
    const n = V.length, nx = (i) => V[(i + 1) % n], S = V.map((v, i) => v[0] * nx(i)[1]), U = V.map((v, i) => nx(i)[0] * v[1]);
    const tot = (l) => l.reduce((a, b) => a + b, 0), s = tot(S), u = tot(U), A = (s - u) / 2;
    return {
      q: `Calcula el área del polígono cuyos vértices, en orden, son ${V.map((v, i) => T(`P_${i + 1}${pt(v)}`)).join(', ')}.`,
      r: { html: 'Área $=$ {0} $u^2$', sols: [[A]] },
      h: 'Escribe las coordenadas en renglones y repite el primer punto al final. Suma las diagonales que bajan (↘) y resta las que suben (↗).',
      s: [
        `Determinante con el primer vértice repetido: $\\mathcal A=\\frac12\\begin{vmatrix}${[...V, V[0]].map(v => `${v[0]}&${v[1]}`).join('\\\\')}\\end{vmatrix}$.`,
        `Diagonales que bajan: $${S.map(neg).join('+')}=${s}$.`,
        `Diagonales que suben: $${U.map(neg).join('+')}=${u}$.`,
        `$\\mathcal A=\\frac12\\left[${s}-${neg(u)}\\right]=\\frac12(${s - u})=${num(A)}\\ u^2$.`,
      ],
      g: { pts: [...V, [0, 0]], draw(P) { P.polygon(V, C.blue, 'rgba(42,93,159,.12)', 3); V.forEach((v, i) => pto(P, v, C.red, 'P' + '₁₂₃₄₅'[i])); } },
      d: { V, A },
    };
  });

  /* ===== Los dos problemas fundamentales ===== */
  function analisisHom() {
    let a, b, c; do { a = rndNZ(-4, 4); b = rndNZ(-4, 4); c = Math.abs(a * b) / gcd(a, b) * pick([1, -1, 2, -2]); } while (a * b === c || Math.abs(c) > 12);
    const ix = a - c / b, iy = b - c / a, eq = pol([[1, 'xy'], [-b, 'x'], [-a, 'y'], [a * b - c, '']]) + '=0';
    const f = (x) => b + c / (x - a);
    const cor = (sx, sy) => pol([[sx * sy, 'xy'], [-b * sx, 'x'], [-a * sy, 'y'], [a * b - c, '']]) + '=0';
    return {
      q: `Analiza la ecuación $${eq}$: encuentra sus intercepciones con los ejes y sus asíntotas. (En tu cuaderno revisa también la simetría y la extensión.)`,
      r: { html: 'Eje X: $($ {0} $,\\,0)$ &nbsp; Eje Y: $(0,$ {1} $)$ &nbsp; Asíntotas: $x=$ {2} , $y=$ {3}', sols: [[ix, iy, a, b]] },
      h: 'Intercepciones: haz $y=0$ y luego $x=0$. Asíntotas: despeja $y$ e iguala su denominador a 0; después despeja $x$ y haz lo mismo.',
      s: [
        `<b>Intercepciones.</b> Con $y=0$: $${pol([[-b, 'x'], [a * b - c, '']])}=0\\Rightarrow x=${num(ix)}$, punto $${pt([ix, 0])}$. Con $x=0$: $${pol([[-a, 'y'], [a * b - c, '']])}=0\\Rightarrow y=${num(iy)}$, punto $${pt([0, iy])}$.`,
        `<b>Simetría.</b> Con $-y$: $${cor(1, -1)}$; con $-x$: $${cor(-1, 1)}$; con ambos: $${cor(-1, -1)}$. Ninguna es la original: no hay simetría.`,
        `<b>Extensión.</b> $y=\\frac{${pol([[b, 'x'], [c - a * b, '']])}}{${pol([[1, 'x'], [-a, '']])}}\\Rightarrow x\\neq${num(a)}$, y $x=\\frac{${pol([[a, 'y'], [c - a * b, '']])}}{${pol([[1, 'y'], [-b, '']])}}\\Rightarrow y\\neq${num(b)}$.`,
        `<b>Asíntotas.</b> Se igualan a 0 los denominadores: vertical $x=${num(a)}$, horizontal $y=${num(b)}$.`,
        '<b>Trazado.</b> Dibuja las asíntotas punteadas, marca las intercepciones y une unos cuantos puntos más: salen dos ramas.',
      ],
      g: {
        pts: [[a - 6, b - 6], [a + 6, b + 6], [0, 0]], draw(P) {
          P.segment(a, -99, a, 99, C.gold, 2, [8, 6]); P.segment(-99, b, 99, b, C.gold, 2, [8, 6]);
          [1, -1].forEach(g => P.param(t => a + g * Math.exp(t), t => b + g * c * Math.exp(-t), -5, 5, C.blue, 3, 800));
          pto(P, [ix, 0], C.red, pt2([ix, 0])); pto(P, [0, iy], C.red, pt2([0, iy]));
        }
      },
      d: { tipo: 'hom', F: (x, y) => x * y - b * x - a * y + a * b - c, ix, iy, a, b, f },
    };
  }
  function analisisElip() {
    let p, q; do { p = rnd(1, 6); q = rnd(1, 6); } while (p === q);
    const [A, B, R] = enteros([q * q, p * p, p * p * q * q]), eq = `${pol([[A, 'x^2'], [B, 'y^2']])}=${R}`;
    return {
      q: `Analiza la ecuación $${eq}$. Encuentra sus intercepciones y su extensión.`,
      r: { html: 'Eje X: $(\\pm$ {0} $,\\,0)$ &nbsp; Eje Y: $(0,\\pm$ {1} $)$ &nbsp; Extensión: $|x|\\le$ {2} , $|y|\\le$ {3}', sols: [[p, q, p, q]] },
      h: 'Para la extensión despeja cada variable: lo que queda dentro de la raíz no puede ser negativo.',
      s: [
        `<b>Intercepciones.</b> Con $y=0$: $${pol([[A, 'x^2']])}=${R}\\Rightarrow x=\\pm${p}$. Con $x=0$: $${pol([[B, 'y^2']])}=${R}\\Rightarrow y=\\pm${q}$.`,
        '<b>Simetría.</b> Las dos variables están al cuadrado: cambiar $x$ por $-x$ o $y$ por $-y$ no altera nada. Es simétrica respecto al eje X, al eje Y y al origen.',
        `<b>Extensión.</b> $y=\\pm${raizCoef(q, p)}\\sqrt{${p * p}-x^2}\\Rightarrow -${p}\\le x\\le ${p}$, y $x=\\pm${raizCoef(p, q)}\\sqrt{${q * q}-y^2}\\Rightarrow -${q}\\le y\\le ${q}$.`,
        '<b>Asíntotas.</b> No hay variables en ningún denominador: no tiene.',
        '<b>Trazado.</b> Es una curva cerrada que cabe exactamente en ese rectángulo: una elipse.',
      ],
      g: {
        pts: [[-p, -q], [p, q]], draw(P) {
          P.polygon([[-p, -q], [p, -q], [p, q], [-p, q]], C.gold, 'rgba(183,121,31,.08)', 1.8, [7, 5]);
          P.ellipse(0, 0, p, q, C.blue, 3);
          [[p, 0], [-p, 0], [0, q], [0, -q]].forEach(X => pto(P, X, C.red, ''));
        }
      },
      d: { tipo: 'elip', F: (x, y) => A * x * x + B * y * y - R, p, q },
    };
  }
  function analisisPar() {
    const k = rnd(1, 4), a = pick([1, -1, 2, -2].filter(v => (k * k) % v === 0)), vert = Math.random() < 0.5; // x² − a·y − k² = 0
    const v = -k * k / a, [u, w] = vert ? ['x', 'y'] : ['y', 'x'], eq = `${pol([[1, u + '^2'], [-a, w], [-k * k, '']])}=0`;
    const ex = `${w}${a > 0 ? '\\ge' : '\\le'}${num(v)}`;
    return {
      q: `Analiza la ecuación $${eq}$. Encuentra sus intercepciones con los ejes.`,
      r: vert ? { html: 'Eje X: $(\\pm$ {0} $,\\,0)$ &nbsp; Eje Y: $(0,$ {1} $)$', sols: [[k, v]] } : { html: 'Eje X: $($ {0} $,\\,0)$ &nbsp; Eje Y: $(0,\\pm$ {1} $)$', sols: [[v, k]] },
      h: 'En el eje X la $y$ vale 0; en el eje Y la $x$ vale 0.',
      s: [
        `<b>Intercepciones.</b> Con $${w}=0$: $${u}^2=${k * k}\\Rightarrow ${u}=\\pm${k}$. Con $${u}=0$: $${pol([[-a, w]])}=${k * k}\\Rightarrow ${w}=${num(v)}$.`,
        `<b>Simetría.</b> Solo $${u}$ está al cuadrado: cambiar $${u}$ por $-${u}$ no altera nada, así que es simétrica respecto al eje ${vert ? 'Y' : 'X'}. No lo es respecto al eje ${vert ? 'X' : 'Y'} ni al origen.`,
        `<b>Extensión.</b> $${w}=${a === 1 ? `${u}^2-${k * k}` : a === -1 ? `${k * k}-${u}^2` : `\\frac{${u}^2-${k * k}}{${a}}`}$: $${u}$ puede ser cualquier número. Al despejar $${u}=\\pm\\sqrt{${pol([[a, w], [k * k, '']])}}$ se ve que $${ex}$.`,
        '<b>Asíntotas.</b> No tiene.',
        `<b>Trazado.</b> Es una parábola que abre hacia ${vert ? (a > 0 ? 'arriba' : 'abajo') : (a > 0 ? 'la derecha' : 'la izquierda')}.`,
      ],
      g: {
        pts: vert ? [[-k - 2, 0], [k + 2, 0], [0, v], [0, -v / 2]] : [[0, -k - 2], [0, k + 2], [v, 0], [-v / 2, 0]], draw(P) {
          P.parabola(vert, vert ? 0 : v, vert ? v : 0, a / 4, C.blue, 3);
          (vert ? [[k, 0], [-k, 0], [0, v]] : [[0, k], [0, -k], [v, 0]]).forEach(X => pto(P, X, C.red, pt2(X)));
        }
      },
      d: { tipo: 'par', F: vert ? (x, y) => x * x - a * y - k * k : (x, y) => y * y - a * x - k * k, vert, k, v },
    };
  }
  const pt2 = (X) => `(${fmt(X[0], 2)}, ${fmt(X[1], 2)})`;
  const raizCoef = (p, q) => { const t = num(p / q); return t === '1' ? '' : t; };
  add('prob', 'analisis', 'Primer problema: analiza la ecuación', () => pick([analisisHom, analisisHom, analisisElip, analisisPar])());

  function interRectaParabola() {
    let x1, x2, c; do { x1 = rnd(-4, 4); x2 = rnd(-4, 4); c = rnd(-5, 5); } while (x1 >= x2 || x1 + x2 === 0);
    const S = x1 + x2, Q = x1 * x2, y = (x) => x * x + c, X = [x1, y(x1)], Y = [x2, y(x2)];
    return {
      e: [`y=${pol([[1, 'x^2'], [c, '']])}`, `y=${pol([[S, 'x'], [c - Q, '']])}`], sol: [X, Y],
      s: [
        `Las dos ya están despejadas para $y$, así que se igualan: $${pol([[1, 'x^2'], [c, '']])}=${pol([[S, 'x'], [c - Q, '']])}$.`,
        `Pasa todo a un lado: $${pol([[1, 'x^2'], [-S, 'x'], [Q, '']])}=0$.`,
        `Factoriza: $${shift('x', x1)}${shift('x', x2)}=0\\Rightarrow x=${x1},\\ x=${x2}$.`.replace('$xx=0', '$x\\cdot x=0'),
        `Sustituye en la recta: $${pt(X)}$ y $${pt(Y)}$.`,
      ],
      pts: [X, Y, [0, c]], draw(P) { P.fn(y, C.blue, 3); P.fn(x => S * x + c - Q, C.red, 3); },
      F: [(x, v) => v - y(x), (x, v) => v - (S * x + c - Q)],
    };
  }
  function interRectaCirc() {
    const L = [[25, [3, 4], [-4, -3]], [25, [4, -3], [-3, 4]], [25, [5, 0], [3, 4]], [25, [0, -5], [4, 3]], [25, [-5, 0], [4, 3]], [10, [3, 1], [-1, -3]], [10, [1, 3], [-3, 1]], [13, [3, 2], [-2, -3]], [13, [2, 3], [-3, -2]],
      [5, [2, 1], [-1, -2]], [20, [4, 2], [-2, -4]], [20, [2, -4], [4, 2]], [17, [4, 1], [-1, -4]], [50, [7, 1], [-1, -7]], [50, [5, 5], [7, -1]], [29, [5, 2], [-2, -5]], [34, [5, 3], [-3, -5]]];
    const [r2, X, Y] = pick(L), l = lineOf(X, Y), byY = Math.abs(l[1]) === 1; // se despeja la variable con coeficiente ±1
    const v = byY ? 'x' : 'y', w = byY ? 'y' : 'x', m = byY ? -l[0] / l[1] : -l[1] / l[0], b = -l[2] / (byY ? l[1] : l[0]);
    const eq = enteros([1 + m * m, 2 * m * b, b * b - r2]), z1 = byY ? X[0] : X[1], z2 = byY ? Y[0] : Y[1];
    return {
      e: [`x^2+y^2=${r2}`, `${li(l)}=0`], sol: [X, Y],
      s: [
        `Despeja $${w}$ en la recta: $${w}=${pol([[m, v], [b, '']])}$.`,
        `Sustituye en la circunferencia: $${v}^2+(${pol([[m, v], [b, '']])})^2=${r2}$.`,
        `Desarrolla y simplifica: $${pol([[eq[0], v + '^2'], [eq[1], v], [eq[2], '']])}=0$, de donde $${v}=${num(z1)}$ y $${v}=${num(z2)}$.`,
        `Con cada valor calcula $${w}$: $${pt(X)}$ y $${pt(Y)}$.`,
      ],
      pts: [[-Math.sqrt(r2), -Math.sqrt(r2)], [Math.sqrt(r2), Math.sqrt(r2)]], draw(P) { P.circle(0, 0, Math.sqrt(r2), C.blue, 3); recta(P, l, C.red, '', 3); },
      F: [(x, y) => x * x + y * y - r2, (x, y) => l[0] * x + l[1] * y + l[2]],
    };
  }
  function interCircHip() {
    let a, b; do { a = rnd(2, 6); b = rnd(1, a - 1); } while (a === 3 && b === 2);
    const s = a * a + b * b, k = a * b;
    return {
      e: [`x^2+y^2=${s}`, `xy=${k}`], sol: [[a, b], [b, a]], extra: 'Escribe los dos puntos del primer cuadrante; los otros dos son sus opuestos.',
      s: [
        `Despeja en la segunda: $y=\\frac{${k}}{x}$.`,
        `Sustituye: $x^2+\\frac{${k * k}}{x^2}=${s}$. Multiplica por $x^2$: $x^4-${s}x^2+${k * k}=0$.`,
        `Factoriza: $(x^2-${a * a})(x^2-${b * b})=0\\Rightarrow x=\\pm${a},\\ x=\\pm${b}$.`,
        `Con $y=\\frac{${k}}{x}$: $${pt([a, b])},\\ ${pt([b, a])},\\ ${pt([-a, -b])},\\ ${pt([-b, -a])}$.`,
      ],
      pts: [[-a - 1, -a - 1], [a + 1, a + 1]],
      draw(P) { P.circle(0, 0, Math.sqrt(s), C.blue, 3); [1, -1].forEach(g => P.param(t => g * Math.exp(t), t => g * k * Math.exp(-t), -4, 5, C.red, 3, 600)); [[-a, -b], [-b, -a]].forEach(X => pto(P, X, C.purple, pt2(X))); },
      F: [(x, y) => x * x + y * y - s, (x, y) => x * y - k],
    };
  }
  add('prob', 'interseccion', 'Intersección de dos curvas', () => {
    const e = pick([interRectaParabola, interRectaCirc, interCircHip])(), [X, Y] = e.sol;
    return {
      q: `Encuentra los puntos donde se cortan las curvas $${e.e[0]}$ y $${e.e[1]}$. ${e.extra || ''}`,
      r: { html: '$($ {0} $,$ {1} $)$ &nbsp; y &nbsp; $($ {2} $,$ {3} $)$', sols: [[...X, ...Y], [...Y, ...X]] },
      h: 'Los puntos cumplen las dos ecuaciones a la vez. Despeja una variable en la ecuación más sencilla y sustitúyela en la otra.',
      s: e.s,
      g: { pts: e.pts, draw(P) { e.draw(P); [X, Y].forEach(Z => pto(P, Z, C.purple, pt2(Z))); } },
      d: { sol: e.sol, F: e.F },
    };
  });

  function lugarEje() {
    const a = rndNZ(-5, 5), b = rndNZ(-5, 5), ejeX = Math.random() < 0.5; // equidista de A(a,b) y de un eje
    const co = ejeX ? [1, -2 * a, -2 * b, a * a + b * b] : [1, -2 * a, -2 * b, a * a + b * b], u = ejeX ? 'x' : 'y', w = ejeX ? 'y' : 'x';
    const pa = ejeX ? { vert: true, h: a, k: b / 2, p: b / 2 } : { vert: false, h: a / 2, k: b, p: a / 2 };
    return {
      q: `Encuentra la ecuación del lugar geométrico de los puntos que están a la misma distancia del punto $A${pt([a, b])}$ y del eje ${ejeX ? 'X' : 'Y'}.`,
      r: { html: `$${u}^2+$ {0} $x+$ {1} $y+$ {2} $=0$`, sols: [[co[1], co[2], co[3]]] },
      h: `La distancia de $P(x,y)$ al eje ${ejeX ? 'X' : 'Y'} es $|${w}|$. Iguala, eleva al cuadrado y simplifica.`,
      s: [
        `Condición con $P(x,y)$: $PA=|${w}|$, es decir $\\sqrt{${shift('x', a)}^2+${shift('y', b)}^2}=|${w}|$.`,
        `Eleva al cuadrado: $${shift('x', a)}^2+${shift('y', b)}^2=${w}^2$.`,
        `Desarrolla: $x^2${mas(-2 * a, 'x')}+${a * a}+y^2${mas(-2 * b, 'y')}+${b * b}=${w}^2$.`,
        `Se cancela $${w}^2$: $${pol([[1, u + '^2'], [co[1], 'x'], [co[2], 'y'], [co[3], '']])}=0$. Es una parábola.`,
      ],
      g: {
        pts: [[a, b], [0, 0], [a - 4, b - 4], [a + 4, b + 4]], draw(P) {
          if (ejeX) P.segment(-99, 0, 99, 0, C.red, 3); else P.segment(0, -99, 0, 99, C.red, 3);
          P.parabola(pa.vert, pa.h, pa.k, pa.p, C.blue, 3); pto(P, [a, b], C.green, 'A');
        }
      },
      d: { ok: (x, y) => Math.hypot(x - a, y - b) - Math.abs(ejeX ? y : x), F: (x, y) => (ejeX ? x * x : y * y) + co[1] * x + co[2] * y + co[3], cur: (t) => pa.vert ? [pa.h + t, pa.k + t * t / (4 * pa.p)] : [pa.h + t * t / (4 * pa.p), pa.k + t] },
    };
  }
  function lugarDos() {
    let A, B, l; do { A = [rnd(-6, 6), rnd(-6, 6)]; B = [rnd(-6, 6), rnd(-6, 6)]; l = mediatriz(A, B); } while (A[0] === B[0] || A[1] === B[1] || l[2] === 0);
    return {
      q: `Encuentra la ecuación del lugar geométrico de los puntos que equidistan de $A${pt(A)}$ y $B${pt(B)}$. Escríbela en forma general.`,
      r: { html: '{0} $x+$ {1} $y+$ {2} $=0$', sols: [l], prop: [[0, 1, 2]] },
      h: 'Iguala las distancias $PA=PB$ y eleva al cuadrado: los términos $x^2$ y $y^2$ se cancelan.',
      s: [
        `Condición: $PA=PB$, o sea $${shift('x', A[0])}^2+${shift('y', A[1])}^2=${shift('x', B[0])}^2+${shift('y', B[1])}^2$.`,
        `Desarrolla y cancela $x^2$, $y^2$: $${pol([[-2 * A[0], 'x'], [-2 * A[1], 'y'], [A[0] ** 2 + A[1] ** 2, '']])}=${pol([[-2 * B[0], 'x'], [-2 * B[1], 'y'], [B[0] ** 2 + B[1] ** 2, '']])}$.`,
        `Junta y simplifica: $${li(l)}=0$. Es la <b>mediatriz</b> del segmento $AB$.`,
      ],
      g: { pts: [A, B, [0, 0]], draw(P) { P.segment(...A, ...B, C.grey, 2, [5, 4]); recta(P, l, C.blue, '', 3); pto(P, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], C.ink, 'M'); pto(P, A, C.green, 'A'); pto(P, B, C.purple, 'B'); } },
      d: { ok: (x, y) => Math.hypot(x - A[0], y - A[1]) - Math.hypot(x - B[0], y - B[1]), cur: (t) => [(A[0] + B[0]) / 2 + l[1] * t, (A[1] + B[1]) / 2 - l[0] * t], F: (x, y) => l[0] * x + l[1] * y + l[2] },
    };
  }
  function lugarDoble() {
    let B, u, v, A; do { B = [rnd(-3, 3), rnd(-3, 3)]; u = rnd(-2, 2); v = rnd(-2, 2); A = [B[0] - 3 * u, B[1] - 3 * v]; } while ((!u && !v) || Math.max(Math.abs(A[0]), Math.abs(A[1])) > 7);
    const h = B[0] + u, k = B[1] + v, r2 = 4 * (u * u + v * v), co = [-2 * h, -2 * k, h * h + k * k - r2];
    return {
      q: `Encuentra la ecuación del lugar geométrico de los puntos cuya distancia a $A${pt(A)}$ es el doble de su distancia a $B${pt(B)}$.`,
      r: { html: '$x^2+y^2+$ {0} $x+$ {1} $y+$ {2} $=0$', sols: [co] },
      h: 'Escribe $PA=2\\,PB$. Al elevar al cuadrado, el 2 se vuelve 4.',
      s: [
        `Condición: $PA=2\\,PB$. Al cuadrado: $${shift('x', A[0])}^2+${shift('y', A[1])}^2=4\\left[${shift('x', B[0])}^2+${shift('y', B[1])}^2\\right]$.`,
        `Desarrolla: $x^2+y^2${mas(-2 * A[0], 'x')}${mas(-2 * A[1], 'y')}+${A[0] ** 2 + A[1] ** 2}=4x^2+4y^2${mas(-8 * B[0], 'x')}${mas(-8 * B[1], 'y')}+${4 * (B[0] ** 2 + B[1] ** 2)}$.`.replace(/[+-]0[xy]/g, '').replace(/\+0(?=[=$])/g, ''),
        `Pasa todo a un lado y divide entre 3: $${pol([[1, 'x^2'], [1, 'y^2'], [co[0], 'x'], [co[1], 'y'], [co[2], '']])}=0$.`,
        `Es una circunferencia: $${shift('x', h)}^2+${shift('y', k)}^2=${r2}$, con centro $${pt([h, k])}$ y radio $${raizTex(r2)}$.`,
      ],
      g: { pts: [A, B, [h - Math.sqrt(r2), k - Math.sqrt(r2)], [h + Math.sqrt(r2), k + Math.sqrt(r2)]], draw(P) { P.circle(h, k, Math.sqrt(r2), C.blue, 3); pto(P, A, C.green, 'A'); pto(P, B, C.purple, 'B'); const X = [h + Math.sqrt(r2) * Math.cos(1), k + Math.sqrt(r2) * Math.sin(1)]; P.segment(...X, ...A, C.green, 2); P.segment(...X, ...B, C.purple, 2); pto(P, X, C.ink, 'P'); } },
      d: { ok: (x, y) => Math.hypot(x - A[0], y - A[1]) - 2 * Math.hypot(x - B[0], y - B[1]), cur: (t) => [h + Math.sqrt(r2) * Math.cos(t), k + Math.sqrt(r2) * Math.sin(t)], F: (x, y) => x * x + y * y + co[0] * x + co[1] * y + co[2] },
    };
  }
  add('prob', 'lugares', 'Segundo problema: encuentra la ecuación', () => pick([lugarEje, lugarEje, lugarDos, lugarDoble])());

  /* ===== Recta ===== */
  add('recta', 'recta', 'Recta por dos puntos', () => {
    let A, B, l; do { A = [rnd(-6, 6), rnd(-6, 6)]; B = [rnd(-6, 6), rnd(-6, 6)]; l = A[0] === B[0] || A[1] === B[1] ? [0, 0, 0] : lineOf(A, B); } while (!l[2] || Math.abs(l[1]) > 5 || Math.abs(A[0] - B[0]) < 2);
    const m = -l[0] / l[1], a = -l[2] / l[0], b = -l[2] / l[1];
    return {
      q: `Una recta pasa por $A${pt(A)}$ y $B${pt(B)}$. Encuentra su pendiente, su ecuación general y dónde corta a los ejes.`,
      r: { html: '$m=$ {0} &nbsp; Ecuación: {1} $x+$ {2} $y+$ {3} $=0$ &nbsp; Cortes: $a=$ {4} , $b=$ {5}', sols: [[m, ...l, a, b]], prop: [[1, 2, 3]] },
      h: 'Con la pendiente y un punto usa $y-y_1=m(x-x_1)$. En la forma simétrica $\\frac xa+\\frac yb=1$ se leen los cortes.',
      s: [
        `Pendiente: $m=\\frac{${B[1]}-${neg(A[1])}}{${B[0]}-${neg(A[0])}}=${num(m)}$.`,
        `Punto–pendiente: $y${mas(-A[1])}=${num(m)}\\left(x${mas(-A[0])}\\right)$.`.replace(/([xy])\+0/g, '$1').replace('\\left(x\\right)', 'x'),
        `Quita denominadores y pasa todo a un lado: $${li(l)}=0$ (forma general).`,
        `Con $y=0$: $a=${num(a)}$. Con $x=0$: $b=${num(b)}$. Forma simétrica: $\\frac{x}{${den(a)}}+\\frac{y}{${den(b)}}=1$.`,
      ],
      g: { pts: [A, B, [a, 0], [0, b]], draw(P) { recta(P, l, C.blue, '', 3); pto(P, A, C.red, 'A'); pto(P, B, C.red, 'B'); pto(P, [a, 0], C.gold, 'a'); pto(P, [0, b], C.green, 'b'); } },
      d: { A, B, l, a, b, m },
    };
  });

  add('recta', 'distancia-recta', 'Forma normal', () => {
    let [A, B] = pick([[3, 4], [4, 3], [5, 12], [12, 5], [8, 6], [6, 8], [8, 15], [1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3]]);
    B *= pick([1, -1]);
    const n2 = A * A + B * B, R = raizTex(n2), exacta = !R.includes('sqrt');
    const Cc = Math.random() < 0.12 ? 0 : (exacta ? rndNZ(-4, 4) * Math.sqrt(n2) / pick([1, 2]) : rndNZ(-12, 12));
    if (!Number.isInteger(Cc)) return GENS.find(g => g.t === 'Forma normal').make();
    const sg = signoNormal([A, B, Cc]), n = sg * Math.sqrt(n2), c = A / n, s = B / n, p = Math.abs(Cc) / Math.sqrt(n2);
    let om = deg(Math.atan2(s, c)); if (om < 0) om += 360;
    const q = (v, w) => { const e = exacta ? num(Math.abs(v) / Math.sqrt(n2)) : `\\tfrac{${Math.abs(v)}}{${R}}`; return v === 0 ? '' : `${v * sg < 0 ? '-' : '+'}${e}${w}`; };
    const N = (q(A, 'x') + q(B, 'y') + (Cc ? `-${exacta ? num(p) : `\\tfrac{${Math.abs(Cc)}}{${R}}`}` : '')).replace(/^\+/, '');
    return {
      q: `Escribe la recta $${li([A, B, Cc])}=0$ en su forma normal e indica cuánto valen $p$ y $\\omega$.`,
      r: { html: '$p=$ {0} &nbsp; $\\omega=$ {1}°', sols: [[p, om]] },
      h: 'Divide toda la ecuación entre $\\pm\\sqrt{A^2+B^2}$. El signo del radical es contrario al de $C$ (si $C=0$, es el mismo que el de $B$).',
      s: [
        `Radical: $\\sqrt{${A}^2+${neg(B)}^2}=\\sqrt{${n2}}${exacta ? `=${R}` : ''}$.`,
        Cc ? `$C=${Cc}$ es ${Cc > 0 ? 'positivo' : 'negativo'}: el radical lleva signo ${sg > 0 ? '$+$' : '$-$'}.` : `$C=0$: el radical lleva el mismo signo que $B$, o sea ${sg > 0 ? '$+$' : '$-$'}.`,
        `Divide entre $${sg < 0 ? '-' : ''}${R}$: $${N}=0$.`,
        `Se lee $\\cos\\omega=${fmt(c)}$, $\\sin\\omega=${fmt(s)}$ y $p=${raiz(p * p)}$.`,
        `Por los signos, $\\omega$ está en el cuadrante ${c > 0 ? (s > 0 ? 'I' : 'IV') : (s > 0 ? 'II' : 'III')}: $\\omega=${fmt(om, 2)}^\\circ$.`,
      ],
      g: {
        pts: [[0, 0], [p * c * 1.4, p * s * 1.4], [-2, -2], [2, 2]], draw(P) {
          recta(P, [A, B, Cc], C.blue, 'ℓ', 3); const X = [p * c, p * s];
          if (p) { P.segment(0, 0, ...X, C.red, 3.5); P.rightAngle(X, [-c, -s], [-s, c], C.ink); pto(P, X, C.red, ''); P.text('p', X[0] / 2, X[1] / 2, C.red, -s * 16, -c * 16 + 4, '700 15px Inter, sans-serif', 'center'); }
          P.arcArrow(0, 0, 30, 0, om * Math.PI / 180, C.purple, 2); const h = om * Math.PI / 360; P.text('ω', 0, 0, C.purple, 44 * Math.cos(h), -44 * Math.sin(h) + 4, '700 14px Inter, sans-serif', 'center');
        }
      },
      d: { l: [A, B, Cc], p, om },
    };
  });

  add('recta', 'distancia-recta', 'Distancia de un punto a una recta', () => {
    let [A, B, n] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10]]);
    if (Math.random() < 0.5) B = -B;
    const X = [rnd(-6, 6), rnd(-6, 6)], d = rnd(1, 6), v = d * n * pick([1, -1]), Cc = v - A * X[0] - B * X[1], t = v / (n * n), Q = [X[0] - A * t, X[1] - B * t];
    return {
      q: `Calcula la distancia del punto $P${pt(X)}$ a la recta $${li([A, B, Cc])}=0$.`,
      r: { html: '$d=$ {0}', sols: [[d]] },
      h: 'Sustituye las coordenadas del punto en $d=\\frac{|Ax_1+By_1+C|}{\\sqrt{A^2+B^2}}$.',
      s: [
        `Sustituye: $d=\\frac{|${A}(${X[0]})${B < 0 ? '-' : '+'}${Math.abs(B)}(${X[1]})${Cc ? mas(Cc) : ''}|}{\\sqrt{${A * A}+${B * B}}}$.`,
        `$d=\\frac{|${v}|}{${n}}=${d}$.`,
      ],
      g: { pts: [X, Q, [0, 0]], draw(P) { recta(P, [A, B, Cc], C.blue, 'ℓ', 3); P.segment(...X, ...Q, C.red, 3); P.rightAngle(Q, [-B / n, A / n], [(X[0] - Q[0]) / d, (X[1] - Q[1]) / d], C.ink); pto(P, Q, C.green, 'Q'); pto(P, X, C.red, 'P'); } },
      d: { l: [A, B, Cc], X, v: d },
    };
  });

  // Vectores enteros agrupados por la parte sin cuadrados de A² + B²: dentro de un grupo el cociente de radicales es racional.
  const NORMALES = (() => {
    const g = {};
    for (let a = 1; a <= 11; a++) for (let b = -11; b <= 11; b++) {
      if (!b || gcd(a, b) !== 1) continue;
      let s = a * a + b * b; for (let i = 2; i * i <= s; i++) while (s % (i * i) === 0) s /= i * i;
      (g[s] = g[s] || []).push([a, b]);
    }
    return Object.values(g).filter(l => l.length > 3);
  })();
  add('recta', 'bisectrices', 'Bisectrices de dos rectas', () => {
    let u, v, I, l1, l2, b, bi;
    do {
      const G = pick(NORMALES); u = pick(G); v = pick(G); I = [rnd(-3, 3), rnd(-3, 3)];
      l1 = [...u, -u[0] * I[0] - u[1] * I[1]]; l2 = [...v, -v[0] * I[0] - v[1] * I[1]];
      if (u[0] * v[1] === u[1] * v[0] || u[0] * v[0] + u[1] * v[1] === 0) { bi = null; continue; }
      b = bisectrices(l1, l2); bi = b.map(l => enteros(l));
    } while (!bi || !bi[0] || !bi[1] || Math.max(...bi.flat().map(Math.abs)) > 60 || Math.max(Math.abs(l1[2]), Math.abs(l2[2])) > 30);
    const N = [l1, l2].map(l => l[0] ** 2 + l[1] ** 2), R = [l1, l2].map((l, i) => (signoNormal(l) < 0 ? '-' : '') + raizTex(N[i]));
    const why = (l) => l[2] ? `$C=${l[2]}$ → signo ${signoNormal(l) > 0 ? '+' : '−'}` : `$C=0$ → signo de $B$: ${signoNormal(l) > 0 ? '+' : '−'}`;
    return {
      q: `Encuentra las ecuaciones de las dos bisectrices de los ángulos que forman las rectas $\\ell_1:\\ ${li(l1)}=0$ y $\\ell_2:\\ ${li(l2)}=0$.`,
      r: { html: '{0} $x+$ {1} $y+$ {2} $=0$ &nbsp; y &nbsp; {3} $x+$ {4} $y+$ {5} $=0$', sols: [[...bi[0], ...bi[1]], [...bi[1], ...bi[0]]], prop: [[0, 1, 2], [3, 4, 5]] },
      h: 'Un punto de la bisectriz está a la misma distancia de las dos rectas. Escribe las dos distancias dirigidas e iguálalas: una vez con $+$ y otra con $-$.',
      s: [
        `Radicales: $\\sqrt{${N[0]}}${raizTex(N[0]).includes(`\\sqrt{${N[0]}}`) ? '' : `=${raizTex(N[0])}`}$ y $\\sqrt{${N[1]}}${raizTex(N[1]).includes(`\\sqrt{${N[1]}}`) ? '' : `=${raizTex(N[1])}`}$. Signos: en $\\ell_1$, ${why(l1)}; en $\\ell_2$, ${why(l2)}.`,
        `Distancias dirigidas: $d_1=\\frac{${li(l1)}}{${R[0]}}$ y $d_2=\\frac{${li(l2)}}{${R[1]}}$.`,
        `Con $d_1=d_2$, al quitar denominadores y simplificar: $B_1:\\ ${li(bi[0])}=0$.`,
        `Con $d_1=-d_2$: $B_2:\\ ${li(bi[1])}=0$.`,
        `Comprueba: $B_1\\perp B_2$ porque $(${bi[0][0]})(${bi[1][0]})+(${bi[0][1]})(${bi[1][1]})=0$.`,
      ],
      g: { pts: [[I[0] - 5, I[1] - 5], [I[0] + 5, I[1] + 5], [0, 0]], draw(P) { recta(P, l1, C.blue, 'ℓ₁'); recta(P, l2, C.red, 'ℓ₂'); P.lineABC(...bi[0], C.purple, 2.8, [9, 5]); P.lineABC(...bi[1], C.gold, 2.8, [9, 5]); P.lineLabel('B₁', ...I, bi[0][1], -bi[0][0], C.purple); P.lineLabel('B₂', ...I, bi[1][1], -bi[1][0], C.gold); pto(P, I, C.ink, ''); } },
      d: { l1, l2, bi, I },
    };
  });

  /* ===== Circunferencia ===== */
  add('circ', 'circunferencia', 'De la forma general a la ordinaria', () => {
    let t, h, k, F, r2;
    do { t = pick([1, 1, 2, 3, 4]); h = rnd(-5, 5); k = t === 1 ? rnd(-5, 5) : rndNZ(-7, 7) / t; F = rnd(-30, 60); r2 = h * h + k * k - F / t; } while (!(r2 >= 1 && r2 <= 60) || (!h && !k) || (t > 1 && Number.isInteger(k)));
    const D = -2 * t * h, E = -2 * t * k;
    return {
      q: `Encuentra el centro y el radio de la circunferencia $${pol([[t, 'x^2'], [t, 'y^2'], [D, 'x'], [E, 'y'], [F, '']])}=0$.`,
      r: { html: '$C($ {0} $,$ {1} $)$ &nbsp; $r=$ {2}', sols: [[h, k, Math.sqrt(r2)]] },
      h: `${t > 1 ? `Primero divide todo entre ${t}. Después completa` : 'Completa'} el cuadrado en $x$ y en $y$: suma el cuadrado de la mitad del coeficiente, de los dos lados.`,
      s: [
        ...(t > 1 ? [`Divide entre ${t}: $${pol([[1, 'x^2'], [1, 'y^2'], [D / t, 'x'], [E / t, 'y'], [F / t, '']])}=0$.`] : []),
        `Agrupa: $${h ? `\\left(x^2${mas(-2 * h, 'x')}\\right)` : 'x^2'}+${k ? `\\left(y^2${mas(-2 * k, 'y')}\\right)` : 'y^2'}=${num(-F / t)}$.`,
        `Completa cuadrados sumando ${[h ? T(num(h * h)) : '', k ? T(num(k * k)) : ''].filter(Boolean).join(' y ')}: $${shift('x', h)}^2+${shift('y', k)}^2=${num(r2)}$.`,
        `Lee los datos: $C${pt([h, k])}$ y $r=\\sqrt{${num(r2)}}${raizTex(r2) === `\\sqrt{${num(r2)}}` ? '' : `=${raizTex(r2)}`}${raizTex(r2).includes('sqrt') ? `\\approx ${fmt(Math.sqrt(r2))}` : ''}$.`,
      ],
      g: { pts: [[h - Math.sqrt(r2), k - Math.sqrt(r2)], [h + Math.sqrt(r2), k + Math.sqrt(r2)], [0, 0]], draw(P) { const r = Math.sqrt(r2); P.circle(h, k, r, C.blue, 3, 'rgba(42,93,159,.06)'); P.segment(h, k, h + r * 0.8, k + r * 0.6, C.gold, 2.5); P.text('r', h + r * 0.4, k + r * 0.3, C.gold, 0, -8, '700 15px Inter, sans-serif'); pto(P, [h, k], C.blue, 'C'); } },
      d: { co: [t, t, D, E, F], h, k, r2 },
    };
  });

  const LAT = [10, 13, 17, 20, 25, 26, 29, 34, 37, 40, 41, 50, 65].map(r2 => {
    const l = []; for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) if (x * x + y * y === r2) l.push([x, y]);
    return { r2, l };
  });
  add('circ', 'circunferencia', 'Circunferencia por tres puntos', () => {
    let e, h, k, V, m1, m2;
    do {
      e = pick(LAT); h = rnd(-4, 4); k = rnd(-4, 4);
      V = shuffle(e.l.slice()).slice(0, 3).map(([x, y]) => [h + x, k + y]);
      m1 = mediatriz(V[0], V[1]); m2 = mediatriz(V[1], V[2]);
    } while ([[0, 1], [1, 2], [0, 2]].some(([i, j]) => V[i][0] + V[j][0] === 2 * h && V[i][1] + V[j][1] === 2 * k) || Math.max(...V.flat().map(Math.abs)) > 9);
    const M = (U, W) => [(U[0] + W[0]) / 2, (U[1] + W[1]) / 2], pend = (U, W) => U[0] === W[0] ? 'es vertical' : `tiene pendiente $${num((W[1] - U[1]) / (W[0] - U[0]))}$`;
    const eqm = (m) => m[0] === 0 ? `y=${num(-m[2] / m[1])}` : m[1] === 0 ? `x=${num(-m[2] / m[0])}` : `${li(m)}=0`;
    return {
      q: `Encuentra el centro y el radio de la circunferencia que pasa por $P${pt(V[0])}$, $Q${pt(V[1])}$ y $R${pt(V[2])}$.`,
      r: { html: '$C($ {0} $,$ {1} $)$ &nbsp; $r=$ {2}', sols: [[h, k, Math.sqrt(e.r2)]] },
      h: 'El centro está en la mediatriz de cada cuerda. Encuentra las mediatrices de $PQ$ y de $QR$ y resuelve el sistema.',
      s: [
        `Cuerda $PQ$: punto medio $${pt(M(V[0], V[1]))}$ y ${pend(V[0], V[1])}. Su mediatriz es $${eqm(m1)}$.`,
        `Cuerda $QR$: punto medio $${pt(M(V[1], V[2]))}$ y ${pend(V[1], V[2])}. Su mediatriz es $${eqm(m2)}$.`,
        `Resuelve el sistema de las dos mediatrices: $C${pt([h, k])}$.`,
        `Radio: $r=d(C,P)=\\sqrt{${neg(V[0][0] - h)}^2+${neg(V[0][1] - k)}^2}=${raiz(e.r2)}$.`,
        `Ecuación: $${shift('x', h)}^2+${shift('y', k)}^2=${e.r2}$.`,
      ],
      g: {
        pts: [[h - Math.sqrt(e.r2), k - Math.sqrt(e.r2)], [h + Math.sqrt(e.r2), k + Math.sqrt(e.r2)]], draw(P) {
          P.circle(h, k, Math.sqrt(e.r2), C.blue, 3); P.segment(...V[0], ...V[1], C.gold, 2.5); P.segment(...V[1], ...V[2], C.teal, 2.5);
          P.lineABC(...m1, C.gold, 1.8, [7, 5]); P.lineABC(...m2, C.teal, 1.8, [7, 5]); V.forEach((X, i) => pto(P, X, C.ink, 'PQR'[i])); pto(P, [h, k], C.blue, 'C');
        }
      },
      d: { V, h, k, r2: e.r2 },
    };
  });

  add('circ', 'circunferencia', 'Tangentes paralelas a una recta', () => {
    const [A, B] = pick([[1, 1], [1, -1], [1, 2], [2, 1], [2, -1], [1, -2], [3, 1], [1, 3], [3, -1], [3, 4], [4, -3], [3, -4]]), n2 = A * A + B * B, m = n2 > 9 ? 1 : pick([1, 2]);
    const h = rnd(-4, 4), k = rnd(-4, 4), r2 = m * m * n2, s0 = A * h + B * k, c1 = -s0 + m * n2, c2 = -s0 - m * n2; let c0; do c0 = rnd(-9, 9); while (c0 === c1 || c0 === c2);
    return {
      q: `Encuentra las tangentes a la circunferencia $${shift('x', h)}^2+${shift('y', k)}^2=${r2}$ que son paralelas a la recta $${li([A, B, c0])}=0$.`,
      r: { html: `$${li([A, B])}+$ {0} $=0$ &nbsp; y &nbsp; $${li([A, B])}+$ {1} $=0$`, sols: [[c1, c2], [c2, c1]] },
      h: `Las paralelas tienen la forma $${li([A, B])}+c=0$. La distancia del centro a una tangente es igual al radio.`,
      s: [
        `Centro $C${pt([h, k])}$ y radio $r=${raizTex(r2)}$. Las tangentes son de la forma $${li([A, B])}+c=0$.`,
        `Distancia del centro a la tangente igual al radio: $\\frac{|${num(s0)}+c|}{${raizTex(n2)}}=${raizTex(r2)}$.`,
        `Entonces $|${num(s0)}+c|=${m * n2}$, es decir $c=${num(-s0)}\\pm${m * n2}$: $c=${num(c1)}$ o $c=${num(c2)}$.`,
        `Tangentes: $${li([A, B, c1])}=0$ y $${li([A, B, c2])}=0$.`,
      ],
      g: { pts: [[h - Math.sqrt(r2) - 1, k - Math.sqrt(r2) - 1], [h + Math.sqrt(r2) + 1, k + Math.sqrt(r2) + 1]], draw(P) { P.circle(h, k, Math.sqrt(r2), C.blue, 3); recta(P, [A, B, c0], C.grey, '', 2); recta(P, [A, B, c1], C.red, 't₁', 3); recta(P, [A, B, c2], C.red, 't₂', 3); P.segment(h + m * A, k + m * B, h - m * A, k - m * B, C.gold, 2, [6, 4]); pto(P, [h, k], C.blue, 'C'); } },
      d: { A, B, h, k, r2, c1, c2 },
    };
  });

  /* ===== Elipse ===== */
  const elGraf = (h, k, a2, b2, hz) => {
    const a = Math.sqrt(a2), b = Math.sqrt(b2), c = Math.sqrt(a2 - b2), rx = hz ? a : b, ry = hz ? b : a, e = (d) => hz ? [h + d, k] : [h, k + d];
    return { pts: [[h - rx, k - ry], [h + rx, k + ry]], draw(P) { P.ellipse(h, k, rx, ry, C.blue, 3); P.segment(...e(-a), ...e(a), C.grey, 1.5, [5, 4]); pto(P, e(-a), C.ink, "V'"); pto(P, e(a), C.ink, 'V'); pto(P, e(-c), C.red, "F'", hz ? 'abajo' : 'izq'); pto(P, e(c), C.red, 'F', hz ? 'abajo' : 'izq'); pto(P, [h, k], C.ink, 'C'); } };
  };
  add('elip', 'elipse', 'Elementos de una elipse canónica', () => {
    let a2, b2; do { a2 = pick([2, 3, 4, 5, 6, 8, 9, 12, 16, 25]); b2 = pick([1, 2, 3, 4, 5, 6, 8, 9, 12, 16]); } while (b2 >= a2);
    const hz = Math.random() < 0.5, rx2 = hz ? a2 : b2, ry2 = hz ? b2 : a2, c2 = a2 - b2, [A, B, R] = enteros([ry2, rx2, rx2 * ry2]);
    return {
      q: `De la elipse $${pol([[A, 'x^2'], [B, 'y^2']])}=${R}$ encuentra $a$, $b$, $c$ y la longitud del lado recto.`,
      r: { html: '$a=$ {0} &nbsp; $b=$ {1} &nbsp; $c=$ {2} &nbsp; $LR=$ {3}', sols: [[Math.sqrt(a2), Math.sqrt(b2), Math.sqrt(c2), 2 * b2 / Math.sqrt(a2)]] },
      h: 'Divide entre el término independiente para que quede igual a 1. El denominador mayor es $a^2$.',
      s: [
        `Divide entre ${R}: $${eqE(0, 0, rx2, ry2)}$.`,
        `El denominador mayor está debajo de $${hz ? 'x^2' : 'y^2'}$: elipse ${hz ? 'horizontal' : 'vertical'} con $a=${raiz(a2)}$ y $b=${raiz(b2)}$.`,
        `$c=\\sqrt{a^2-b^2}=\\sqrt{${a2}-${b2}}=${raiz(c2)}$.`,
        `$LR=\\frac{2b^2}{a}=\\frac{${2 * b2}}{${raizTex(a2)}}=${raiz(4 * b2 * b2 / a2)}$ y $e=\\frac ca=${raiz(c2 / a2)}$.`,
        `Vértices $V'${enEje(hz, 0, 0, -1, a2)}$, $V${enEje(hz, 0, 0, 1, a2)}$; focos $F'${enEje(hz, 0, 0, -1, c2)}$, $F${enEje(hz, 0, 0, 1, c2)}$.`,
      ],
      g: elGraf(0, 0, a2, b2, hz), d: { co: [A, B, 0, 0, -R], h: 0, k: 0, a2, b2, hz },
    };
  });
  add('elip', 'elipse', 'Ecuación a partir de los focos', () => {
    const hz = Math.random() < 0.5; let h, k, a, c; do { h = rnd(-3, 3); k = rnd(-3, 3); c = rnd(1, 5); a = c + rnd(1, 4); } while (h === 0 && k === 0 && c === 4 && a === 6);
    const a2 = a * a, b2 = a2 - c * c, e = (d) => hz ? [h + d, k] : [h, k + d], rx2 = hz ? a2 : b2, ry2 = hz ? b2 : a2;
    return {
      q: `Encuentra la ecuación ordinaria de la elipse con focos $F'${pt(e(-c))}$ y $F${pt(e(c))}$, si la suma de las distancias de cualquiera de sus puntos a los focos es $${2 * a}$.`,
      r: { html: `Denominador de $${shift('x', h)}^2$: {0} &nbsp; Denominador de $${shift('y', k)}^2$: {1}`, sols: [[rx2, ry2]] },
      h: 'La suma constante es $2a$ y la distancia entre los focos es $2c$. Después usa $b^2=a^2-c^2$.',
      s: [
        `El centro es el punto medio de los focos: $C${pt([h, k])}$. Los focos están en una recta ${hz ? 'horizontal' : 'vertical'}, así que el eje mayor también.`,
        `$2a=${2 * a}\\Rightarrow a=${a}$ y $2c=${2 * c}\\Rightarrow c=${c}$.`,
        `$b^2=a^2-c^2=${a2}-${c * c}=${b2}$.`,
        `Ecuación: $${eqE(h, k, rx2, ry2)}$. En forma general: $${general([ry2, rx2, -2 * ry2 * h, -2 * rx2 * k, ry2 * h * h + rx2 * k * k - rx2 * ry2], CON)}$.`,
      ],
      g: elGraf(h, k, a2, b2, hz), d: { F: [e(-c), e(c)], suma: 2 * a, h, k, rx2, ry2 },
    };
  });
  add('elip', 'elipse', 'De la forma general a la ordinaria', () => {
    let a, b, h, k; do { a = rnd(2, 6); b = rnd(1, a - 1); h = rnd(-5, 5); k = rnd(-5, 5); } while (!h && !k);
    const hz = Math.random() < 0.5, rx2 = hz ? a * a : b * b, ry2 = hz ? b * b : a * a, c2 = a * a - b * b;
    const co = enteros([ry2, rx2, -2 * ry2 * h, -2 * rx2 * k, ry2 * h * h + rx2 * k * k - rx2 * ry2]), [A, B, D, E, F] = co, rhs = A * h * h + B * k * k - F;
    return {
      q: `Lleva a su forma ordinaria la elipse $${pol(co.map((c, i) => [c, CON[i]]))}=0$ y encuentra sus elementos.`,
      r: { html: '$C($ {0} $,$ {1} $)$ &nbsp; $a=$ {2} &nbsp; $b=$ {3} &nbsp; $c=$ {4}', sols: [[h, k, a, b, Math.sqrt(c2)]] },
      h: 'Agrupa las $x$ y las $y$, saca factor común y completa cuadrados. Lo que sumes adentro del paréntesis, multiplícalo por el factor del otro lado.',
      s: [
        `Agrupa y factoriza: $${A === 1 ? '' : A}${h ? `\\left(x^2${mas(-2 * h, 'x')}\\right)` : 'x^2'}+${B === 1 ? '' : B}${k ? `\\left(y^2${mas(-2 * k, 'y')}\\right)` : 'y^2'}=${num(-F)}$.`,
        `Completa cuadrados: $${A === 1 ? '' : A}${shift('x', h)}^2+${B === 1 ? '' : B}${shift('y', k)}^2=${num(-F)}${h ? `+${A * h * h}` : ''}${k ? `+${B * k * k}` : ''}=${num(rhs)}$.`,
        `Divide entre ${rhs}: $${eqE(h, k, rx2, ry2)}$.`,
        `$C${pt([h, k])}$, $a=${a}$, $b=${b}$, $c=\\sqrt{${a * a}-${b * b}}=${raiz(c2)}$. El eje mayor es ${hz ? 'horizontal' : 'vertical'}.`,
        `$V'${enEje(hz, h, k, -1, a * a)}$, $V${enEje(hz, h, k, 1, a * a)}$; $F'${enEje(hz, h, k, -1, c2)}$, $F${enEje(hz, h, k, 1, c2)}$; $B'${enEje(!hz, h, k, -1, b * b)}$, $B${enEje(!hz, h, k, 1, b * b)}$; $e=${raiz(c2 / (a * a))}$; $LR=${num(2 * b * b / a)}$.`,
      ],
      g: elGraf(h, k, a * a, b * b, hz), d: { co, h, k, a2: a * a, b2: b * b, hz },
    };
  });

  /* ===== Parábola ===== */
  const paGraf = (vert, h, k, p, extra) => {
    const l = 2 * Math.abs(p), F = vert ? [h, k + p] : [h + p, k];
    return {
      pts: [[h, k], F, ...(vert ? [[h - l, k + p], [h + l, k - p]] : [[h + p, k - l], [h - p, k + l]]), ...(extra ? [extra] : [])],
      draw(P) {
        P.parabola(vert, h, k, p, C.blue, 3);
        if (vert) { P.lineABC(0, 1, -(k - p), C.red, 2, [7, 5]); P.segment(h - l, F[1], h + l, F[1], C.gold, 2.5); } else { P.lineABC(1, 0, -(h - p), C.red, 2, [7, 5]); P.segment(F[0], k - l, F[0], k + l, C.gold, 2.5); }
        pto(P, [h, k], C.ink, 'V'); pto(P, F, C.red, 'F'); if (extra) pto(P, extra, C.green, 'P');
      }
    };
  };
  const abre = (vert, p) => vert ? (p > 0 ? 'arriba' : 'abajo') : (p > 0 ? 'la derecha' : 'la izquierda');
  const genP = (vert, h, k, p) => vert ? general([1, -2 * h, -4 * p, h * h + 4 * p * k], ['x^2', 'x', 'y', '']) : general([1, -4 * p, -2 * k, k * k + 4 * p * h], ['y^2', 'x', 'y', '']);
  add('par', 'parabola', 'Elementos a partir de la forma general', () => {
    const vert = Math.random() < 0.5, h = rnd(-5, 5), k = rnd(-5, 5), p = pick([0.5, 1, 1.5, 2, 3]) * pick([1, -1]), F = vert ? [h, k + p] : [h + p, k];
    const u = vert ? 'x' : 'y', w = vert ? 'y' : 'x', c = vert ? h : k, d = vert ? k : h; // (u − c)² = 4p (w − d)
    return {
      q: `De la parábola $${genP(vert, h, k, p)}$ encuentra el vértice, el foco y la longitud del lado recto.`,
      r: { html: '$V($ {0} $,$ {1} $)$ &nbsp; $F($ {2} $,$ {3} $)$ &nbsp; $LR=$ {4}', sols: [[h, k, ...F, Math.abs(4 * p)]] },
      h: `Deja los términos con $${u}$ de un lado y lo demás del otro. Completa el cuadrado y saca factor común del lado derecho.`,
      s: [
        `Separa: $${pol([[1, u + '^2'], [-2 * c, u]])}=${pol([[4 * p, w], [-(c * c + 4 * p * d), '']])}$.`,
        ...(c ? [`Completa el cuadrado sumando ${T(num(c * c))}: $${shift(u, c)}^2=${pol([[4 * p, w], [-4 * p * d, '']])}$.`] : []),
        `Factoriza: $${eqP(vert, h, k, 4 * p)}$.`,
        `$V${pt([h, k])}$ y $4p=${num(4 * p)}\\Rightarrow p=${num(p)}$. Es ${vert ? 'vertical' : 'horizontal'} y abre hacia ${abre(vert, p)}.`,
        `$F${pt(F)}$, directriz $${w}=${num(d - p)}$, $LR=|4p|=${num(Math.abs(4 * p))}$.`,
      ],
      g: paGraf(vert, h, k, p), d: { vert, h, k, p },
    };
  });
  add('par', 'parabola', 'Encuentra la ecuación', () => {
    const vert = Math.random() < 0.5; let h = rnd(-4, 4), k = rnd(-4, 4);
    if (Math.random() < 0.5) { // vértice y foco
      const p = rndNZ(-4, 4), F = vert ? [h, k + p] : [h + p, k];
      return {
        q: `Encuentra la ecuación ordinaria de la parábola con vértice $V${pt([h, k])}$ y foco $F${pt(F)}$.`,
        r: { html: `$${shift(vert ? 'x' : 'y', vert ? h : k)}^2=$ {0} $${shift(vert ? 'y' : 'x', vert ? k : h)}$`, sols: [[4 * p]] },
        h: 'El foco y el vértice comparten una coordenada: eso te dice si es vertical u horizontal. $p$ es la distancia dirigida de $V$ a $F$.',
        s: [
          `$V$ y $F$ tienen la misma ${vert ? 'abscisa' : 'ordenada'}: el eje focal es ${vert ? 'vertical' : 'horizontal'}.`,
          `$p=${vert ? `${num(F[1])}-${neg(k)}` : `${num(F[0])}-${neg(h)}`}=${p}$ (abre hacia ${abre(vert, p)}), así que $4p=${4 * p}$.`,
          `Ecuación ordinaria: $${eqP(vert, h, k, 4 * p)}$.`, `Forma general: $${genP(vert, h, k, p)}$.`,
        ],
        g: paGraf(vert, h, k, p), d: { vert, h, k, p },
      };
    }
    let u, w; do { u = rndNZ(-4, 4); w = rndNZ(-4, 4); } while (toFr(u * u / w).d > 4); // punto (h+u, k+w) o (h+w, k+u)
    const X = vert ? [h + u, k + w] : [h + w, k + u], p4 = u * u / w;
    return {
      q: `Una parábola tiene eje focal ${vert ? 'vertical' : 'horizontal'}, su vértice es $V${pt([h, k])}$ y pasa por $P${pt(X)}$. Encuentra su ecuación ordinaria.`,
      r: { html: `$${shift(vert ? 'x' : 'y', vert ? h : k)}^2=$ {0} $${shift(vert ? 'y' : 'x', vert ? k : h)}$`, sols: [[p4]] },
      h: `Usa $${vert ? '(x-h)^2=4p(y-k)' : '(y-k)^2=4p(x-h)'}$. Sustituye $V$ y las coordenadas de $P$ para encontrar $4p$.`,
      s: [
        `Con el vértice: $${shift(vert ? 'x' : 'y', vert ? h : k)}^2=4p${shift(vert ? 'y' : 'x', vert ? k : h)}$.`.replace(/4p([xy])\$/, '4p\\,$1$'),
        `Sustituye $P${pt(X)}$: $${neg(u)}^2=4p${`(${num(w)})`}$, entonces $4p=${num(p4)}$.`,
        `Ecuación: $${eqP(vert, h, k, p4)}$. Abre hacia ${abre(vert, p4)}.`, `Forma general: $${genP(vert, h, k, p4 / 4)}$.`,
      ],
      g: paGraf(vert, h, k, p4 / 4, X), d: { vert, h, k, p: p4 / 4, X },
    };
  });
  add('par', 'parabola', 'Directriz y vértice sobre una recta', () => {
    let hz, d, m, b, f, V, ok; // hz: directriz vertical x = d → parábolas horizontales
    do {
      hz = Math.random() < 0.6; d = rnd(-4, 4); f = rnd(1, 3); m = pick([1, -1, 2, -2]); b = rnd(-4, 4);
      V = [d - f, d + f].map(z => hz ? [z, m * z + b] : [(z - b) / m, z]);
      ok = V.flat().every(z => Number.isInteger(z) && Math.abs(z) <= 9) && !(hz && d === -3 && m === 2);
    } while (!ok);
    const ps = [-f, f];
    return {
      q: `La directriz de una parábola es $${hz ? 'x' : 'y'}=${d}$. Su vértice está sobre la recta $y=${pol([[m, 'x'], [b, '']])}$ y su distancia focal es $${f}$. Encuentra los dos vértices posibles.`,
      r: { html: '$V_1($ {0} $,$ {1} $)$ &nbsp; y &nbsp; $V_2($ {2} $,$ {3} $)$', sols: [[...V[0], ...V[1]], [...V[1], ...V[0]]] },
      h: `El vértice está a $${f}$ unidades de la directriz. ¿De qué lado? Puede ser de cualquiera de los dos: por eso hay dos respuestas.`,
      s: [
        `El vértice está a ${f} de la directriz: $${hz ? 'x' : 'y'}=${d}-${f}=${d - f}$ o $${hz ? 'x' : 'y'}=${d}+${f}=${d + f}$.`,
        `Como está sobre $y=${pol([[m, 'x'], [b, '']])}$: $V_1${pt(V[0])}$ y $V_2${pt(V[1])}$.`,
        `$V_1$ queda ${hz ? 'a la izquierda' : 'abajo'} de la directriz, así que $p=${-f}$: $${eqP(!hz, ...V[0], -4 * f)}$.`,
        `$V_2$ queda ${hz ? 'a la derecha' : 'arriba'}, así que $p=${f}$: $${eqP(!hz, ...V[1], 4 * f)}$.`,
      ],
      g: {
        pts: [...V, hz ? [d, 0] : [0, d], ...V.map((v, i) => hz ? [v[0] + 2 * ps[i], v[1]] : [v[0], v[1] + 2 * ps[i]])],
        draw(P) { P.lineABC(...(hz ? [1, 0, -d] : [0, 1, -d]), C.red, 2.5, [8, 5]); P.fn(x => m * x + b, C.grey, 1.8); V.forEach((v, i) => { P.parabola(!hz, v[0], v[1], ps[i], C.blue, 3); pto(P, v, C.ink, 'V' + '₁₂'[i]); pto(P, hz ? [v[0] + ps[i], v[1]] : [v[0], v[1] + ps[i]], C.red, 'F' + '₁₂'[i]); }); }
      },
      d: { hz, dir: d, m, b, f, V },
    };
  });
  add('par', 'parabola', 'Aplicación de la parábola', () => {
    const tipo = pick(['antena', 'faro', 'puente']);
    if (tipo === 'puente') {
      const w = pick([4, 5, 6, 8, 10, 12]), H = pick([4, 5, 6, 8, 9, 10]), x = rnd(1, w - 1), y = H * (1 - x * x / (w * w));
      return {
        q: `Un túnel tiene forma de arco de parábola: mide $${2 * w}$ m de ancho en el piso y $${H}$ m de altura en el centro. ¿Qué altura tiene a $${x}$ m del centro?`,
        r: { html: 'Altura $=$ {0} m', sols: [[y]] },
        h: 'Pon el vértice en lo más alto: $V(0,H)$. La parábola es vertical y pasa por la orilla del piso.',
        s: [
          `Coloca el origen en el piso, al centro. El vértice es $V(0,${H})$ y la parábola abre hacia abajo: $x^2=4p(y-${H})$.`,
          `Pasa por la orilla $(${w},0)$: $${w * w}=4p(-${H})\\Rightarrow 4p=${num(-w * w / H)}$.`,
          `Con $x=${x}$: $${x * x}=${num(-w * w / H)}(y-${H})\\Rightarrow y=${H}-${num(x * x * H / (w * w), 400)}=${num(y, 400)}$.`,
          `La altura es de $${fmt(y, 2)}$ m.`,
        ],
        g: { pts: [[-w, 0], [w, 0], [0, H]], draw(P) { P.segment(-99, 0, 99, 0, C.ink, 3); P.param(t => t, t => H * (1 - t * t / (w * w)), -w, w, C.blue, 3.5, 300); P.segment(x, 0, x, y, C.red, 3); P.text(fmt(y, 2) + ' m', x, y / 2, C.red, 8, 4); pto(P, [0, H], C.ink, 'V'); } },
        d: { tipo, w, H, x, y },
      };
    }
    let p, s, y, x; do { p = pick([4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 45, 50]); s = pick([1 / 2, 1 / 3, 2 / 3, 1, 3 / 2, 4 / 3]); y = 2 * p * s; x = p * s * s; } while (!Number.isInteger(x) || !Number.isInteger(y) || y > 60 || (p === 9 && x === 16) || (p === 16 && x === 9));
    const g = { pts: [[0, -y], [x, y], [p, 0]], draw(P) { P.param(t => t * t / (4 * p), t => t, -y, y, C.blue, 3.5, 300); P.segment(x, -y, x, y, C.gold, 2.5, [7, 5]); [-0.7, 0.4, 0.9].forEach(q => { const v = q * y, X = [v * v / (4 * p), v]; P.path([[Math.max(x, p) * 2, v], X, [p, 0]], '#e0a526', 1.8); }); pto(P, [p, 0], C.red, 'F'); pto(P, [0, 0], C.ink, 'V'); } };
    return tipo === 'antena' ? {
      q: `Una antena parabólica mide $${2 * y}$ cm de ancho y $${x}$ cm de profundidad. ¿A qué distancia del vértice se debe colocar el receptor, que va en el foco?`,
      r: { html: 'Distancia $=$ {0} cm', sols: [[p]] },
      h: 'Pon el vértice en el origen y el eje horizontal: $y^2=4px$. La orilla de la antena es un punto de la parábola.',
      s: [
        `Con el vértice en el origen, $y^2=4px$. La mitad del ancho es $${y}$ y la profundidad $${x}$: la orilla es $(${x},${y})$.`,
        `Sustituye: $${y}^2=4p(${x})\\Rightarrow ${y * y}=${4 * x}p$.`,
        `$p=\\frac{${y * y}}{${4 * x}}=${p}$. El receptor va a ${p} cm del vértice.`,
      ], g, d: { tipo, p, x, y },
    } : {
      q: `El reflector de una lámpara tiene forma de parábola. El foco está a $${p}$ cm del vértice y la profundidad es de $${x}$ cm. ¿Cuánto mide la abertura (el diámetro de la orilla)?`,
      r: { html: 'Abertura $=$ {0} cm', sols: [[2 * y]] },
      h: 'Con el vértice en el origen, $y^2=4px$. Ya conoces $p$ y la $x$ de la orilla; la abertura es $2y$.',
      s: [
        `Con el vértice en el origen y $p=${p}$: $y^2=4(${p})x=${4 * p}x$.`,
        `En la orilla $x=${x}$: $y^2=${4 * p * x}\\Rightarrow y=\\pm${y}$.`,
        `La abertura va de $-${y}$ a $${y}$: mide $${2 * y}$ cm.`,
      ], g, d: { tipo, p, x, y },
    };
  });

  /* ===== Hipérbola ===== */
  const hiGraf = (h, k, a2, b2, hz, conj) => {
    const a = Math.sqrt(a2), b = Math.sqrt(b2), c = Math.sqrt(a2 + b2), rx = hz ? a : b, ry = hz ? b : a, e = (d) => hz ? [h + d, k] : [h, k + d];
    return {
      pts: [[h - c * 1.3, k - c * 1.3], [h + c * 1.3, k + c * 1.3]], draw(P) {
        P.polygon([[h - rx, k - ry], [h + rx, k - ry], [h + rx, k + ry], [h - rx, k + ry]], C.grey, null, 1.2, [4, 4]);
        P.lineThrough(h, k, h + rx, k + ry, C.grey, 1.3, [6, 4]); P.lineThrough(h, k, h + rx, k - ry, C.grey, 1.3, [6, 4]);
        if (conj) P.hyperbola(h, k, b, a, !hz, C.teal, 2.5, [8, 5]);
        P.hyperbola(h, k, a, b, hz, C.blue, 3);
        pto(P, e(-a), C.ink, "V'"); pto(P, e(a), C.ink, 'V'); pto(P, e(-c), C.red, "F'", hz ? 'abajo' : 'izq'); pto(P, e(c), C.red, 'F', hz ? 'abajo' : 'izq'); pto(P, [h, k], C.ink, 'C');
      }
    };
  };
  const canonH = (a2, b2, hz) => { const [A, B, R] = enteros([b2, a2, a2 * b2]); return { tex: hz ? `${pol([[A, 'x^2'], [-B, 'y^2']])}=${R}` : `${pol([[A, 'y^2'], [-B, 'x^2']])}=${R}`, A, B, R }; };
  const pend = (a2, b2, hz) => { const t = raizTex(hz ? b2 / a2 : a2 / b2); return t === '1' ? '' : t; };
  add('hip', 'hiperbola', 'Elementos de una hipérbola canónica', () => {
    const a2 = pick([1, 2, 3, 4, 5, 9, 16, 25]), b2 = pick([1, 2, 3, 4, 5, 6, 9, 12, 16]), hz = Math.random() < 0.5, c2 = a2 + b2, e = canonH(a2, b2, hz);
    return {
      q: `De la hipérbola $${e.tex}$ encuentra $a$, $b$, $c$ y la longitud del lado recto.`,
      r: { html: '$a=$ {0} &nbsp; $b=$ {1} &nbsp; $c=$ {2} &nbsp; $LR=$ {3}', sols: [[Math.sqrt(a2), Math.sqrt(b2), Math.sqrt(c2), 2 * b2 / Math.sqrt(a2)]] },
      h: 'Divide para que quede igual a 1. El término <b>positivo</b> manda: debajo de él está $a^2$, aunque no sea el número mayor.',
      s: [
        `${e.R === 1 ? 'Ya está igualada a 1' : `Divide entre ${e.R}`}: $${eqH(0, 0, a2, b2, hz)}$.`,
        `El término positivo es el de $${hz ? 'x' : 'y'}$: eje transverso ${hz ? 'horizontal' : 'vertical'}, $a=${raiz(a2)}$ y $b=${raiz(b2)}$.`,
        `$c=\\sqrt{a^2+b^2}=\\sqrt{${a2}+${b2}}=${raiz(c2)}$.`,
        `$LR=\\frac{2b^2}{a}=${raiz(4 * b2 * b2 / a2)}$, $e=\\frac ca=${raiz(c2 / a2)}$.`,
        `Vértices $V'${enEje(hz, 0, 0, -1, a2)}$, $V${enEje(hz, 0, 0, 1, a2)}$; focos $F'${enEje(hz, 0, 0, -1, c2)}$, $F${enEje(hz, 0, 0, 1, c2)}$; asíntotas $y=\\pm ${pend(a2, b2, hz)}x$.`,
      ],
      g: hiGraf(0, 0, a2, b2, hz), d: { a2, b2, hz, h: 0, k: 0, co: hz ? [e.A, -e.B, 0, 0, -e.R] : [-e.B, e.A, 0, 0, -e.R] },
    };
  });
  add('hip', 'hiperbola', 'Hipérbola conjugada', () => {
    let a, b; do { a = rnd(1, 7); b = rnd(1, 7); } while (a === b || (a === 3 && b === 5) || (a === 5 && b === 3));
    const hz = Math.random() < 0.5, a2 = a * a, b2 = b * b, e = canonH(a2, b2, hz), m = hz ? b / a : a / b;
    return {
      q: `Encuentra la hipérbola conjugada de $${e.tex}$ y las asíntotas que comparten.`,
      r: { html: hz ? 'Conjugada: $y^2/$ {0} $-\\ x^2/$ {1} $=1$ &nbsp; Asíntotas: $y=\\pm$ {2} $x$' : 'Conjugada: $x^2/$ {0} $-\\ y^2/$ {1} $=1$ &nbsp; Asíntotas: $y=\\pm$ {2} $x$', sols: [[b2, a2, m]] },
      h: 'Escríbela primero igualada a 1. En la conjugada se cambian los signos de los dos términos y los denominadores se quedan en su lugar.',
      s: [
        `Igualada a 1: $${eqH(0, 0, a2, b2, hz)}$, con $a=${a}$ y $b=${b}$.`,
        `En la conjugada el eje transverso y el conjugado se intercambian: $${eqH(0, 0, b2, a2, !hz)}$.`,
        `Las dos tienen el mismo rectángulo fundamental, así que comparten asíntotas: $y=\\pm ${num(m)}x$.`,
      ],
      g: hiGraf(0, 0, a2, b2, hz, true), d: { a2, b2, hz, m },
    };
  });
  add('hip', 'hiperbola', 'Ecuación a partir de los focos', () => {
    const hz = Math.random() < 0.5; let h, k, a, c; do { h = rnd(-4, 4); k = rnd(-4, 4); c = rnd(2, 6); a = rnd(1, c - 1); } while (c === 3 && a === 2);
    const a2 = a * a, b2 = c * c - a2, e = (d) => hz ? [h + d, k] : [h, k + d];
    return {
      q: `Los focos de una hipérbola son $F'${pt(e(-c))}$ y $F${pt(e(c))}$, y su eje transverso mide $${2 * a}$. Encuentra el centro, $a^2$ y $b^2$, y escribe su ecuación.`,
      r: { html: '$C($ {0} $,$ {1} $)$ &nbsp; $a^2=$ {2} &nbsp; $b^2=$ {3}', sols: [[h, k, a2, b2]] },
      h: 'El centro es el punto medio de los focos. $2c$ es la distancia entre ellos y $2a$ el eje transverso. En la hipérbola $b^2=c^2-a^2$.',
      s: [
        `Centro: punto medio de los focos, $C${pt([h, k])}$. El eje transverso es ${hz ? 'horizontal' : 'vertical'}.`,
        `$2c=${2 * c}\\Rightarrow c=${c}$; $2a=${2 * a}\\Rightarrow a=${a}$; $b^2=${c * c}-${a2}=${b2}$.`,
        `Ecuación: $${eqH(h, k, a2, b2, hz)}$.`,
        `$LR=\\frac{2b^2}{a}=${num(2 * b2 / a)}$ y $e=\\frac ca=${num(c / a)}$.`,
      ],
      g: hiGraf(h, k, a2, b2, hz), d: { F: [e(-c), e(c)], dif: 2 * a, h, k, a2, b2, hz },
    };
  });
  add('hip', 'hiperbola', 'Hipérbola rectangular', () => {
    const hz = Math.random() < 0.5; let h, k, c; do { h = rnd(-4, 4); k = rnd(-4, 4); c = pick([2, 4, 6, -2, -4, -6]); } while (h === -4 && k === -1);
    const a2 = c * c / 2, F = hz ? [h + c, k] : [h, k + c];
    const co = hz ? [-2 * h, 2 * k, h * h - k * k - a2] : [2 * h, -2 * k, k * k - h * h - a2]; // coeficientes de x, y e independiente
    return {
      q: `Encuentra la ecuación general de la hipérbola rectangular (equilátera) con centro $C${pt([h, k])}$ y un foco en $F${pt(F)}$.`,
      r: { html: `$a^2=$ {0} &nbsp; $${hz ? 'x^2-y^2' : 'y^2-x^2'}+$ {1} $x+$ {2} $y+$ {3} $=0$`, sols: [[a2, ...co]] },
      h: 'Rectangular quiere decir $a=b$. Entonces $c^2=a^2+b^2=2a^2$.',
      s: [
        `El foco y el centro tienen la misma ${hz ? 'ordenada' : 'abscisa'}: eje transverso ${hz ? 'horizontal' : 'vertical'}, y $c=${Math.abs(c)}$.`,
        `Como $a=b$: $c^2=2a^2\\Rightarrow ${c * c}=2a^2\\Rightarrow a^2=b^2=${a2}$.`,
        `Ordinaria: $${eqH(h, k, a2, a2, hz)}$.`,
        `Multiplica por ${a2} y desarrolla: $${hz ? pol([[1, 'x^2'], [-1, 'y^2'], [co[0], 'x'], [co[1], 'y'], [co[2], '']]) : pol([[1, 'y^2'], [-1, 'x^2'], [co[0], 'x'], [co[1], 'y'], [co[2], '']])}=0$.`,
      ],
      g: hiGraf(h, k, a2, a2, hz), d: { h, k, a2, b2: a2, hz, F1: F, gen: (x, y) => (hz ? x * x - y * y : y * y - x * x) + co[0] * x + co[1] * y + co[2] },
    };
  });

  /* ---------- Revisión de respuestas ---------- */
  // Lee números como -3, 3/4, 0.75, 2√5 o raiz(10)/2. Devuelve NaN si no se entiende.
  function leer(txt) {
    const s = String(txt).toLowerCase().replace(/[−–]/g, '-').replace(/,/g, '.').replace(/raíz|raiz|sqrt|√/g, 'r').replace(/[·×]/g, '*').replace(/[\s°º]/g, '');
    if (!s || !/^[\d.r()+\-*/]+$/.test(s)) return NaN;
    let i = 0;
    function suma() { let v = prod(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], w = prod(); v = o === '+' ? v + w : v - w; } return v; }
    function prod() {
      let v = factor();
      for (;;) {
        if (s[i] === '*') { i++; v *= factor(); } else if (s[i] === '/') { i++; v /= factor(); } else if (s[i] === 'r' || s[i] === '(') v *= factor(); else return v;
      }
    }
    function factor() {
      if (s[i] === '-') { i++; return -factor(); }
      if (s[i] === '+') { i++; return factor(); }
      if (s[i] === 'r') { i++; return Math.sqrt(factor()); }
      if (s[i] === '(') { i++; const v = suma(); if (s[i] !== ')') return NaN; i++; return v; }
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) return NaN;
      i += m[0].length; return +m[0];
    }
    const v = suma();
    return i === s.length && isFinite(v) ? v : NaN;
  }
  const cerca = (a, b) => Math.abs(a - b) <= Math.max(0.011, Math.abs(b) * 0.002);
  // Compara lo escrito con las respuestas válidas y devuelve, casilla por casilla, si está bien.
  function revisar(r, vals) {
    let best = null;
    for (const sol of r.sols) {
      const ok = sol.map((v, i) => cerca(vals[i], v));
      (r.prop || []).forEach(g => { // ecuaciones que valen aunque estén multiplicadas por un número
        const j = g.find(i => Math.abs(sol[i]) > 1e-9), f = vals[j] / sol[j];
        const todo = isFinite(f) && Math.abs(f) > 1e-6 && g.every(i => Math.abs(vals[i] - f * sol[i]) <= Math.max(0.011, Math.abs(f * sol[i]) * 0.002));
        g.forEach(i => { ok[i] = todo; });
      });
      const n = ok.filter(Boolean).length;
      if (!best || n > best.n) best = { ok, n };
    }
    return best.ok;
  }

  /* ---------- Tarjetas ---------- */
  // Escribe las casillas y junta cada una con su letrero, para que no queden en renglones distintos.
  function campos(html) {
    return html.split(' &nbsp; ').map(g => {
      const p = g.split(/\{(\d)\}/); // texto, casilla, texto, casilla, …, texto
      let out = '', izq = p[0];
      for (let i = 1; i < p.length; i += 2) {
        let t = p[i + 1], der = '';
        if (i + 2 < p.length && t.startsWith(' , ')) { der = t.slice(3); t = ','; } else if (i + 2 < p.length && t.startsWith(' $-')) { der = t; t = ''; }
        out += `<span class="ex-u">${izq}<input type="text" class="ex-in" data-i="${p[i]}" aria-label="Respuesta ${+p[i] + 1}" autocomplete="off" autocapitalize="off" spellcheck="false">${t}</span> `;
        izq = der;
      }
      return `<span class="ex-g">${out || g}</span>`;
    }).join(' ');
  }
  let plots = [];
  function tarjeta(g, i, n, examen) {
    const el = document.createElement('article');
    el.className = 'ex-card';
    const st = { q: null, bien: null, plot: null };
    const nombre = TEMAS.find(t => t[0] === g.tema)[1];
    function nuevo() {
      if (st.plot) { st.plot._ro.disconnect(); plots.splice(plots.indexOf(st.plot), 1); st.plot = null; }
      const q = st.q = g.make(); st.bien = null;
      el.innerHTML = `<div class="ex-top"><span class="ex-tema">${nombre}</span><span>${i + 1} de ${n}</span></div>
        <h3>${g.t}</h3><div class="ex-q">${q.q}</div>
        <form class="ex-resp"><div class="ex-campos">${campos(q.r.html)}</div><button type="submit">Comprobar</button></form><div class="ex-fb" aria-live="polite"></div>
        <div class="row ex-bot"><button type="button" class="ghost" data-a="pista">💡 Pista</button><button type="button" class="ghost" data-a="sol">✅ Ver solución</button><button type="button" class="ghost" data-a="graf">📈 Ver en la gráfica</button><button type="button" class="ghost" data-a="otro">🎲 Otros números</button><a href="#${g.sec}">Repasar el tema</a></div>
        <div class="ex-pista tip" hidden></div><div class="ex-ver"><div class="ex-graf" hidden><canvas class="mini"></canvas></div><ol class="ex-sol" hidden></ol></div>`;
      if (examen) el.querySelectorAll('.ex-bot, .ex-resp button').forEach(b => { b.hidden = true; });
      renderMath(el);
      el.querySelector('form').onsubmit = (e) => { e.preventDefault(); calificar(false); };
      const box = (c) => el.querySelector(c), act = {
        pista() { const b = box('.ex-pista'); if (!b.innerHTML) { b.innerHTML = q.h; renderMath(b); } b.hidden = !b.hidden; },
        sol() { const b = box('.ex-sol'); if (!b.innerHTML) { b.innerHTML = q.s.map(s => `<li>${s}</li>`).join(''); renderMath(b); } b.hidden = !b.hidden; el.querySelector('[data-a=sol]').textContent = b.hidden ? '✅ Ver solución' : '✅ Ocultar solución'; },
        graf() {
          const b = box('.ex-graf'); b.hidden = !b.hidden;
          if (!b.hidden && !b.dataset.ok) { b.dataset.ok = 1; const P = new Plot(b.querySelector('canvas'), { range: 8, ticks: 8, draw: q.g.draw }); P.frame(q.g.pts); plots.push(P); st.plot = P; P.render(); }
        },
        otro() { nuevo(); el.querySelector('.ex-in').focus({ preventScroll: true }); },
      };
      el.querySelectorAll('[data-a]').forEach(b => { b.onclick = act[b.dataset.a]; });
    }
    function calificar(final) {
      const ins = [...el.querySelectorAll('.ex-in')], vals = ins.map(x => leer(x.value)), fb = el.querySelector('.ex-fb');
      const vacias = ins.filter(x => !x.value.trim()).length, raras = ins.filter((x, j) => x.value.trim() && isNaN(vals[j])).length;
      if (!final && (vacias || raras)) { fb.innerHTML = raras ? '✏️ No entendí un número. Escríbelo como 3/4, 0.75 o raiz(5).' : '✏️ Llena todas las casillas.'; return false; }
      const ok = revisar(st.q.r, vals);
      ins.forEach((x, j) => { x.classList.toggle('bien', ok[j]); x.classList.toggle('mal', !ok[j]); });
      st.bien = ok.every(Boolean);
      fb.innerHTML = st.bien ? '✅ <b>¡Correcto!</b>' : final ? '❌ Revisa la solución paso a paso.' : `❌ ${ok.some(Boolean) ? 'Vas bien: corrige lo que está en rojo.' : 'Todavía no.'} Si te atoras, abre la pista.`;
      return st.bien;
    }
    nuevo();
    return { el, g, calificar, abrir() { el.querySelectorAll('.ex-bot').forEach(b => { b.hidden = false; }); el.querySelector('[data-a=otro]').hidden = true; } };
  }

  /* ---------- Pantalla ---------- */
  function examen() {
    const box = $('exBox'), tabs = $('exTabs'), info = $('exInfo');
    let reloj = 0;
    const limpia = () => { plots.forEach(P => P._ro.disconnect()); plots = []; clearInterval(reloj); box.innerHTML = ''; info.innerHTML = ''; };
    const marca = (k) => tabs.querySelectorAll('button').forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    function tema(k) {
      limpia(); marca(k);
      const list = GENS.filter(g => g.tema === k);
      list.forEach((g, i) => box.appendChild(tarjeta(g, i, list.length, false).el));
    }
    function simulacro() {
      limpia(); marca('sim');
      const temas = shuffle(TEMAS.map(t => t[0])).slice(0, 5), orden = TEMAS.map(t => t[0]).filter(k => temas.includes(k));
      const cards = orden.map((k, i) => tarjeta(pick(GENS.filter(g => g.tema === k)), i, 5, true));
      cards.forEach(c => box.appendChild(c.el));
      const t0 = Date.now(), min = () => { const s = Math.floor((Date.now() - t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      info.innerHTML = '<div class="ex-sim"><div><b>Simulacro de 5 ejercicios.</b> Resuélvelos en tu cuaderno, sin pistas, y escribe tus resultados.</div><span class="ex-reloj">0:00</span></div>';
      reloj = setInterval(() => { info.querySelector('.ex-reloj').textContent = min(); }, 1000);
      const fin = document.createElement('div'); fin.className = 'row ex-fin';
      fin.innerHTML = '<button type="button">Calificar simulacro</button>';
      box.appendChild(fin);
      fin.querySelector('button').onclick = () => {
        clearInterval(reloj);
        const mal = cards.filter(c => !c.calificar(true)), n = 5 - mal.length;
        cards.forEach(c => c.abrir());
        info.innerHTML = `<div class="ex-sim"><div><span class="verdict">${n} de 5</span> en ${min()} minutos. ${n === 5 ? '¡Perfecto! 🎉' : `Repasa: ${[...new Map(mal.map(c => [c.g.sec, TEMAS.find(t => t[0] === c.g.tema)[1]])).entries()].map(([s, t]) => `<a href="#${s}">${t}</a>`).join(', ')}.`}</div></div>`;
        fin.innerHTML = '<button type="button">Otro simulacro</button>';
        fin.querySelector('button').onclick = () => { simulacro(); $('examen').scrollIntoView(); };
        info.scrollIntoView({ block: 'center' });
      };
    }
    tabs.innerHTML = TEMAS.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('') + '<button type="button" data-k="sim" class="sim">📝 Simulacro</button>';
    tabs.querySelectorAll('button').forEach(b => { b.onclick = () => b.dataset.k === 'sim' ? simulacro() : tema(b.dataset.k); });
    tema('ang');
  }

  GA.EXAMEN = { GENS, leer, revisar };
  boot.push(examen);
})();
