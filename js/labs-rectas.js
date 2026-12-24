/* Laboratorios de puntos y rectas: plano, distancia, división, pendiente, ángulo entre rectas, polígonos,
   la recta y sus formas, distancia punto–recta, bisectrices y triángulos. */
(function () {
  'use strict';
  const { $, fmt, nice, num, raiz, raizTex, tex, poly, enteros, general, rows, slider, deg, rad, ease, animate, playButton, rnd, gcd, LABS, boot } = GA;
  const C = window.PC;
  const labOf = (id) => $(id).closest('.lab');

  // Fracción exacta aunque el denominador sea grande (los puntos se mueven de 0.5 en 0.5).
  const frac = (v) => num(v, 400);
  const par = (v) => v < 0 ? `(${frac(v)})` : frac(v); // negativo entre paréntesis
  // Recta [A, B, C] que pasa por dos puntos, con coeficientes enteros.
  function lineOf(P, Q) {
    const a = Q.y - P.y, b = P.x - Q.x, c = -(a * P.x + b * P.y);
    return enteros([a, b, c]) || [a, b, c];
  }
  // Signo del radical al pasar a la forma normal: contrario al de C; si C = 0, el de B; si B = C = 0, el de A.
  const signoNormal = ([a, b, c]) => c !== 0 ? -Math.sign(c) : b !== 0 ? Math.sign(b) : Math.sign(a);

  /* ---------- 01. Plano cartesiano ---------- */
  function labPlano() {
    const pts = [];
    let anim = 1, stopAnim = null, token = 0;
    const game = { on: false, done: false, target: null, round: 0, score: 0, last: null, reveal: false, ok: false };
    const btn = $('b-plano-reto');

    function arrows(P, x, y, q) {
      const a = Math.min(1, q * 2), b = Math.max(0, q * 2 - 1);
      if (Math.abs(x) > 1e-9) {
        P.arrow(0, 0, x * a, 0, C.gold, 3);
        P.text(`${x > 0 ? '→' : '←'} x = ${fmt(x)}`, x * a / 2, 0, C.gold, 0, y >= 0 ? 20 : -10, null, 'center');
      }
      if (b > 0 && Math.abs(y) > 1e-9) {
        P.arrow(x, 0, x, y * b, C.green, 3);
        P.text(`${y > 0 ? '↑' : '↓'} y = ${fmt(y)}`, x, y * b / 2, C.green, x >= 0 ? 10 : -10, 4, null, x >= 0 ? 'left' : 'right');
      }
    }

    const p = new Plot($('c-plano'), {
      range: 8,
      draw(P) {
        ['I', 'II', 'III', 'IV'].forEach((q, i) => {
          const sx = i === 0 || i === 3 ? 1 : -1, sy = i < 2 ? 1 : -1;
          P.text(q, sx * 6, sy * 6.6, '#c9c2b0', 0, 8, 'bold 26px Georgia, serif', 'center');
        });
        if (game.on) {
          if (game.reveal && game.target) {
            arrows(P, game.target[0], game.target[1], anim);
            if (!game.ok) P.point(game.last[0], game.last[1], C.red, `tu clic (${game.last[0]}, ${game.last[1]})`);
            if (anim >= 1) P.point(game.target[0], game.target[1], C.green, `(${game.target[0]}, ${game.target[1]})${game.ok ? ' ✓' : ''}`);
          }
          return;
        }
        pts.forEach(([x, y], i) => {
          const last = i === pts.length - 1;
          if (last) arrows(P, x, y, anim);
          else {
            P.segment(x, 0, x, y, C.grey, 1, [4, 4]);
            P.segment(0, y, x, y, C.grey, 1, [4, 4]);
          }
          if (!last || anim >= 1) P.point(x, y, C.red, `P${i + 1}(${fmt(x)}, ${fmt(y)})`);
        });
      },
      onClick(x, y) {
        if (game.on) { guess(x, y); return; }
        x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
        pts.push([x, y]); if (pts.length > 8) pts.shift();
        runArrows();
        out();
      }
    });

    function runArrows() {
      if (stopAnim) stopAnim();
      anim = 0;
      stopAnim = animate(1000, (q) => { anim = q; p.render(); });
    }

    function quad(x, y) {
      if (x === 0 && y === 0) return 'el origen';
      if (x === 0) return 'el eje Y';
      if (y === 0) return 'el eje X';
      return 'el cuadrante ' + (x > 0 ? (y > 0 ? 'I' : 'IV') : (y > 0 ? 'II' : 'III'));
    }

    function out() {
      const o = $('o-plano');
      if (game.on) {
        if (game.done) {
          o.innerHTML = `<div class="big">Resultado: ${game.score} de 5</div><div>${game.score === 5 ? '¡Perfecto! Ya dominas el plano cartesiano. 🎉' : 'Recuerda: primero te mueves en x (izquierda o derecha) y luego en y (arriba o abajo).'}</div>`;
          return;
        }
        const ronda = Math.min(game.round + (game.reveal ? 0 : 1), 5);
        o.innerHTML = `<div class="k">Ronda ${ronda} de 5 · Aciertos: ${game.score}</div>
          <div class="big">Haz clic en el punto ${tex(`(${game.target[0]},\\,${game.target[1]})`)}</div>` +
          (game.reveal ? `<div>${game.ok ? '✅ ¡Correcto!' : `❌ Hiciste clic en (${game.last[0]}, ${game.last[1]}). Mira las flechas: primero ${fmt(game.target[0])} en x y luego ${fmt(game.target[1])} en y.`}</div>` : '');
        return;
      }
      o.innerHTML = pts.length ? pts.map(([x, y], i) =>
        `<div>${tex(`P_{${i + 1}}(\\oro{${fmt(x)}},\\,\\verde{${fmt(y)}})`)} está en <b>${quad(x, y)}</b>. Distancia al origen: ${tex(nice(Math.hypot(x, y)))}</div>`).join('')
        : 'Haz clic en el plano: verás cómo se llega al punto, primero en <b style="color:#b7791f">x</b> y después en <b style="color:#2f7d4f">y</b>.';
    }

    function newTarget() {
      let t;
      do { t = [rnd(-7, 7), rnd(-7, 7)]; } while ((t[0] === 0 && t[1] === 0) || (game.target && t[0] === game.target[0] && t[1] === game.target[1]));
      game.target = t; game.last = null; game.reveal = false;
      out(); p.render();
    }
    function guess(x, y) {
      if (game.done || game.reveal) return;
      const g = [Math.round(x), Math.round(y)];
      game.last = g; game.reveal = true; game.round++;
      game.ok = g[0] === game.target[0] && g[1] === game.target[1];
      if (game.ok) game.score++;
      out(); runArrows();
      const my = ++token;
      setTimeout(() => {
        if (!game.on || my !== token) return;
        if (game.round >= 5) { game.done = true; btn.textContent = '🎯 Jugar otra vez'; out(); p.render(); }
        else newTarget();
      }, game.ok ? 1500 : 3000);
    }
    btn.onclick = () => {
      if (!game.on || game.done) {
        Object.assign(game, { on: true, done: false, round: 0, score: 0, target: null });
        btn.textContent = 'Salir del reto';
        newTarget();
      } else {
        game.on = false; token++;
        btn.textContent = '🎯 Reto: ubica puntos';
        out(); p.render();
      }
    };
    $('b-plano-clear').onclick = () => { pts.length = 0; p.render(); out(); };
    out(); p.render();
  }

  /* ---------- 02. Distancia y punto medio ---------- */
  // Cuadrado construido sobre el lado pq, del lado contrario al punto `third`.
  function sqCorners(p, q, third) {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
    if (L < 1e-9) return null;
    let nx = -dy / L, ny = dx / L;
    if ((third[0] - p[0]) * nx + (third[1] - p[1]) * ny > 0) { nx = -nx; ny = -ny; }
    return { L, dx, dy, nx, ny, q2: [q[0] + nx * L, q[1] + ny * L], p2: [p[0] + nx * L, p[1] + ny * L] };
  }
  function square(P, p, q, third, color, name) {
    const s = sqCorners(p, q, third);
    if (!s) return;
    const { L, dx, dy, nx, ny, q2, p2 } = s;
    P.polygon([p, q, q2, p2], color, color + '1c', 1.5);
    const n = Math.round(L);
    if (Math.abs(L - n) < 1e-6 && n > 1 && n <= 12) { // cuadrícula para contar el área
      for (let i = 1; i < n; i++) {
        const f = i / n;
        P.segment(p[0] + dx * f, p[1] + dy * f, p2[0] + dx * f, p2[1] + dy * f, color + '50', 1);
        P.segment(p[0] + nx * L * f, p[1] + ny * L * f, q[0] + nx * L * f, q[1] + ny * L * f, color + '50', 1);
      }
    }
    P.text(`${name} = ${fmt(L * L, 2)}`, (p[0] + q2[0]) / 2, (p[1] + q2[1]) / 2, color, 0, 5, '700 13px Inter, sans-serif', 'center');
  }

  function labDist() {
    let A, B;
    const ksq = $('k-dist-sq');
    const p = new Plot($('c-dist'), {
      range: 8,
      draw(P) {
        const R = [B.x, A.y];
        if (ksq.checked) {
          square(P, [A.x, A.y], R, [B.x, B.y], C.gold, 'Δx²');
          square(P, R, [B.x, B.y], [A.x, A.y], C.green, 'Δy²');
          square(P, [A.x, A.y], [B.x, B.y], R, C.blue, 'd²');
        }
        P.segment(A.x, A.y, B.x, A.y, C.gold, 3.5);
        P.segment(B.x, A.y, B.x, B.y, C.green, 3.5);
        P.segment(A.x, A.y, B.x, B.y, C.blue, 3.5);
        if (Math.abs(B.x - A.x) > 1e-9 && Math.abs(B.y - A.y) > 1e-9) P.rightAngle(R, [Math.sign(A.x - B.x), 0], [0, Math.sign(B.y - A.y)], C.ink);
        const up = Math.sign(B.y - A.y) || 1, left = Math.sign(A.x - B.x) || 1;
        P.text('Δx = ' + fmt(B.x - A.x), (A.x + B.x) / 2, A.y, C.gold, 0, up > 0 ? -8 : 18, '700 12.5px Inter, sans-serif', 'center');
        // un poco más cerca del ángulo recto, donde el triángulo es más ancho (y lejos de M)
        P.text('Δy = ' + fmt(B.y - A.y), B.x, A.y + (B.y - A.y) * 0.3, C.green, left > 0 ? 8 : -8, 4, '700 12.5px Inter, sans-serif', left > 0 ? 'left' : 'right');
        P.point((A.x + B.x) / 2, (A.y + B.y) / 2, C.purple, 'M');
      },
      onChange: out
    });
    A = p.addPoint('A', -2, -1, C.red); B = p.addPoint('B', 2, 2, C.blue);
    function out() {
      const dx = B.x - A.x, dy = B.y - A.y;
      $('o-dist').innerHTML = rows([
        ['Puntos', `A(${fmt(A.x)},${fmt(A.y)}),\\; B(${fmt(B.x)},${fmt(B.y)})`],
        ['Distancia', `\\azul{d}=\\sqrt{(\\oro{${fmt(dx)}})^2+(\\verde{${fmt(dy)}})^2}=\\sqrt{${fmt(dx * dx + dy * dy)}}=${nice(Math.hypot(dx, dy))}`],
        ['Punto medio', `\\morado{M}\\left(${nice((A.x + B.x) / 2)},\\;${nice((A.y + B.y) / 2)}\\right)`],
      ]) + (ksq.checked ? `<div class="hint">El cuadrado azul tiene la misma área que los otros dos juntos: ${tex(`\\oro{${fmt(dx * dx)}}+\\verde{${fmt(dy * dy)}}=\\azul{${fmt(dx * dx + dy * dy)}}`)}. ¡Eso es el teorema de Pitágoras!</div>` : '');
    }
    ksq.addEventListener('change', () => { out(); p.render(); });
    LABS.dist = {
      el: labOf('c-dist'),
      load(d) {
        [A.x, A.y] = d.A; [B.x, B.y] = d.B;
        const a = d.A, b = d.B, R = [b[0], a[1]], pts = [a, b];
        if (ksq.checked) [[a, R, b], [R, b, a], [a, b, R]].forEach(([u, v, w]) => { const s = sqCorners(u, v, w); if (s) pts.push(s.p2, s.q2); });
        p.fit(...pts); out(); p.render();
      }
    };
    out(); p.render();
  }

  /* ---------- 03. División de un segmento ---------- */
  function labDiv() {
    let A, B;
    const r = slider('s-div-r', (v) => v.toFixed(1));
    const frac = () => { const n = Math.round(r.v * 10), g = gcd(n, 10) || 1; return [n / g, 10 / g]; };
    const pos = () => { const k = r.v; return [(A.x + k * B.x) / (1 + k), (A.y + k * B.y) / (1 + k)]; };
    const p = new Plot($('c-div'), {
      range: 10,
      draw(P) {
        P.lineThrough(A.x, A.y, B.x, B.y, '#c7cfdc', 1, [4, 4]);
        const k = r.v;
        if (Math.abs(1 + k) < 1e-6) { P.segment(A.x, A.y, B.x, B.y, C.blue, 3); return; }
        const [x, y] = pos();
        if (k > 0) {
          P.segment(A.x, A.y, x, y, C.purple, 5);
          P.segment(x, y, B.x, B.y, C.gold, 5);
          const [m, n] = frac(), L = Math.hypot(B.x - A.x, B.y - A.y);
          if (m + n <= 12 && L > 0) {
            const nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, h = 7 / P.scale;
            for (let i = 1; i < m + n; i++) {
              const f = i / (m + n), cx = A.x + (B.x - A.x) * f, cy = A.y + (B.y - A.y) * f;
              P.segment(cx - nx * h, cy - ny * h, cx + nx * h, cy + ny * h, C.ink, 1.5);
            }
          }
        } else {
          P.segment(A.x, A.y, B.x, B.y, C.blue, 3);
          P.segment(A.x, A.y, x, y, C.purple, 2.5, [7, 4]);
        }
        P.point(x, y, C.ink, 'P');
      },
      onChange: out
    });
    A = p.addPoint('P₁', -4, -2, C.purple); B = p.addPoint('P₂', 4, 3, C.gold);
    r.on(() => { out(); p.render(); });
    function out() {
      const k = r.v;
      if (Math.abs(1 + k) < 1e-6) { $('o-div').innerHTML = `Con ${tex('r=-1')} el punto no existe (se iría al infinito).`; return; }
      const [x, y] = pos();
      let html = rows([
        ['x', `\\frac{${fmt(A.x)}+(${fmt(k)})(${fmt(B.x)})}{1+(${fmt(k)})}=${fmt(x)}`],
        ['y', `\\frac{${fmt(A.y)}+(${fmt(k)})(${fmt(B.y)})}{1+(${fmt(k)})}=${fmt(y)}`],
      ]);
      if (k > 0) {
        const [m, n] = frac();
        html += `<div><b>División interna</b>: ${tex(`r=${fmt(k)}=\\frac{${m}}{${n}}`)}, así que ${tex(`\\morado{P_1P}:\\oro{PP_2}=${m}:${n}`)}</div>`;
        if (m + n <= 12) {
          html += `<div class="ratio" aria-hidden="true">${'<i class="a"></i>'.repeat(m)}${'<i class="b"></i>'.repeat(n)}</div>
            <div class="hint">El segmento se parte en ${m + n} pedazos iguales: ${m} antes de P y ${n} después.</div>`;
        }
      } else if (k === 0) {
        html += '<div><b>Con r = 0, P coincide con P₁.</b></div>';
      } else {
        html += '<div><b>División externa</b>: con r negativo, P queda <b>fuera</b> del segmento, sobre la misma recta.</div>';
      }
      $('o-div').innerHTML = html;
    }
    LABS.div = { el: labOf('c-div'), load(d) { [A.x, A.y] = d.P1; [B.x, B.y] = d.P2; r.v = d.r; p.focus([d.P1, d.P2], 6); out(); p.render(); } };
    out(); p.render();
  }

  /* ---------- 04. Pendiente ---------- */
  function labPend() {
    let A, B;
    const kesc = $('k-pend-esc');
    const p = new Plot($('c-pend'), {
      range: 8,
      draw(P) {
        if (A.x === B.x && A.y === B.y) return;
        P.lineThrough(A.x, A.y, B.x, B.y, C.blue, 2.5);
        const dx = B.x - A.x, dy = B.y - A.y;
        let th = Math.atan2(dy, dx); if (th < 0) th += Math.PI; if (th >= Math.PI - 1e-9) th = 0;
        if (Math.abs(dy) > 1e-9 && Math.abs(dx) > 1e-9) {
          const m = dy / dx, x0 = A.x - A.y / m;
          P.arc(x0, 0, 30, 0, th, C.red, 2);
          P.text('θ = ' + fmt(deg(th), 1) + '°', x0, 0, C.red, 34, -6);
        }
        if (kesc.checked && Math.abs(dx) > 1e-9) {
          const m = dy / dx, L = A.x < B.x ? A : B;
          const n = Math.min(12, Math.floor(Math.abs(dx) + 1e-9));
          for (let i = 0; i < n; i++) {
            const x = L.x + i, y = L.y + m * i;
            P.segment(x, y, x + 1, y, C.gold, 3);
            P.segment(x + 1, y, x + 1, y + m, C.green, 3);
          }
          if (n > 0) {
            P.text('1', L.x + 0.5, L.y, C.gold, 0, m >= 0 ? 16 : -8, '700 13px Inter, sans-serif', 'center');
            P.text('m = ' + fmt(m, 2), L.x + 1, L.y + m / 2, C.green, 8, 4, '700 13px Inter, sans-serif');
          }
        } else {
          P.segment(A.x, A.y, B.x, A.y, C.gold, 2, [5, 4]);
          P.segment(B.x, A.y, B.x, B.y, C.green, 2, [5, 4]);
        }
      },
      onChange: out
    });
    A = p.addPoint('A', -3, -2, C.red); B = p.addPoint('B', 3, 2, C.red);
    function out() {
      const dx = B.x - A.x, dy = B.y - A.y;
      if (Math.abs(dx) < 1e-9) { $('o-pend').innerHTML = rows([['Pendiente', 'm\\ \\text{no definida (recta vertical)}'], ['Ángulo', '\\theta=90^\\circ']]); return; }
      const m = dy / dx; let th = deg(Math.atan(m)); if (th < 0) th += 180;
      $('o-pend').innerHTML = rows([
        ['Pendiente', `m=\\frac{\\verde{\\Delta y}}{\\oro{\\Delta x}}=\\frac{\\verde{${fmt(dy)}}}{\\oro{${fmt(dx)}}}=${nice(m)}`],
        ['Ángulo', `\\theta=${m < 0 ? '180^\\circ+' : ''}\\arctan(${fmt(m)})=${fmt(th, 2)}^\\circ`],
      ]) + `<div><b>${m > 0 ? 'Creciente: sube' : m < 0 ? 'Decreciente: baja' : 'Horizontal: ni sube ni baja'}</b>${m !== 0 ? ` ${fmt(Math.abs(m), 2)} por cada 1 que avanzas a la derecha.` : '.'}</div>`;
    }
    kesc.addEventListener('change', () => p.render());
    out(); p.render();
  }

  /* ---------- La recta (todas sus formas) ---------- */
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
    A = p.addPoint('A', -2, 4, C.red); B = p.addPoint('B', 4, 1, C.red);
    function out() {
      let Ag = A.y - B.y, Bg = B.x - A.x, Cg = A.x * B.y - B.x * A.y;
      if (Math.abs(Ag) < 1e-9 && Math.abs(Bg) < 1e-9) { $('o-recta').textContent = 'Los puntos coinciden.'; return; }
      if (Ag < 0 || (Ag === 0 && Bg < 0)) { Ag = -Ag; Bg = -Bg; Cg = -Cg; }
      if ([Ag, Bg, Cg].every(v => Math.abs(v - Math.round(v)) < 1e-9)) {
        const d = gcd(gcd(Math.round(Ag), Math.round(Bg)), Math.round(Cg)) || 1;
        Ag /= d; Bg /= d; Cg /= d;
      }
      const list = [];
      if (Math.abs(Bg) < 1e-9) {
        list.push(['Pendiente', 'm\\ \\text{no definida}'], ['Ecuación', `x=${nice(A.x)}`]);
      } else {
        const m = -Ag / Bg, b = -Cg / Bg;
        const mx = m === 0 ? '' : `\\rojo{${Math.abs(m) === 1 ? (m < 0 ? '-' : '') : frac(m)}}x`;
        list.push(
          ['Pendiente', `\\rojo{m}=${frac(m)}`],
          ['Punto–pendiente (con A)', `y${A.y >= 0 ? '-' : '+'}${frac(Math.abs(A.y))}=\\rojo{${frac(m)}}\\left(x${A.x >= 0 ? '-' : '+'}${frac(Math.abs(A.x))}\\right)`],
          ['Cartesiana (con A y B)', `y${A.y >= 0 ? '-' : '+'}${frac(Math.abs(A.y))}=\\frac{${frac(B.y)}-${par(A.y)}}{${frac(B.x)}-${par(A.x)}}\\left(x${A.x >= 0 ? '-' : '+'}${frac(Math.abs(A.x))}\\right)`],
          ['Ordinaria (pendiente–ordenada)', `y=${mx}${Math.abs(b) < 1e-9 ? (mx ? '' : '0') : `${mx ? (b < 0 ? '-' : '+') : (b < 0 ? '-' : '')}\\verde{${frac(Math.abs(b))}}`}`]
        );
        if (Math.abs(Ag) > 1e-9 && Math.abs(Cg) > 1e-9) list.push(['Simétrica', `\\frac{x}{\\oro{${frac(-Cg / Ag)}}}+\\frac{y}{\\verde{${frac(-Cg / Bg)}}}=1`]);
        else if (Math.abs(Ag) > 1e-9) list.push(['Simétrica', '\\text{no tiene: pasa por el origen}']);
      }
      list.push(['General', poly([[Ag, 'x'], [Bg, 'y'], [Cg, '']]) + '=0']);
      const n = Math.hypot(Ag, Bg) * signoNormal([Ag, Bg, Cg]);
      const om = deg(Math.atan2(Bg / n, Ag / n));
      list.push(['Normal', poly([[Ag / n, 'x'], [Bg / n, 'y'], [Cg / n, '']]) + '=0'], ['', `\\omega=${fmt(om < 0 ? om + 360 : om, 2)}^\\circ,\\quad p=${fmt(Math.abs(Cg / n))}`]);
      $('o-recta').innerHTML = rows(list);
    }
    LABS.recta = { el: labOf('c-recta'), load(d) { [A.x, A.y] = d.A; [B.x, B.y] = d.B; p.focus([d.A, d.B], 6); out(); p.render(); } };
    out(); p.render();
  }

  /* ---------- y = mx + b ---------- */
  function labMB() {
    const m = slider('s-mb-m', (v) => fmt(v, 2)), b = slider('s-mb-b'), kr = $('k-mb-rastro');
    const trail = [];
    const p = new Plot($('c-mb'), {
      range: 8,
      draw(P) {
        if (kr.checked) trail.forEach(([mm, bb]) => P.fn(x => mm * x + bb, '#2a5d9f40', 1.5));
        P.fn(x => m.v * x + b.v, C.blue, 3);
        P.segment(0, b.v, 1, b.v, C.gold, 3.5);
        P.segment(1, b.v, 1, b.v + m.v, C.red, 3.5);
        P.text('1', 0.5, b.v, C.gold, 0, m.v >= 0 ? 17 : -9, '700 13px Inter, sans-serif', 'center');
        if (Math.abs(m.v) > 1e-9) P.text(`m = ${fmt(m.v, 2)}`, 1, b.v + m.v / 2, C.red, 9, 4, '700 13px Inter, sans-serif');
        if (Math.abs(m.v) > 1e-9) P.point(-b.v / m.v, 0, C.teal, '');
        P.point(0, b.v, C.green, '', true);
        P.text(`b = ${fmt(b.v)}`, 0, b.v, C.green, -12, m.v < 0 ? 18 : -8, '700 13px Inter, sans-serif', 'right');
      }
    });
    function out() {
      const mm = m.v, bb = b.v;
      $('o-mb').innerHTML = `<div class="eq-big">${tex(`y=\\rojo{${fmt(mm, 2)}}\\,x ${bb < 0 ? '-' : '+'} \\verde{${fmt(Math.abs(bb))}}`, true)}</div>
        <div>• ${tex('\\verde{b}')}: la recta corta al eje Y en ${tex(`\\verde{(0,\\,${fmt(bb)})}`)}.</div>
        <div>• ${tex('\\rojo{m}')}: ${mm > 0 ? `por cada 1 a la derecha, <b>sube</b> ${fmt(mm, 2)}.` : mm < 0 ? `por cada 1 a la derecha, <b>baja</b> ${fmt(-mm, 2)}.` : 'es <b>horizontal</b>: no sube ni baja.'}</div>
        ${Math.abs(mm) > 1e-9 ? `<div>• Corta al eje X en ${tex(`(${fmt(-bb / mm)},\\,0)`)}.</div>` : ''}`;
    }
    const upd = () => { out(); p.render(); };
    [m, b].forEach(s => { s.on(upd); s.el.addEventListener('change', () => { trail.push([m.v, b.v]); if (trail.length > 15) trail.shift(); }); });
    kr.addEventListener('change', () => { trail.length = 0; trail.push([m.v, b.v]); p.render(); });
    $('b-mb-clear').onclick = () => { trail.length = 0; p.render(); };
    upd();
  }

  /* ---------- Paralelas, perpendiculares e intersección ---------- */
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
        P.lineLabel('ℓ₁', 0, b1.v, 1, m1.v, C.blue);
        P.lineLabel('ℓ₂', 0, b2.v, -1, -m2.v, C.red);
      }
    });
    function out() {
      const list = [['$\\azul{\\ell_1}$', `y=${poly([[m1.v, 'x'], [b1.v, '']])}`], ['$\\rojo{\\ell_2}$', `y=${poly([[m2.v, 'x'], [b2.v, '']])}`]];
      let rel;
      if (Math.abs(m1.v - m2.v) < 1e-9) {
        rel = Math.abs(b1.v - b2.v) < 1e-9 ? 'Coincidentes (son la misma recta)' : 'Paralelas: misma pendiente, nunca se cortan';
        if (rel.startsWith('Par')) list.push(['Distancia', `d=\\frac{|${fmt(b2.v)}-(${fmt(b1.v)})|}{\\sqrt{1+${fmt(m1.v)}^2}}=${fmt(Math.abs(b2.v - b1.v) / Math.sqrt(1 + m1.v ** 2))}`]);
      } else {
        const x = (b2.v - b1.v) / (m1.v - m2.v), y = m1.v * x + b1.v;
        list.push(['Intersección', `\\morado{I}(${fmt(x)},\\,${fmt(y)})`]);
        const den = 1 + m1.v * m2.v;
        if (Math.abs(den) < 1e-9) { rel = 'Perpendiculares: m₁·m₂ = −1'; list.push(['Ángulo', '90^\\circ']); }
        else {
          let a = deg(Math.atan((m2.v - m1.v) / den)); if (a < 0) a += 180;
          list.push(['Ángulo de ℓ₁ a ℓ₂', `\\alpha=\\arctan\\frac{${fmt(m2.v)}-(${fmt(m1.v)})}{1+(${fmt(m2.v)})(${fmt(m1.v)})}=${fmt(a, 2)}^\\circ`]);
          rel = 'Oblicuas: se cortan sin formar ángulo recto';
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
      const mm = ok.reduce((best, v) => Math.abs(v - m1.v) < Math.abs(best - m1.v) ? v : best, 1);
      m1.v = mm; m2.v = -1 / mm; upd();
    };
    LABS.rel = { el: labOf('c-rel'), load(d) { m1.v = d.m1; b1.v = d.b1; m2.v = d.m2; b2.v = d.b2; upd(); } };
    upd();
  }

  /* ---------- Forma normal de la recta ---------- */
  function labNorm() {
    const w = slider('s-norm-w', v => fmt(v, 2) + '°'), pp = slider('s-norm-p', v => fmt(v, 2));
    let ex = null; // valores exactos cuando la recta viene de su ecuación general
    const cur = () => ex || { w: rad(w.v), p: pp.v };
    const plot = new Plot($('c-norm'), {
      range: 8,
      draw(P) {
        const { w: om, p } = cur(), c = Math.cos(om), s = Math.sin(om);
        P.lineABC(c, s, -p, C.blue, 3);
        P.lineLabel('ℓ', c * p, s * p, -s, c, C.blue);
        if (p > 1e-9) {
          const N = [p * c, p * s];
          P.segment(0, 0, N[0], 0, C.gold, 2, [5, 4]); P.segment(N[0], 0, N[0], N[1], C.green, 2, [5, 4]);
          P.segment(0, 0, N[0], N[1], C.red, 3.5);
          P.rightAngle(N, [-c, -s], [-s, c], C.ink);
          P.text('p = ' + fmt(p, 2), N[0] / 2, N[1] / 2, C.red, -s * 20, -c * 20 + 4, '700 13px Inter, sans-serif', 'center');
          P.point(N[0], N[1], C.red, 'N');
        } else P.segment(0, 0, 3 * c, 3 * s, C.red, 2, [6, 4]);
        P.arcArrow(0, 0, 32, 0, om, C.purple, 2);
        P.text('ω', 0, 0, C.purple, 46 * Math.cos(om / 2), -46 * Math.sin(om / 2) + 4, '700 14px Inter, sans-serif', 'center');
      }
    });
    function out() {
      const { w: om, p } = cur(), c = Math.cos(om), s = Math.sin(om), g = fmt(deg(om), 2);
      $('o-norm').innerHTML = rows([
        ['Forma normal', `x\\cos ${g}^\\circ+y\\sin ${g}^\\circ-${fmt(p, 3)}=0`],
        ['Con números', poly([[c, 'x'], [s, 'y'], [-p, '']]) + '=0'],
        ['Pie de la perpendicular', `N(\\oro{p\\cos\\omega},\\,\\verde{p\\sin\\omega})=(${fmt(p * c, 2)},\\,${fmt(p * s, 2)})`],
      ]) + '<div class="hint">p es lo que mide el camino más corto del origen a la recta; ω es hacia dónde apunta ese camino.</div>';
    }
    const upd = () => { out(); plot.render(); };
    [w, pp].forEach(sl => sl.on(() => { ex = null; $('o-norm-calc').innerHTML = ''; upd(); }));
    function convertir() {
      const A = +$('i-norm-A').value || 0, B = +$('i-norm-B').value || 0, Cc = +$('i-norm-C').value || 0, box = $('o-norm-calc');
      if (!A && !B) { box.textContent = 'A y B no pueden ser ambos 0.'; return; }
      const sg = signoNormal([A, B, Cc]), n2 = A * A + B * B, n = Math.sqrt(n2) * sg, c = A / n, s = B / n, p = -Cc / n + 0;
      let om = Math.atan2(s, c); if (om < -1e-12) om += 2 * Math.PI; if (om < 0) om = 0;
      const R = raizTex(n2) || fmt(Math.sqrt(n2)), sig = sg < 0 ? '-' : '';
      const why = Cc !== 0 ? `C = ${fmt(Cc)} es ${Cc > 0 ? 'positivo' : 'negativo'}, así que el radical lleva el signo contrario: ${sg > 0 ? '+' : '−'}.`
        : B !== 0 ? `C = 0, así que el radical lleva el mismo signo que B: ${sg > 0 ? '+' : '−'}.` : `B = C = 0, así que el radical lleva el mismo signo que A: ${sg > 0 ? '+' : '−'}.`;
      box.innerHTML = rows([
        ['Ecuación', poly([[A, 'x'], [B, 'y'], [Cc, '']]) + '=0'],
        ['1. Radical', `\\sqrt{A^2+B^2}=\\sqrt{${fmt(A * A)}+${fmt(B * B)}}=${raiz(n2)}`],
      ]) + `<div><span class="k">2. Signo:</span> ${why}</div>` + rows([
        ['3. Divide todo', `\\cos\\omega=\\frac{${fmt(A)}}{${sig}${R}}=${fmt(c)},\\quad \\sin\\omega=\\frac{${fmt(B)}}{${sig}${R}}=${fmt(s)}`],
        ['4. Distancia al origen', `\\rojo{p}=\\frac{${fmt(Math.abs(Cc))}}{${R}}=\\rojo{${fmt(p)}}`],
        ['5. Ángulo', `\\morado{\\omega=${fmt(deg(om), 2)}^\\circ}\\ \\text{(${s === 0 || c === 0 ? 'sobre un eje' : `cuadrante ${c > 0 ? (s > 0 ? 'I' : 'IV') : (s > 0 ? 'II' : 'III')}`})}`],
      ]);
      ex = { w: om, p }; w.v = deg(om); w.show(deg(om)); pp.v = p; pp.show(p);
      plot.range = plot.range0; plot._resize();
      if (p > 0) plot.fit([p * c * 1.25, p * s * 1.25]);
      upd();
    }
    $('b-norm').onclick = convertir;
    LABS.norm = { el: labOf('c-norm'), load(d) { ['A', 'B', 'C'].forEach(k => { $('i-norm-' + k).value = d[k]; }); convertir(); } };
    upd();
  }

  /* ---------- Distancia punto–recta ---------- */
  function labDpr() {
    const sA = slider('s-dpr-A'), sB = slider('s-dpr-B'), sC = slider('s-dpr-C'), kOtros = $('k-dpr-otros');
    let P0;
    const foot = () => {
      const A = sA.v, B = sB.v, t = (A * P0.x + B * P0.y + sC.v) / (A * A + B * B);
      return [P0.x - A * t, P0.y - B * t];
    };
    const p = new Plot($('c-dpr'), {
      range: 8,
      draw(P) {
        const A = sA.v, B = sB.v;
        if (A === 0 && B === 0) return;
        P.lineABC(A, B, sC.v, C.blue, 2.5);
        const [fx, fy] = foot(), L = Math.hypot(A, B), ux = -B / L, uy = A / L;
        if (kOtros.checked) {
          [-3.5, -1.8, 1.8, 3.5].forEach(s => {
            const qx = fx + ux * s, qy = fy + uy * s;
            P.segment(P0.x, P0.y, qx, qy, C.grey, 1.5, [4, 4]);
            P.text(fmt(Math.hypot(P0.x - qx, P0.y - qy), 2), qx, qy, C.grey, 4, 14, '12px Inter, sans-serif');
          });
        }
        const d = Math.hypot(P0.x - fx, P0.y - fy);
        P.segment(P0.x, P0.y, fx, fy, C.red, 3);
        if (d > 1e-6) {
          P.rightAngle([fx, fy], [ux, uy], [(P0.x - fx) / d, (P0.y - fy) / d], C.ink);
          P.text('d = ' + fmt(d, 2), (P0.x + fx) / 2, (P0.y + fy) / 2, C.red, 8, 0, '700 13px Inter, sans-serif');
        }
        P.point(fx, fy, C.green, 'Q');
      },
      onChange: out
    });
    P0 = p.addPoint('P', 3, 4, C.red);
    function out() {
      const A = sA.v, B = sB.v, Cc = sC.v;
      if (A === 0 && B === 0) { $('o-dpr').textContent = 'A y B no pueden ser ambos 0.'; return; }
      const num = A * P0.x + B * P0.y + Cc, den = Math.hypot(A, B);
      const [fx, fy] = foot();
      $('o-dpr').innerHTML = rows([
        ['Recta', '\\azul{' + poly([[A, 'x'], [B, 'y'], [Cc, '']]) + '=0}'],
        ['Distancia', `\\rojo{d}=\\frac{|(${fmt(A)})(${fmt(P0.x)})+(${fmt(B)})(${fmt(P0.y)})+(${fmt(Cc)})|}{\\sqrt{${fmt(A * A)}+${fmt(B * B)}}}=\\frac{${fmt(Math.abs(num))}}{${nice(den).split(' ')[0]}}=\\rojo{${fmt(Math.abs(num) / den)}}`],
        ['Pie de la perpendicular', `\\verde{Q}(${fmt(fx)},\\,${fmt(fy)})`],
      ]) + `<div class="hint">${kOtros.checked ? 'Los caminos grises siempre son más largos: la distancia es el camino <b>perpendicular</b>, el más corto. ' : ''}El signo de ${tex('Ax_1+By_1+C')} (${num > 0 ? 'positivo' : num < 0 ? 'negativo' : 'cero'}) indica de qué lado de la recta está P.</div>`;
    }
    [sA, sB, sC].forEach(s => s.on(() => { out(); p.render(); }));
    kOtros.addEventListener('change', () => { out(); p.render(); });
    LABS.dpr = { el: labOf('c-dpr'), load(d) { sA.v = d.A; sB.v = d.B; sC.v = d.C; [P0.x, P0.y] = d.P; p.focus([d.P], 8); out(); p.render(); } };
    out(); p.render();
  }

  /* ---------- Ángulo entre dos rectas ---------- */
  function labAng() {
    let A, B, Cc, D, giro = null; // giro: cuánto se ha girado ℓ₁ durante la animación
    const ks = $('k-ang-sup'), play = playButton($('b-ang'), ['▶ Girar ℓ₁ hasta ℓ₂', '⏹ Detener']);
    const inc = (P, Q) => { let t = Math.atan2(Q.y - P.y, Q.x - P.x); if (t < 0) t += Math.PI; return t > Math.PI - 1e-9 ? 0 : t; };
    const bad = () => (A.x === B.x && A.y === B.y) || (Cc.x === D.x && Cc.y === D.y);
    function data() {
      const t1 = inc(A, B), t2 = inc(Cc, D);
      let al = t2 - t1; if (Math.abs(al) < 1e-9) al = 0; else if (al < 0) al += Math.PI;
      const [a1, b1, c1] = lineOf(A, B), [a2, b2, c2] = lineOf(Cc, D), det = a1 * b2 - a2 * b1;
      return { t1, t2, al, I: Math.abs(det) < 1e-9 ? null : [(b1 * c2 - b2 * c1) / det, (a2 * c1 - a1 * c2) / det] };
    }
    const p = new Plot($('c-ang'), {
      range: 8,
      draw(P) {
        if (bad()) return;
        const { t1, al, I } = data();
        P.lineThrough(A.x, A.y, B.x, B.y, C.blue, 2.8); P.lineThrough(Cc.x, Cc.y, D.x, D.y, C.red, 2.8);
        P.lineLabel('ℓ₁', A.x, A.y, B.x - A.x, B.y - A.y, C.blue); P.lineLabel('ℓ₂', Cc.x, Cc.y, D.x - Cc.x, D.y - Cc.y, C.red);
        if (!I) return;
        const lab = (t, r, s, col) => P.text(s, I[0], I[1], col, r * Math.cos(t), -r * Math.sin(t) + 4, '700 13.5px Inter, sans-serif', 'center');
        if (giro !== null) {
          const g = al * giro, L = 40;
          P.segment(I[0] - L * Math.cos(t1 + g), I[1] - L * Math.sin(t1 + g), I[0] + L * Math.cos(t1 + g), I[1] + L * Math.sin(t1 + g), C.gold, 2.5, [8, 5]);
          P.arcArrow(I[0], I[1], 42, t1, t1 + g, C.gold, 3);
          lab(t1 + g / 2, 70, fmt(deg(g), 1) + '°', C.gold);
          return;
        }
        P.arcArrow(I[0], I[1], 42, t1, t1 + al, C.gold, 3);
        lab(t1 + al / 2, 74, 'α = ' + fmt(deg(al), 1) + '°', C.gold);
        if (ks.checked) {
          P.arcArrow(I[0], I[1], 28, t1 + al, t1 + Math.PI, C.teal, 2.5);
          lab(t1 + (al + Math.PI) / 2, 62, fmt(180 - deg(al), 1) + '°', C.teal);
        }
        P.point(I[0], I[1], C.ink, '');
      },
      onChange: () => { play.stop(); giro = null; out(); }
    });
    A = p.addPoint('A', -2, -1, C.blue); B = p.addPoint('B', 4, 1, C.blue);
    Cc = p.addPoint('C', 0, -3, C.red); D = p.addPoint('D', 3, 3, C.red);
    function out() {
      const o = $('o-ang');
      if (bad()) { o.textContent = 'Separa los dos puntos de cada recta.'; return; }
      const { t1, t2, al, I } = data();
      const pend = (P, Q, i, col) => {
        const dx = Q.x - P.x, dy = Q.y - P.y;
        return [`$\\${col}{\\ell_${i}}$`, dx === 0 ? `\\text{vertical: }\\theta_${i}=90^\\circ\\text{, no tiene pendiente}` : `m_${i}=\\frac{${frac(Q.y)}-${par(P.y)}}{${frac(Q.x)}-${par(P.x)}}=\\${col}{${frac(dy / dx)}}`];
      };
      const list = [pend(A, B, 1, 'azul'), pend(Cc, D, 2, 'rojo')];
      const v = B.x === A.x || D.x === Cc.x, m1 = (B.y - A.y) / (B.x - A.x), m2 = (D.y - Cc.y) / (D.x - Cc.x), den = 1 + m1 * m2;
      let ver;
      if (!I) ver = 'Son paralelas: tienen la misma inclinación y α = 0°.';
      else if (v) {
        list.push(['Con las inclinaciones', `\\oro{\\alpha}=\\theta_2-\\theta_1=${fmt(deg(t2), 2)}^\\circ-${fmt(deg(t1), 2)}^\\circ${t2 < t1 ? '+180^\\circ' : ''}=\\oro{${fmt(deg(al), 2)}^\\circ}`]);
      } else if (Math.abs(den) < 1e-9) {
        list.push(['Producto', 'm_1\\cdot m_2=-1\\ \\Rightarrow\\ \\oro{\\alpha=90^\\circ}']);
      } else {
        const t = (m2 - m1) / den, a = deg(Math.atan(t));
        list.push(
          ['Sustituye', `\\frac{m_2-m_1}{1+m_2\\,m_1}=\\frac{${frac(m2)}-${par(m1)}}{1+${par(m2)}${m1 < 0 ? par(m1) : `(${frac(m1)})`}}=${num(t, 200)}`],
          ['Ángulo', `\\oro{\\alpha}=\\arctan\\left(${num(t, 200)}\\right)=${fmt(a, 2)}^\\circ${a < 0 ? `\\ \\Rightarrow\\ ${fmt(a, 2)}^\\circ+180^\\circ=\\oro{${fmt(a + 180, 2)}^\\circ}` : ''}`]);
      }
      if (I) {
        list.push(['Suplementario', `180^\\circ-${fmt(deg(al), 2)}^\\circ=\\turq{${fmt(180 - deg(al), 2)}^\\circ}`]);
        ver = Math.abs(al - Math.PI / 2) < 1e-9 ? 'Son perpendiculares.' : 'Si inviertes el orden de las rectas, obtienes el suplementario.';
      }
      o.innerHTML = rows(list) + `<div><b>${ver}</b></div>`;
    }
    const upd = () => { out(); p.render(); };
    ks.addEventListener('change', upd);
    $('b-ang').onclick = () => {
      if (play.playing) { play.stop(); giro = null; upd(); return; }
      if (bad() || !data().I) return;
      play.start(2600, (q) => { giro = ease(q); p.render(); }, () => { giro = null; upd(); });
    };
    $('b-ang-swap').onclick = () => {
      play.stop(); giro = null;
      [[A, Cc], [B, D]].forEach(([u, v]) => { [u.x, u.y, v.x, v.y] = [v.x, v.y, u.x, u.y]; });
      upd();
    };
    LABS.ang = {
      el: labOf('c-ang'),
      load(d) {
        play.stop(); giro = null;
        [[A, d.A], [B, d.B], [Cc, d.C], [D, d.D]].forEach(([pt, v]) => { [pt.x, pt.y] = v; });
        const { I } = data(), pts = [d.A, d.B, d.C, d.D];
        if (I) pts.push(I);
        p.range = p.range0; p.fit(...pts); upd();
      }
    };
    upd();
  }

  /* ---------- Área de un polígono ---------- */
  function labPoly() {
    const sub = '₁₂₃₄₅₆₇₈', V0 = [[4, 1], [2, 5], [-3, 4], [-4, -1], [1, -3]];
    const play = playButton($('b-poly'), ['▶ Paso a paso', '⏹ Detener']);
    const p = new Plot($('c-poly'), {
      range: 7, snap: 1,
      draw(P) {
        const V = P.points, n = V.length, k = sk.v;
        if (k <= n) { // triángulo que forma el lado actual con el origen
          const a = V[k - 1], b = V[k % n], c = a.x * b.y - b.x * a.y, col = c >= 0 ? C.green : C.red;
          P.polygon([[0, 0], [a.x, a.y], [b.x, b.y]], col, col + '30', 1.5, [5, 4]);
          P.polygon(V.map(v => [v.x, v.y]), C.blue, null, 2.5);
          P.segment(a.x, a.y, b.x, b.y, col, 5);
        } else P.polygon(V.map(v => [v.x, v.y]), C.blue, 'rgba(42,93,159,.12)', 3);
      },
      onChange: out
    });
    const sk = slider('s-poly-k', v => v > p.points.length ? 'todo' : `${v} de ${p.points.length}`);
    const setPts = (list) => { p.points = list.map(([x, y], i) => ({ name: 'P' + sub[i], x, y, color: C.red })); };
    function full() { const n = p.points.length; sk.el.max = n + 1; sk.v = n + 1; }
    const cruza = (V) => { // ¿se cortan dos lados que no son vecinos?
      const n = V.length, cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
      for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        const a = V[i], b = V[i + 1], c = V[j], d = V[(j + 1) % n];
        if (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) return true;
      }
      return false;
    };
    function table() { // el determinante con sus diagonales
      const V = p.points, n = V.length, k = sk.v, Y = i => 26 + 34 * i, X1 = 100, X2 = 180;
      let g = '';
      for (let i = 0; i < n; i++) {
        const show = k > n || i < k, cur = i === k - 1, op = show ? (k > n || cur ? 1 : 0.35) : 0.08;
        g += `<line x1="${X1 + 20}" y1="${Y(i) + 6}" x2="${X2 - 20}" y2="${Y(i + 1) - 6}" class="dn" style="opacity:${op}"/>`;
        g += `<line x1="${X1 + 20}" y1="${Y(i + 1) - 6}" x2="${X2 - 20}" y2="${Y(i) + 6}" class="up" style="opacity:${op}"/>`;
        if (show) {
          const a = V[i], b = V[(i + 1) % n], m = (Y(i) + Y(i + 1)) / 2;
          g += `<text x="${X1 - 46}" y="${m}" class="rj" style="opacity:${op}">${fmt(b.x * a.y)}</text><text x="${X2 + 46}" y="${m}" class="vd" style="opacity:${op}">${fmt(a.x * b.y)}</text>`;
        }
      }
      for (let i = 0; i <= n; i++) {
        const v = V[i % n], on = k > n || i === k - 1 || i === k;
        g += `<text x="${X1}" y="${Y(i)}" class="n${on ? ' on' : ''}">${fmt(v.x)}</text><text x="${X2}" y="${Y(i)}" class="n${on ? ' on' : ''}">${fmt(v.y)}</text><text x="18" y="${Y(i)}" class="t">P${sub[i % n]}</text>`;
      }
      const H = Y(n) + 18;
      g += `<line x1="${X1 - 22}" y1="8" x2="${X1 - 22}" y2="${H - 4}" class="bar"/><line x1="${X2 + 22}" y1="8" x2="${X2 + 22}" y2="${H - 4}" class="bar"/>`;
      const svg = $('svg-poly'); svg.setAttribute('viewBox', `0 0 280 ${H}`); svg.innerHTML = g;
    }
    function out() {
      const V = p.points, n = V.length, k = Math.min(sk.v, n);
      const dn = V.map((a, i) => a.x * V[(i + 1) % n].y), up = V.map((a, i) => V[(i + 1) % n].x * a.y);
      const sum = (l) => l.slice(0, k).reduce((a, b) => a + b, 0), S = sum(dn), U = sum(up);
      const plus = (l) => l.slice(0, k).map((v, i) => (v < 0 ? `(${fmt(v)})` : fmt(v))).join('+');
      let html = rows([['Bajan ↘ (se suman)', `\\verde{${plus(dn)}${k > 1 ? `=${fmt(S)}` : ''}}`], ['Suben ↗ (se restan)', `\\rojo{${plus(up)}${k > 1 ? `=${fmt(U)}` : ''}}`]]);
      if (sk.v > n) {
        const A = (S - U) / 2;
        html += rows([['Área', `\\mathcal A=\\tfrac12\\left[\\verde{${fmt(S)}}-(\\rojo{${fmt(U)}})\\right]=\\tfrac12(${fmt(S - U)})=${fmt(A)}${A >= 0 ? '\\ u^2' : ''}`]]);
        html += cruza(V) ? '<div><b>⚠️ Los lados se cruzan.</b> Numera los vértices en orden, dando la vuelta a la figura.</div>'
          : A > 0 ? '<div>Los vértices van en sentido contrario a las manecillas ✓.</div>'
          : A < 0 ? `<div>Salió negativo porque los vértices van en el sentido de las manecillas. El área es su valor absoluto: <b>${fmt(-A)} u²</b>.</div>`
          : '<div>El área es 0: los puntos están alineados.</div>';
      } else {
        const c = dn[k - 1] - up[k - 1];
        html += `<div class="hint">Lado ${k}: con el origen forma un triángulo de área ${tex(`\\tfrac12(${fmt(dn[k - 1])}-(${fmt(up[k - 1])}))=${fmt(c / 2)}`)}, que ${c >= 0 ? '<b style="color:#2f7d4f">suma</b>' : '<b style="color:#c2412d">resta</b>'}. Al final solo queda el área del polígono.</div>`;
      }
      $('o-poly').innerHTML = html;
      table();
    }
    const upd = () => { out(); p.render(); };
    sk.on(() => { play.stop(); upd(); });
    $('b-poly').onclick = () => {
      if (play.playing) { play.stop(); full(); upd(); return; }
      const n = p.points.length; let last = 0;
      play.start(1500 * n, (q) => { const k = Math.min(n, 1 + Math.floor(q * n)); if (k !== last) { last = k; sk.v = k; upd(); } }, () => { full(); upd(); });
    };
    const change = (fn) => () => { play.stop(); fn(); full(); upd(); };
    $('b-poly-inv').onclick = change(() => { const l = p.points.map(v => [v.x, v.y]); setPts([l[0], ...l.slice(1).reverse()]); });
    $('b-poly-mas').onclick = change(() => {
      const l = p.points.map(v => [v.x, v.y]); if (l.length >= 8) return;
      const a = l[l.length - 1], b = l[0]; // nuevo vértice sobre el último lado, un poco hacia afuera
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      setPts([...l, [Math.round((a[0] + b[0]) / 2 + 1.5 * dy / L), Math.round((a[1] + b[1]) / 2 - 1.5 * dx / L)]]);
    });
    $('b-poly-menos').onclick = change(() => { if (p.points.length > 3) setPts(p.points.slice(0, -1).map(v => [v.x, v.y])); });
    LABS.poly = { el: labOf('c-poly'), load(d) { play.stop(); setPts(d.v); full(); p.range = p.range0; p.fit(...d.v); upd(); } };
    setPts(V0); full(); upd();
  }

  /* ---------- Bisectrices ---------- */
  // Las dos bisectrices de l1 y l2 ([A,B,C]) con distancias dirigidas: d₁ = d₂ y d₁ = −d₂.
  function bisectrices(l1, l2) {
    const k = Math.sqrt((l1[0] ** 2 + l1[1] ** 2) / (l2[0] ** 2 + l2[1] ** 2)) * signoNormal(l1) * signoNormal(l2);
    return [1, -1].map(s => l1.map((v, i) => v - s * k * l2[i]));
  }
  function labBis() {
    let A, B, Cc, D;
    const sel = $('s-bis'), st = slider('s-bis-t', v => fmt(v, 1));
    const bad = () => (A.x === B.x && A.y === B.y) || (Cc.x === D.x && Cc.y === D.y);
    function data() {
      const l1 = lineOf(A, B), l2 = lineOf(Cc, D), det = l1[0] * l2[1] - l2[0] * l1[1];
      if (Math.abs(det) < 1e-9) return { l1, l2, I: null };
      return { l1, l2, I: [(l1[1] * l2[2] - l2[1] * l1[2]) / det, (l2[0] * l1[2] - l1[0] * l2[2]) / det], b: bisectrices(l1, l2) };
    }
    const p = new Plot($('c-bis'), {
      range: 8,
      draw(P) {
        if (bad()) return;
        const { l1, l2, I, b } = data();
        P.lineABC(...l1, C.blue, 2.6); P.lineABC(...l2, C.red, 2.6);
        P.lineLabel('ℓ₁', A.x, A.y, B.x - A.x, B.y - A.y, C.blue); P.lineLabel('ℓ₂', Cc.x, Cc.y, D.x - Cc.x, D.y - Cc.y, C.red);
        if (!I) return;
        const i = +sel.value;
        b.forEach((l, j) => {
          const col = j ? C.gold : C.purple;
          P.lineABC(...l, col, j === i ? 3 : 1.8, j === i ? [10, 5] : [4, 5]);
          P.lineLabel('B' + '₁₂'[j], I[0], I[1], l[1], -l[0], col);
        });
        const l = b[i], L = Math.hypot(l[0], l[1]), X = [I[0] + l[1] / L * st.v, I[1] - l[0] / L * st.v];
        [l1, l2].forEach((r, j) => { // perpendiculares de P a cada recta
          const n2 = r[0] ** 2 + r[1] ** 2, t = (r[0] * X[0] + r[1] * X[1] + r[2]) / n2, Q = [X[0] - r[0] * t, X[1] - r[1] * t], d = Math.abs(t) * Math.sqrt(n2);
          P.segment(X[0], X[1], Q[0], Q[1], C.green, 3);
          if (d > 1e-6) {
            const n = Math.sqrt(n2);
            P.rightAngle(Q, [-r[1] / n, r[0] / n], [(X[0] - Q[0]) / d, (X[1] - Q[1]) / d], C.ink);
            P.text(fmt(d, 2), (X[0] + Q[0]) / 2, (X[1] + Q[1]) / 2, C.green, j ? 8 : -8, -4, '700 13px Inter, sans-serif', j ? 'left' : 'right');
          }
        });
        P.point(I[0], I[1], C.ink, ''); P.point(X[0], X[1], i ? C.gold : C.purple, 'P', true);
      },
      onChange: () => out()
    });
    A = p.addPoint('A', -1, 1, C.blue); B = p.addPoint('B', 1, 5, C.blue); Cc = p.addPoint('C', -6.5, 2, C.red); D = p.addPoint('D', 4.5, 0, C.red);
    function out() {
      const o = $('o-bis');
      if (bad()) { o.textContent = 'Separa los dos puntos de cada recta.'; return; }
      const { l1, l2, I, b } = data(), li = (l) => poly([[l[0], 'x'], [l[1], 'y'], [l[2], '']]);
      const den = (l) => (signoNormal(l) < 0 ? '-' : '') + (raizTex(l[0] ** 2 + l[1] ** 2) || fmt(Math.hypot(l[0], l[1])));
      const list = [['$\\azul{\\ell_1}$', li(l1) + '=0'], ['$\\rojo{\\ell_2}$', li(l2) + '=0']];
      if (!I) { o.innerHTML = rows(list) + '<div>Son paralelas: no forman ángulos, así que no hay bisectrices.</div>'; return; }
      list.push(['Distancias dirigidas', `\\frac{${li(l1)}}{${den(l1)}}=\\pm\\frac{${li(l2)}}{${den(l2)}}`],
        ['$\\morado{B_1}\\ (d_1=d_2)$', `\\morado{${general(b[0])}}`], ['$\\oro{B_2}\\ (d_1=-d_2)$', `\\oro{${general(b[1])}}`]);
      o.innerHTML = rows(list) + '<div class="hint">Mueve P por la bisectriz: sus dos distancias (verdes) siempre son iguales. Y las dos bisectrices siempre forman 90° entre sí.</div>';
    }
    const upd = () => { out(); p.render(); };
    sel.addEventListener('change', upd); st.on(upd);
    LABS.bis = {
      el: labOf('c-bis'),
      load(d) {
        [[A, d.A], [B, d.B], [Cc, d.C], [D, d.D]].forEach(([pt, v]) => { [pt.x, pt.y] = v; });
        const { I } = data(); p.range = p.range0; p.fit(d.A, d.B, d.C, d.D, ...(I ? [I] : [])); upd();
      }
    };
    upd();
  }

  /* ---------- Triángulos ---------- */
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
        ['Baricentro', `\\verde{G}(${fmt(t.G[0])},\\,${fmt(t.G[1])})`],
      ];
      if (t.O) list.push(['Circuncentro', `\\oro{O}(${fmt(t.O[0])},\\,${fmt(t.O[1])}),\\ R=${fmt(t.R)}`], ['Ortocentro', `\\morado{H}(${fmt(t.H[0])},\\,${fmt(t.H[1])})`]);
      list.push(['Incentro', `\\turq{I}(${fmt(t.I[0])},\\,${fmt(t.I[1])}),\\ r=${fmt(t.r)}`]);
      $('o-tri').innerHTML = rows(list) + `<div><b>Triángulo ${type}</b></div>`;
    }
    out(); p.render();
  }

  Object.assign(GA, { lineOf, signoNormal, bisectrices });
  boot.push(labPlano, labDist, labDiv, labPend, labAng, labRel, labPoly, labRecta, labMB, labNorm, labDpr, labBis, labTri);
})();
