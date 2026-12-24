/* Visualizaciones guiadas ("Visualízalo"), ruta de aprendizaje y progreso. */
(function () {
  'use strict';
  const { $, fmt, tex, rows, slider, rad, deg, ease, pick, shuffle, playButton, LABS, LUGARES, EXTRAS, boot } = GA;
  const C = window.PC;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);

  /* ---------- Ruta de aprendizaje y progreso ---------- */
  // [id de la sección, nombre corto]. El avance se guarda por id, así que el orden puede cambiar.
  const TRACKS = [
    { name: 'Puntos, ángulos y áreas', cls: 't1', items: [['plano', 'Plano cartesiano'], ['distancia', 'Distancia y punto medio'], ['division', 'División de segmentos'],
      ['pendiente', 'Pendiente'], ['relaciones', 'Ángulo entre rectas'], ['poligono', 'Área de polígonos']] },
    { name: 'Dos problemas y la recta', cls: 't4', items: [['analisis', 'De la ecuación a la gráfica'], ['interseccion', 'Intersección de curvas'], ['lugares', 'De la condición a la ecuación'],
      ['recta', 'La recta'], ['distancia-recta', 'Forma normal y distancia'], ['bisectrices', 'Bisectrices']] },
    { name: 'Cónicas y examen', cls: 't2', items: [['conicas', 'Secciones cónicas'], ['circunferencia', 'Circunferencia'], ['elipse', 'Elipse'], ['parabola', 'Parábola'], ['hiperbola', 'Hipérbola']],
      extra: [['examen', 'Ejercicios tipo examen']] },
    { name: 'Para ir más allá', cls: 't3', items: [['triangulo', 'Puntos notables del triángulo'], ['general', 'Ecuación general'], ['transformacion', 'Traslación y rotación'],
      ['polares', 'Coordenadas polares'], ['parametricas', 'Ecuaciones paramétricas'], ['espacio', 'Espacio 3D']], extra: [['formulario', 'Formulario'], ['quiz', 'Autoevaluación']] },
  ];
  const TOPICS = TRACKS.flatMap(t => t.items);
  const KEY = 'ga:aprendidos';
  let memory = [];
  function loadDone() {
    try { const v = localStorage.getItem(KEY); return new Set(v ? JSON.parse(v) : memory); } catch (e) { return new Set(memory); }
  }
  function saveDone(set) {
    memory = [...set];
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) { /* sin almacenamiento: solo dura esta visita */ }
  }

  function ruta() {
    EXTRAS.forEach(([id, name, track]) => TRACKS[track].extra.push([id, name]));
    const st = (id, name, mark, cls) => `<li><a class="st${cls}" href="#${id}" data-id="${id}"><span class="dot"><b>${mark}</b></span><span>${name}</span></a></li>`;
    $('ruta').innerHTML = TRACKS.map(t => `<div class="track ${t.cls}"><h3>${t.name}</h3><ol>` +
      t.items.map(([id, name]) => st(id, name, String(TOPICS.findIndex(x => x[0] === id) + 1).padStart(2, '0'), '')).join('') +
      (t.extra || []).map(([id, name]) => st(id, name, '★', ' extra')).join('') + '</ol></div>').join('');
    TOPICS.forEach(([id], i) => {
      const sec = $(id); if (!sec) return;
      // Al terminar las cónicas conviene practicar; al final de todo, el formulario.
      const next = id === 'hiperbola' ? ['examen', 'Ejercicios tipo examen'] : TOPICS[i + 1] || ['formulario', 'Formulario'];
      const row = document.createElement('div');
      row.className = 'done-row';
      row.innerHTML = `<button type="button" class="done-btn" data-id="${id}" aria-pressed="false">Marcar como aprendido</button><a class="next" href="#${next[0]}">Siguiente: ${next[1]} →</a>`;
      sec.appendChild(row);
      row.querySelector('button').onclick = () => {
        const s = loadDone();
        if (s.has(id)) s.delete(id); else s.add(id);
        saveDone(s); paint(s);
      };
    });
    paint(loadDone());
  }
  function paint(done) {
    document.querySelectorAll('.track a.st').forEach(a => a.classList.toggle('done', done.has(a.dataset.id)));
    document.querySelectorAll('.done-btn').forEach(b => {
      const on = done.has(b.dataset.id);
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? '✓ Aprendido' : 'Marcar como aprendido';
    });
    document.querySelectorAll('#navList a').forEach(a => a.parentElement.classList.toggle('done', done.has(a.getAttribute('href').slice(1))));
    const n = TOPICS.filter(([id]) => done.has(id)).length, pct = Math.round(n / TOPICS.length * 100);
    $('rutaBar').style.width = pct + '%';
    $('sideBar').style.width = pct + '%';
    $('rutaTxt').textContent = n === TOPICS.length ? '¡Completaste todo el curso! 🎉' : `Llevas ${n} de ${TOPICS.length} temas (${pct} %)`;
    $('sideTxt').textContent = `${n} de ${TOPICS.length} temas aprendidos`;
  }

  /* ---------- Pendientómetro ---------- */
  function visFan() {
    const t = slider('s-fan-t', v => v + '°');
    const play = playButton($('b-fan'), ['▶ Girar la recta', '⏹ Detener']);
    const refs = [[-3, '−3'], [-1, '−1'], [-1 / 3, '−⅓'], [0, '0'], [1 / 3, '⅓'], [1, '1'], [3, '3']];
    const p = new Plot($('c-fan'), {
      range: 5, zoom: false,
      draw(P) {
        refs.forEach(([m, lab]) => {
          const col = m > 0 ? C.blue : m < 0 ? C.red : C.ink;
          P.fn(x => m * x, col + '40', 1.5);
          const lx = Math.abs(m) >= 1 ? 4.4 / Math.abs(m) : 4.4;
          P.text('m = ' + lab, lx, m * lx, col, m >= 0 ? -52 : -52, m >= 0 ? -4 : 14, '600 11.5px Inter, sans-serif');
        });
        P.segment(0, -10, 0, 10, C.grey + '90', 1.5, [4, 4]);
        const th = rad(t.v), c = Math.cos(th), s = Math.sin(th);
        P.segment(-12 * c, -12 * s, 12 * c, 12 * s, C.purple, 3.5);
        if (t.v > 0) P.arc(0, 0, 34, 0, th, C.purple, 2);
        if (Math.abs(c) > 1e-6) {
          const m = s / c;
          if (Math.abs(m) <= 4.6) {
            P.segment(0, 0, 1, 0, C.gold, 4);
            P.segment(1, 0, 1, m, C.green, 4);
            P.text('1', 0.5, 0, C.gold, 0, m >= 0 ? 17 : -8, '700 13px Inter, sans-serif', 'center');
            P.text('m', 1, m / 2, C.green, 8, 4, '700 13px Inter, sans-serif');
          }
        }
      }
    });
    function out() {
      const th = t.v;
      let html;
      if (th === 90) html = `${tex('\\theta=90^\\circ')}: la recta es <b>vertical</b> y su pendiente <b>no existe</b> (sería “infinita”).`;
      else {
        const m = Math.tan(rad(th));
        html = `${tex(`\\theta=${th}^\\circ\\ \\Rightarrow\\ m=\\tan ${th}^\\circ=${fmt(m, 2)}`)}<div>${th === 0 ? 'Recta horizontal: no sube ni baja.' : m > 0 ? `Sube ${fmt(m, 2)} por cada 1 a la derecha.` : `Baja ${fmt(-m, 2)} por cada 1 a la derecha.`}</div>`;
      }
      $('o-fan').innerHTML = html;
    }
    const upd = () => { out(); p.render(); };
    t.on(() => { play.stop(); upd(); });
    $('b-fan').onclick = () => {
      if (play.playing) { play.stop(); return; }
      play.start(7000, (q) => { t.v = Math.round(q * 179); upd(); });
    };
    upd();
  }

  /* ---------- ¿Por qué m₁·m₂ = −1? ---------- */
  function visPerp() {
    const sa = slider('s-perp-a'), sb = slider('s-perp-b');
    const play = playButton($('b-perp'), ['▶ Girar 90°', '⏹ Detener']);
    let phi = 0;
    const rot = (x, y, f) => [x * Math.cos(f) - y * Math.sin(f), x * Math.sin(f) + y * Math.cos(f)];
    const p = new Plot($('c-perp'), {
      range: 5.5, zoom: false,
      draw(P) {
        const a = sa.v, b = sb.v, f = rad(phi), bold = '700 14px Inter, sans-serif';
        P.lineThrough(0, 0, a, b, C.blue, 2.5);
        const fade = phi > 0 ? '70' : '';
        P.segment(0, 0, a, 0, C.gold + fade, 4);
        P.segment(a, 0, a, b, C.green + fade, 4);
        P.text('a', a / 2, 0, C.gold, 0, 18, bold, 'center');
        P.text('b', a, b / 2, C.green, 9, 4, bold);
        P.text('ℓ₁', a, b, C.blue, 8, -8, '700 15px Inter, sans-serif');
        if (phi > 0) {
          const R = rot(a, 0, f), Q = rot(a, b, f);
          P.lineThrough(0, 0, Q[0], Q[1], C.red, 2.5);
          P.segment(0, 0, R[0], R[1], C.gold, 4);
          P.segment(R[0], R[1], Q[0], Q[1], C.green, 4);
          P.text('a', R[0] / 2, R[1] / 2, C.gold, -16, 4, bold);
          P.text('b', (R[0] + Q[0]) / 2, (R[1] + Q[1]) / 2, C.green, 0, -9, bold, 'center');
          const a0 = Math.atan2(b, a);
          P.arc(0, 0, 40, a0, a0 + f, C.purple, 2);
          if (phi >= 90) P.text('ℓ₂', Q[0], Q[1], C.red, -26, -8, '700 15px Inter, sans-serif');
        }
      }
    });
    function out() {
      const a = sa.v, b = sb.v;
      let html = rows([['Pendiente de ℓ₁', `m_1=\\frac{\\verde{b}}{\\oro{a}}=\\frac{\\verde{${b}}}{\\oro{${a}}}`]]);
      if (phi === 0) html += '<div class="hint">Pulsa ▶ para girar la recta y su triángulo 90° alrededor del origen.</div>';
      else if (phi < 90) html += `<div>Girando… ${Math.round(phi)}°</div>`;
      else {
        html += rows([
          ['Pendiente de ℓ₂', `m_2=\\frac{\\oro{${a}}}{-\\verde{${b}}}=-\\frac{\\oro{${a}}}{\\verde{${b}}}`],
          ['Producto', `m_1\\cdot m_2=\\frac{\\verde{${b}}}{\\oro{${a}}}\\cdot\\left(-\\frac{\\oro{${a}}}{\\verde{${b}}}\\right)=-1`],
        ]) + '<div class="hint">Al girar 90°, el avance <b style="color:#b7791f">a</b> se volvió la subida y la subida <b style="color:#2f7d4f">b</b> se volvió un avance hacia la <b>izquierda</b> (negativo). Por eso una pendiente es la otra “volteada y con signo contrario”.</div>';
      }
      $('o-perp').innerHTML = html;
    }
    const upd = () => { out(); p.render(); };
    [sa, sb].forEach(s => s.on(() => { play.stop(); phi = 0; upd(); }));
    $('b-perp').onclick = () => {
      if (play.playing) { play.stop(); return; }
      play.start(2600, (q) => { phi = 90 * ease(q); upd(); }, () => { phi = 90; upd(); });
    };
    upd();
  }

  /* ---------- Trazador de lugares geométricos ---------- */
  function visLocus() {
    const sel = $('s-locus'), sq = slider('s-locus-q', v => Math.round(v * 100) + '%');
    const play = playButton($('b-locus'), ['▶ Trazar', '⏸ Pausa']);
    const A = [1, 2], B = [5, -4], M = [3, -1], u = [3 / Math.sqrt(13), 2 / Math.sqrt(13)];
    const L = {
      mediatriz: {
        def: 'Puntos que están a la <b>misma distancia</b> de A y de B.',
        pt: q => { const s = -8 + 16 * q; return [M[0] + u[0] * s, M[1] + u[1] * s]; },
        fixed(P) { P.segment(A[0], A[1], B[0], B[1], '#bbb', 1, [3, 3]); P.point(A[0], A[1], C.green, 'A'); P.point(B[0], B[1], C.purple, 'B'); },
        meas(X) { const d1 = dist(X, A), d2 = dist(X, B); return { segs: [[A, C.green], [B, C.purple]], txt: `\\verde{PA}=${fmt(d1, 2)}\\quad\\morado{PB}=${fmt(d2, 2)}` }; },
        name: 'la mediatriz de AB (una recta)', eq: '2x-3y-9=0',
      },
      circ: {
        def: 'Puntos que están a una <b>distancia fija</b> (5) de un centro C.',
        pt: q => [5 * Math.cos(2 * Math.PI * q), 5 * Math.sin(2 * Math.PI * q)],
        fixed(P) { P.point(0, 0, C.gold, 'C'); },
        meas(X) { return { segs: [[[0, 0], C.gold]], txt: `\\oro{PC}=${fmt(dist(X, [0, 0]), 2)}` }; },
        name: 'una circunferencia', eq: 'x^2+y^2=25',
      },
      parab: {
        def: 'Puntos a la <b>misma distancia</b> de un punto F y de una recta (la directriz).',
        pt: q => { const s = -8 + 16 * q; return [s, s * s / 8]; },
        fixed(P) { P.lineABC(0, 1, 2, C.red, 2, [7, 4]); P.text('directriz', -9.5, -2, C.red, 0, 16, '600 12px Inter, sans-serif'); P.point(0, 2, C.red, 'F'); },
        meas(X) { return { segs: [[[0, 2], C.green], [[X[0], -2], C.green]], txt: `\\verde{PF}=${fmt(dist(X, [0, 2]), 2)}\\quad\\verde{PD}=${fmt(Math.abs(X[1] + 2), 2)}` }; },
        name: 'una parábola', eq: 'x^2=8y',
      },
      elip: {
        def: 'Puntos cuya <b>suma</b> de distancias a F\' y F siempre es 10.',
        pt: q => [5 * Math.cos(2 * Math.PI * q), 3 * Math.sin(2 * Math.PI * q)],
        fixed(P) { P.point(-4, 0, C.red, "F'"); P.point(4, 0, C.red, 'F'); },
        meas(X) { const d1 = dist(X, [-4, 0]), d2 = dist(X, [4, 0]); return { segs: [[[-4, 0], C.green], [[4, 0], C.purple]], txt: `\\verde{F'P}+\\morado{FP}=${fmt(d1, 2)}+${fmt(d2, 2)}=${fmt(d1 + d2, 2)}` }; },
        name: 'una elipse', eq: '\\frac{x^2}{25}+\\frac{y^2}{9}=1',
      },
      hip: {
        def: 'Puntos cuya <b>diferencia</b> de distancias a F\' y F siempre es 6.',
        pt: q => {
          const s = -1.7 + 6.8 * (q <= 0.5 ? q : q - 0.5);
          return [(q <= 0.5 ? 3 : -3) * Math.cosh(s), 4 * Math.sinh(s)];
        },
        split: 0.5,
        fixed(P) { P.point(-5, 0, C.red, "F'"); P.point(5, 0, C.red, 'F'); },
        meas(X) { const d1 = dist(X, [-5, 0]), d2 = dist(X, [5, 0]); return { segs: [[[-5, 0], C.green], [[5, 0], C.purple]], txt: `|\\verde{F'P}-\\morado{FP}|=|${fmt(d1, 2)}-${fmt(d2, 2)}|=${fmt(Math.abs(d1 - d2), 2)}` }; },
        name: 'una hipérbola', eq: '\\frac{x^2}{9}-\\frac{y^2}{16}=1',
      },
      eje: {
        def: 'Puntos a la <b>misma distancia</b> del punto A(2, 4) y del eje X.',
        pt: q => { const x = -6 + 16 * q; return [x, (x * x - 4 * x + 20) / 8]; },
        fixed(P) { P.segment(-99, 0, 99, 0, C.red, 3); P.point(2, 4, C.green, 'A'); },
        meas(X) { return { segs: [[[2, 4], C.green], [[X[0], 0], C.green]], txt: `\\verde{PA}=${fmt(dist(X, [2, 4]), 2)}\\quad\\verde{|y|}=${fmt(Math.abs(X[1]), 2)}` }; },
        name: 'una parábola', eq: 'x^2-4x-8y+20=0',
      },
      triple: {
        def: 'Puntos cuya distancia al eje X es el <b>triple</b> de su distancia al eje Y.',
        pt: q => { const s = q <= 0.5 ? -3.3 + 13.2 * q : -3.3 + 13.2 * (q - 0.5); return [s, (q <= 0.5 ? 3 : -3) * s]; },
        split: 0.5,
        fixed() {},
        meas(X) { return { segs: [[[X[0], 0], C.green], [[0, X[1]], C.gold]], txt: `\\verde{|y|}=${fmt(Math.abs(X[1]), 2)}=3\\cdot\\oro{|x|}=3(${fmt(Math.abs(X[0]), 2)})` }; },
        name: 'dos rectas que pasan por el origen', eq: '3x-y=0\\quad\\text{y}\\quad 3x+y=0',
      },
      doble: {
        def: 'Puntos cuya distancia a A(−3, 0) es el <b>doble</b> de su distancia a B(3, 0).',
        pt: q => [5 + 4 * Math.cos(2 * Math.PI * q), 4 * Math.sin(2 * Math.PI * q)],
        fixed(P) { P.point(-3, 0, C.green, 'A'); P.point(3, 0, C.purple, 'B'); },
        meas(X) { const d1 = dist(X, [-3, 0]), d2 = dist(X, [3, 0]); return { segs: [[[-3, 0], C.green], [[3, 0], C.purple]], txt: `\\verde{PA}=${fmt(d1, 2)}=2\\cdot\\morado{PB}=2(${fmt(d2, 2)})` }; },
        name: 'una circunferencia', eq: 'x^2+y^2-10x+9=0',
      },
    };
    Object.assign(L, LUGARES);
    GA.opciones(sel, Object.entries(LUGARES).map(([id, o]) => ({ id, op: o.op, grupo: o.grupo })));
    const p = new Plot($('c-locus'), {
      range: 10,
      draw(P) {
        const L0 = L[sel.value], q = sq.v, pts = [], N = 400;
        L0.fixed(P);
        let prev = 0;
        for (let i = 0; i <= N; i++) {
          const qq = q * i / N;
          if (L0.split && i > 0 && prev <= L0.split && qq > L0.split) pts.push(null);
          pts.push(L0.pt(qq)); prev = qq;
        }
        P.path(pts, C.blue, 3);
        const X = L0.pt(q), m = L0.meas(X);
        m.segs.forEach(([Y, col]) => P.segment(X[0], X[1], Y[0], Y[1], col, 2.2));
        P.point(X[0], X[1], C.ink, 'P', true);
      }
    });
    function out() {
      const L0 = L[sel.value], q = sq.v, m = L0.meas(L0.pt(q));
      $('o-locus').innerHTML = `<div>${L0.def}</div><div class="eq-mid">${tex(m.txt)} ✓</div>` +
        (q >= 1 ? `<div>Juntando todos los puntos sale <b>${L0.name}</b>: ${tex(L0.eq)}</div>` : '<div class="hint">P se mueve cumpliendo siempre la condición y va dejando su rastro.</div>');
    }
    const upd = () => { out(); p.render(); };
    const trace = () => play.start(7000, (q) => { sq.v = q; upd(); });
    sq.on(() => { play.stop(); upd(); });
    sel.addEventListener('change', () => { sq.v = 0; trace(); });
    $('b-locus').onclick = () => {
      if (play.playing) { play.stop(); return; }
      const from = sq.v >= 1 ? 0 : sq.v;
      play.start(7000 * (1 - from), (q) => { sq.v = from + (1 - from) * q; upd(); });
    };
    LABS.locus = { el: $('v-locus'), load(d) { sel.value = d.tipo; sq.v = 0; trace(); } };
    upd();
  }

  /* ---------- Corta el cono ---------- */
  function visCone() {
    const sb = slider('s-cone-b', v => v + '°'), sd = slider('s-cone-d', v => v.toFixed(2));
    const AL = rad(30), k = Math.tan(AL), H = 2, cosA = Math.cos(AL);
    const geo = () => {
      const be = rad(sb.v), d = sd.v;
      const n = [-Math.sin(be), 0, Math.cos(be)], u = [Math.cos(be), 0, Math.sin(be)];
      return { be, d, n, u, P0: n.map(c => c * d) };
    };
    const onCone = (t, f) => [t * k * Math.cos(f), t * k * Math.sin(f), t];
    // Puntos del corte (null = interrupción), con |t| ≤ tmax
    function section(g, tmax) {
      const pts = [];
      if (g.d < 1e-9) { // el plano pasa por el vértice: cónica degenerada
        if (sb.v < 60) return { pts: [[0, 0, 0]], kind: 'point' };
        const f0 = Math.acos(Math.min(1, Math.cos(g.be) / (k * Math.sin(g.be))));
        const lines = sb.v === 60 ? [0] : [f0, -f0];
        lines.forEach(f => { for (let i = 0; i <= 60; i++) pts.push(onCone(-tmax + 2 * tmax * i / 60, f)); pts.push(null); });
        return { pts, kind: 'lines' };
      }
      const N = 900;
      for (let i = 0; i <= N; i++) {
        const f = 2 * Math.PI * i / N;
        const den = Math.cos(g.be) - k * Math.sin(g.be) * Math.cos(f);
        const t = g.d / den;
        if (Math.abs(den) < 1e-12 || !isFinite(t) || Math.abs(t) > tmax) { pts.push(null); continue; }
        pts.push(onCone(t, f));
      }
      return { pts, kind: 'curve' };
    }
    const visible = (V, X) => { const b = V.back; return -(X[0] * b[0] + X[1] * b[1] - k * k * X[2] * b[2]) > 1e-9; };
    const rim = (z) => Array.from({ length: 65 }, (_, i) => { const f = 2 * Math.PI * i / 64; return [k * Math.abs(z) * Math.cos(f), k * Math.abs(z) * Math.sin(f), z]; });

    const view = new View3D($('c-cone'), {
      yaw: 0.9, pitch: 0.34, zoom: 0.36,
      draw(V) {
        const g = geo();
        V.hull([[0, 0, 0], ...rim(H)], 'rgba(42,93,159,.09)');
        V.hull([[0, 0, 0], ...rim(-H)], 'rgba(42,93,159,.09)');
        const front = [], back = [];
        for (let i = 0; i < 24; i++) {
          const f = 2 * Math.PI * i / 24;
          [H, -H].forEach(z => { const X = [k * H * Math.cos(f) * Math.sign(z), k * H * Math.sin(f) * Math.sign(z), z]; (visible(V, X.map(c => c / 2)) ? front : back).push(X); });
        }
        back.forEach(X => V.line([0, 0, 0], X, 'rgba(42,93,159,.2)', 1, [3, 4]));
        V.path(rim(H), 'rgba(42,93,159,.6)', 1.5);
        V.path(rim(-H), 'rgba(42,93,159,.6)', 1.5);
        V.line([0, 0, -H - 0.45], [0, 0, H + 0.45], '#8a8f9c', 1, [5, 4]);
        const Lu = 2.4, Lv = 1.75;
        const corner = (a, b) => [g.P0[0] + g.u[0] * a, g.P0[1] + b, g.P0[2] + g.u[2] * a];
        V.poly([corner(-Lu, -Lv), corner(Lu, -Lv), corner(Lu, Lv), corner(-Lu, Lv)], 'rgba(194,65,45,.5)', 'rgba(194,65,45,.12)', 1.5);
        const sec = section(g, H);
        if (sec.kind === 'point') {
          front.forEach(X => V.line([0, 0, 0], X, 'rgba(42,93,159,.38)', 1));
          V.dot([0, 0, 0], C.red, 7);
        } else {
          V.path(sec.pts.map(X => X && !visible(V, X) ? X : null), C.red, 2, [4, 4]);
          front.forEach(X => V.line([0, 0, 0], X, 'rgba(42,93,159,.38)', 1));
          V.path(sec.pts.map(X => X && visible(V, X) ? X : null), C.red, 4.5);
          V.dot([0, 0, 0], C.ink, 3.5);
        }
      }
    });

    const flat = new Plot($('c-cone2'), {
      range: 2, numbers: false, zoom: false,
      draw(P) {
        const g = geo();
        const to2 = (X) => X ? [X[0] * g.u[0] + X[1] * g.u[1] + X[2] * g.u[2], X[1]] : null; // P0·u = 0
        const sec = section(g, H);
        if (sec.kind === 'point') { P.point(0, 0, C.red, ''); return; }
        P.path(section(g, 9).pts.map(to2), C.red + '60', 2, [5, 4]);
        P.path(sec.pts.map(to2), C.red, 3.5);
      }
    });
    function frameFlat() { // centra la vista 2D en la parte de la curva que está sobre el cono
      const g = geo(), sec = section(g, H);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      sec.pts.forEach(X => {
        if (!X) return;
        const s = X[0] * g.u[0] + X[1] * g.u[1] + X[2] * g.u[2], w = X[1];
        x0 = Math.min(x0, s); x1 = Math.max(x1, s); y0 = Math.min(y0, w); y1 = Math.max(y1, w);
      });
      if (!isFinite(x0)) { x0 = x1 = y0 = y1 = 0; }
      flat.cx = (x0 + x1) / 2; flat.cy = (y0 + y1) / 2;
      flat.range = flat.range0 = Math.max(0.8, 0.6 * Math.max(x1 - x0, y1 - y0));
      flat._resize(); flat.render();
    }
    function out() {
      const b = sb.v, d = sd.v, e = Math.sin(rad(b)) / cosA;
      let name, why;
      if (d < 1e-9) { name = b < 60 ? 'Un punto' : b === 60 ? 'Una recta' : 'Dos rectas que se cortan'; why = 'El plano pasa por el vértice del cono: es una cónica <b>degenerada</b>.'; }
      else if (b === 0) { name = 'Circunferencia'; why = 'El plano es horizontal, perpendicular al eje del cono.'; }
      else if (b < 60) { name = 'Elipse'; why = 'El plano está menos inclinado que el cono (β &lt; 60°): corta una sola hoja y la curva se cierra.'; }
      else if (b === 60) { name = 'Parábola'; why = 'El plano es paralelo a una generatriz del cono (β = 60°): la curva no se cierra.'; }
      else { name = 'Hipérbola'; why = 'El plano está más inclinado que el cono (β &gt; 60°): corta las <b>dos hojas</b>, por eso tiene dos ramas.'; }
      const pos = b / 90 * 100;
      $('m-cone').innerHTML = `<div class="meter">
          <div class="zone el" style="flex:66">elipse</div><div class="zone pa" style="flex:1.2"></div><div class="zone hi" style="flex:32.8">hipérbola</div>
          <div class="needle" style="left:${pos}%"><span style="transform:translateX(-${10 + 0.8 * pos}%)">β = ${b}°</span></div>
        </div><div class="meter-axis"><span style="left:0">0°: circunferencia</span><span style="left:66.7%;transform:translateX(-50%)">60°: parábola</span><span style="right:0">90°</span></div>`;
      $('o-cone').innerHTML = `<div class="verdict">${name}</div><div>${why}</div>` +
        (d >= 1e-9 ? `<div>${tex(`e=\\frac{\\sin\\beta}{\\cos 30^\\circ}=\\frac{\\sin ${b}^\\circ}{${fmt(cosA, 3)}}=${fmt(e, 2)}`)}</div>` : '');
    }
    const upd = () => { out(); view.render(); frameFlat(); };
    [sb, sd].forEach(s => s.on(upd));
    document.querySelectorAll('[data-cone]').forEach(btn => btn.addEventListener('click', () => {
      const [b, d] = btn.dataset.cone.split(',').map(Number);
      sb.v = b; sd.v = d; upd();
    }));
    upd();
  }

  /* ---------- Partes de cada cónica ---------- */
  /* cfg: range, base(P) dibuja la curva en gris y partes = [nombre, definición, dibujar(P, conLetras)] */
  const BOLD = '700 14.5px Inter, sans-serif';
  const pt = (P, x, y, col, name, L, dx = 9, dy = -9) => { P.point(x, y, col, ''); if (L && name) P.text(name, x, y, col, dx, dy, BOLD); };
  const seg = (P, a, b, col, w = 4) => P.segment(a[0], a[1], b[0], b[1], col, w);
  const HOT = C.red;
  const PARTES = {
    circ: {
      range: 6.2, base: P => { P.circle(0, 0, 4, C.ink, 2.2, 'rgba(42,93,159,.05)'); P.point(0, 0, C.ink, ''); },
      partes: [
        ['Centro', 'El punto fijo <b>C</b>. Todos los puntos de la circunferencia están a la misma distancia de él.', (P, L) => pt(P, 0, 0, HOT, 'C', L)],
        ['Radio', 'Segmento que une el centro con cualquier punto P de la circunferencia. Su medida es <b>r</b>.', (P, L) => { seg(P, [0, 0], [2.4, 3.2], HOT); pt(P, 0, 0, HOT, 'C', L, -16, 14); pt(P, 2.4, 3.2, HOT, 'P', L); }],
        ['Diámetro', 'Cuerda que pasa por el centro. Es la más larga y mide <b>2r</b>.', (P, L) => { seg(P, [-3.2, -2.4], [3.2, 2.4], HOT); pt(P, -3.2, -2.4, HOT, 'A', L, -16, 16); pt(P, 3.2, 2.4, HOT, 'B', L); }],
        ['Cuerda', 'Segmento que une dos puntos cualesquiera de la circunferencia.', (P, L) => { seg(P, [-3.2, 2.4], [2.4, 3.2], HOT); pt(P, -3.2, 2.4, HOT, 'E', L, -16, -8); pt(P, 2.4, 3.2, HOT, 'F', L); }],
        ['Secante', 'Recta que corta a la circunferencia en <b>dos</b> puntos.', (P, L) => { P.lineThrough(-4, 0, 0, -4, HOT, 3.5); P.point(-4, 0, HOT, ''); P.point(0, -4, HOT, ''); if (L) P.text('s', -5, 1, HOT, 8, -4, BOLD); }],
        ['Tangente', 'Recta que toca a la circunferencia en <b>un solo</b> punto. Es perpendicular al radio que llega a ese punto.', (P, L) => { P.lineABC(3, -4, -20, HOT, 3.5); P.segment(0, 0, 2.4, -3.2, C.grey, 2, [5, 4]); P.rightAngle([2.4, -3.2], [-0.6, 0.8], [0.8, 0.6], C.ink); if (L) P.text('t', 5, -1.25, HOT, -4, -12, BOLD); }],
        ['Punto de tangencia', 'El único punto <b>T</b> que comparten la circunferencia y su tangente.', (P, L) => { P.lineABC(3, -4, -20, C.grey, 2); pt(P, 2.4, -3.2, HOT, 'T', L, 4, 22); P.circle(2.4, -3.2, 0.35, HOT, 2); }],
      ],
    },
    elip: {
      range: 7, base: P => { P.ellipse(0, 0, 5, 3, C.ink, 2.2, null, 'rgba(42,93,159,.05)'); [[-4, 0], [4, 0]].forEach(F => P.point(F[0], F[1], C.grey, '')); },
      partes: [
        ['Centro', 'Punto medio entre los focos: <b>C</b>. La elipse es simétrica respecto a él.', (P, L) => pt(P, 0, 0, HOT, 'C', L)],
        ['Focos', "Los dos puntos fijos <b>F'</b> y <b>F</b>. La suma de distancias de P a ellos siempre es 2a.", (P, L) => { pt(P, -4, 0, HOT, "F'", L, -8, -12); pt(P, 4, 0, HOT, 'F', L, -4, -12); }],
        ['Vértices', "Los puntos <b>V'</b> y <b>V</b> donde el eje focal corta a la elipse.", (P, L) => { pt(P, -5, 0, HOT, "V'", L, -24, -8); pt(P, 5, 0, HOT, 'V', L); }],
        ['Eje focal', 'Recta que pasa por los dos focos.', P => P.lineABC(0, 1, 0, HOT, 3.5)],
        ['Eje normal', 'Recta que pasa por el centro y es perpendicular al eje focal.', P => P.lineABC(1, 0, 0, HOT, 3.5)],
        ['Eje mayor', "Segmento <b>V'V</b> que une los vértices. Mide <b>2a</b>.", (P, L) => { seg(P, [-5, 0], [5, 0], HOT); pt(P, -5, 0, HOT, "V'", L, -24, -8); pt(P, 5, 0, HOT, 'V', L); }],
        ['Eje menor', "Segmento <b>B'B</b> del eje normal que queda dentro de la elipse. Mide <b>2b</b>.", (P, L) => { seg(P, [0, -3], [0, 3], HOT); pt(P, 0, -3, HOT, "B'", L, 8, 18); pt(P, 0, 3, HOT, 'B', L); }],
        ['Distancia focal', "Segmento <b>F'F</b> que une los focos. Mide <b>2c</b>.", (P, L) => { seg(P, [-4, 0], [4, 0], HOT); pt(P, -4, 0, HOT, "F'", L, -8, -12); pt(P, 4, 0, HOT, 'F', L, -4, -12); }],
        ['Lado recto', "Cuerda <b>L'L</b> que pasa por un foco y es perpendicular al eje focal. Hay dos y cada una mide <b>2b²/a</b>.", (P, L) => { [-4, 4].forEach(x => seg(P, [x, -1.8], [x, 1.8], HOT)); pt(P, 4, -1.8, HOT, "L'", L, 8, 16); pt(P, 4, 1.8, HOT, 'L', L); }],
        ['Radios vectores', "Los segmentos <b>F'P</b> y <b>FP</b> que unen los focos con un punto P de la elipse. Suman <b>2a</b>.", (P, L) => { const X = [1.4, 2.88]; seg(P, [-4, 0], X, HOT); seg(P, [4, 0], X, HOT); pt(P, ...X, HOT, 'P', L); }],
        ['Cuerda focal', 'Cuerda que pasa por un foco.', (P, L) => { seg(P, [-2.942, -2.425], [4.968, 0.338], HOT); pt(P, 4, 0, HOT, 'F', L, 0, 20); }],
        ['Diámetro', 'Cuerda que pasa por el centro de la elipse.', (P, L) => { const X = [5 * Math.cos(0.9), 3 * Math.sin(0.9)]; seg(P, X, X.map(v => -v), HOT); pt(P, 0, 0, HOT, 'C', L, 8, 16); }],
      ],
    },
    par: {
      range: 7, base: P => { P.parabola(false, -2, 0, 1.5, C.ink, 2.2); P.lineABC(1, 0, 3.5, C.grey, 1.5, [6, 4]); P.point(-0.5, 0, C.grey, ''); },
      partes: [
        ['Vértice', 'Punto medio entre el foco y la directriz: <b>V</b>. Es donde la curva da la vuelta.', (P, L) => pt(P, -2, 0, HOT, 'V', L, -18, -8)],
        ['Foco', 'El punto fijo <b>F</b>, siempre del lado de adentro de la curva.', (P, L) => pt(P, -0.5, 0, HOT, 'F', L)],
        ['Directriz', 'La recta fija <b>D</b>. Cada punto de la parábola está a la misma distancia de ella que del foco.', (P, L) => { P.lineABC(1, 0, 3.5, HOT, 3.5); if (L) P.text('D', -3.5, 5.5, HOT, -20, 0, BOLD); }],
        ['Eje focal', 'Recta que pasa por el foco y es perpendicular a la directriz. La parábola es simétrica respecto a ella.', P => P.lineABC(0, 1, 0, HOT, 3.5)],
        ['Distancia focal', 'Lo que mide de V a F: es <b>|p|</b>. De V a la directriz hay la misma distancia.', (P, L) => { seg(P, [-2, 0], [-0.5, 0], HOT, 5); pt(P, -2, 0, HOT, 'V', L, -18, -8); pt(P, -0.5, 0, HOT, 'F', L); }],
        ['Lado recto', "Cuerda <b>L'L</b> que pasa por el foco y es perpendicular al eje focal. Mide <b>|4p|</b>: dice qué tan abierta es la parábola.", (P, L) => { seg(P, [-0.5, -3], [-0.5, 3], HOT); pt(P, -0.5, -3, HOT, "L'", L, 6, 18); pt(P, -0.5, 3, HOT, 'L', L, -14, -10); }],
        ['Radio vector', 'Segmento <b>FP</b> que une el foco con un punto P de la parábola. Mide lo mismo que de P a la directriz.', (P, L) => { const X = [1.375, 4.5]; seg(P, [-0.5, 0], X, HOT); P.segment(X[0], X[1], -3.5, X[1], C.green, 2.5, [6, 4]); pt(P, ...X, HOT, 'P', L); pt(P, -0.5, 0, HOT, 'F', L, 8, 16); }],
        ['Cuerda', 'Segmento que une dos puntos cualesquiera de la parábola.', P => { seg(P, [-2 + 1 / 6, 1], [2.17, 5], HOT); P.point(-2 + 1 / 6, 1, HOT, ''); P.point(2.17, 5, HOT, ''); }],
        ['Cuerda focal', 'Cuerda que pasa por el foco.', (P, L) => { seg(P, [-1.33, 2], [1.375, -4.5], HOT); P.point(-1.33, 2, HOT, ''); P.point(1.375, -4.5, HOT, ''); pt(P, -0.5, 0, HOT, 'F', L, 8, -6); }],
      ],
    },
    hip: {
      range: 7.5, base: P => { P.hyperbola(0, 0, 3, 2, true, C.ink, 2.2); [-1, 1].forEach(g => P.point(g * Math.sqrt(13), 0, C.grey, '')); },
      partes: [
        ['Centro', 'Punto medio entre los focos: <b>C</b>.', (P, L) => pt(P, 0, 0, HOT, 'C', L)],
        ['Focos', "Los dos puntos fijos <b>F'</b> y <b>F</b>. La diferencia de distancias de P a ellos siempre es 2a.", (P, L) => { pt(P, -Math.sqrt(13), 0, HOT, "F'", L, -20, -10); pt(P, Math.sqrt(13), 0, HOT, 'F', L); }],
        ['Vértices', "Los puntos <b>V'</b> y <b>V</b> donde el eje focal corta a la hipérbola.", (P, L) => { pt(P, -3, 0, HOT, "V'", L, 6, -10); pt(P, 3, 0, HOT, 'V', L, -18, -10); }],
        ['Eje focal', 'Recta que pasa por los dos focos.', P => P.lineABC(0, 1, 0, HOT, 3.5)],
        ['Eje normal', 'Recta que pasa por el centro y es perpendicular al eje focal. No toca a la hipérbola.', P => P.lineABC(1, 0, 0, HOT, 3.5)],
        ['Eje transverso', "Segmento <b>V'V</b> que une los vértices; también se llama eje real. Mide <b>2a</b>.", (P, L) => { seg(P, [-3, 0], [3, 0], HOT); pt(P, -3, 0, HOT, "V'", L, 6, -10); pt(P, 3, 0, HOT, 'V', L, -18, -10); }],
        ['Eje conjugado', "Segmento <b>B'B</b> del eje normal, con centro en C; también se llama eje imaginario. Mide <b>2b</b>.", (P, L) => { P.polygon([[-3, -2], [3, -2], [3, 2], [-3, 2]], C.grey, null, 1.3, [4, 4]); seg(P, [0, -2], [0, 2], HOT); pt(P, 0, -2, HOT, "B'", L, 8, 18); pt(P, 0, 2, HOT, 'B', L); }],
        ['Distancia focal', "Segmento <b>F'F</b> que une los focos. Mide <b>2c</b>.", (P, L) => { const c = Math.sqrt(13); seg(P, [-c, 0], [c, 0], HOT); pt(P, -c, 0, HOT, "F'", L, -20, -10); pt(P, c, 0, HOT, 'F', L); }],
        ['Asíntotas', 'Las dos rectas a las que la hipérbola se acerca cada vez más sin tocarlas. Se cruzan en el centro.', P => [1, -1].forEach(g => P.fn(x => g * 2 * x / 3, HOT, 3.5))],
        ['Rectángulo fundamental', 'Rectángulo de lados <b>2a</b> y <b>2b</b> con centro en C. Sus diagonales son las asíntotas: por eso ayuda a trazar la curva.', P => { P.polygon([[-3, -2], [3, -2], [3, 2], [-3, 2]], HOT, HOT + '14', 3.5); [1, -1].forEach(g => P.fn(x => g * 2 * x / 3, C.grey, 1.5, [5, 5])); }],
        ['Lado recto', "Cuerda <b>L'L</b> que pasa por un foco y es perpendicular al eje focal. Hay dos y cada una mide <b>2b²/a</b>.", (P, L) => { const c = Math.sqrt(13), l = 4 / 3; [-c, c].forEach(x => seg(P, [x, -l], [x, l], HOT)); pt(P, c, -l, HOT, "L'", L, 8, 16); pt(P, c, l, HOT, 'L', L, -16, -8); }],
        ['Radios vectores', "Los segmentos <b>F'P</b> y <b>FP</b> que unen los focos con un punto P de la curva. Su diferencia es <b>2a</b>.", (P, L) => { const c = Math.sqrt(13), X = [3 * Math.cosh(1.1), 2 * Math.sinh(1.1)]; seg(P, [-c, 0], X, HOT); seg(P, [c, 0], X, HOT); pt(P, ...X, HOT, 'P', L); }],
      ],
    },
  };
  function visPartes() {
    Object.entries(PARTES).forEach(([key, cfg]) => {
      const box = $('p-partes-' + key); if (!box) return;
      const N = cfg.partes.length;
      let i = 0, game = null; // game: {i, ops, hecho, bien, total}
      const p = new Plot($('c-partes-' + key), {
        range: cfg.range, zoom: false, numbers: false,
        draw(P) { cfg.base(P); cfg.partes[i][2](P, !game || game.hecho !== null); }
      });
      function pinta() {
        if (!game) {
          box.innerHTML = `<p>Toca cada nombre para verlo pintado de rojo en la figura.</p>
            <div class="partes">${cfg.partes.map((q, j) => `<button type="button" data-j="${j}" aria-pressed="${j === i}" class="${j === i ? 'on' : ''}">${q[0]}</button>`).join('')}</div>
            <div class="out"><b>${cfg.partes[i][0]}</b><div>${cfg.partes[i][1]}</div></div>
            <div class="row"><button type="button" class="reto-btn">🎯 Reto: ¿qué parte es?</button></div>`;
          box.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => { i = +b.dataset.j; pinta(); box.querySelector(`[data-j="${i}"]`).focus({ preventScroll: true }); }; });
          box.querySelector('.reto-btn').onclick = () => { game = { bien: 0, total: 0, hecho: null }; nueva(); };
        } else {
          const h = game.hecho;
          box.innerHTML = `<div class="reto-card${h !== null && h === i ? ' ok' : ''}">
              <div class="reto-q">¿Cómo se llama lo que está pintado de rojo?</div>
              <div class="partes">${game.ops.map(j => `<button type="button" data-j="${j}" class="${h === null ? '' : j === i ? 'bien' : j === h ? 'mal' : ''}"${h === null ? '' : ' disabled'}>${cfg.partes[j][0]}</button>`).join('')}</div>
              ${h === null ? '' : `<div>${h === i ? '✅ ¡Correcto!' : `❌ Es: <b>${cfg.partes[i][0]}</b>.`} ${cfg.partes[i][1]}</div>`}
              <div class="reto-row"><span class="reto-streak">Aciertos: ${game.bien} de ${game.total}</span><span><button type="button" class="sig"${h === null ? ' disabled' : ''}>Siguiente</button> <button type="button" class="ghost sal">Salir</button></span></div></div>`;
          box.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => { game.hecho = +b.dataset.j; game.total++; if (game.hecho === i) game.bien++; pinta(); box.querySelector('.sig').focus({ preventScroll: true }); }; });
          box.querySelector('.sig').onclick = nueva;
          box.querySelector('.sal').onclick = () => { game = null; pinta(); };
        }
        p.render();
      }
      function nueva() {
        let j; do { j = pick(cfg.partes.map((_, q) => q)); } while (j === i);
        i = j; game.hecho = null;
        game.ops = shuffle([i, ...shuffle(cfg.partes.map((_, q) => q).filter(q => q !== i)).slice(0, 3)]);
        pinta();
      }
      pinta();
    });
  }

  /* ---------- Completar el cuadrado ---------- */
  function visCuad() {
    const sb = slider('s-cuad-b'), sp = slider('s-cuad-p', v => `${Math.min(5, Math.max(0, Math.ceil(v - 1e-9)) + 1)} de 5`);
    const play = playButton($('b-cuad'), ['▶ Reproducir', '⏸ Pausa']);
    const svg = $('svg-cuad');
    function draw() {
      const b = sb.v, h = b / 2, p = sp.v, s = 21, X = 8, o = 30;
      const P = (u) => o + u * s;
      const p1 = clamp(p, 0, 1), p2 = ease(clamp(p - 1, 0, 1)), p3 = clamp(p - 2, 0, 1), p4 = clamp(p - 3, 0, 1);
      const gap = 0.5 * clamp(p1 * 2, 0, 1);
      const split = p1 > 0.4;
      const bx = { x: X + h + gap + h / 2, y: X / 2 }, ex = { x: X / 2, y: X + h / 2 };
      const cx = bx.x + (ex.x - bx.x) * p2, cy = bx.y + (ex.y - bx.y) * p2, ang = 90 * p2;
      const T = (x, y, txt, cls = '', extra = '') => `<text x="${P(x)}" y="${P(y)}" class="${cls}" ${extra}>${txt}</text>`;
      let g = '';
      g += `<rect x="${P(0)}" y="${P(0)}" width="${X * s}" height="${X * s}" class="sq-x"/>`;
      g += T(X / 2, X / 2, 'x²', 'lab-in big-in');
      g += `<rect x="${P(X)}" y="${P(0)}" width="${h * s}" height="${X * s}" class="sq-b"/>`;
      g += `<g transform="translate(${P(cx)} ${P(cy)}) rotate(${ang})"><rect x="${-h * s / 2}" y="${-X * s / 2}" width="${h * s}" height="${X * s}" class="sq-b"/></g>`;
      if (split) {
        g += T(X + h / 2, X / 2, `${h}x`, 'lab-in');
        g += T(cx, cy, `${h}x`, 'lab-in');
        if (p2 < 0.05) g += `<line x1="${P(X + h + gap / 2)}" y1="${P(-0.3)}" x2="${P(X + h + gap / 2)}" y2="${P(X + 0.3)}" class="cut"/>`;
      } else {
        g += T(X + h, X / 2, `${b}x`, 'lab-in');
      }
      // medidas
      g += T(X / 2, -0.45, 'x', 'dim');
      g += T(-0.55, X / 2, 'x', 'dim');
      if (split) g += T(X + h / 2, -0.45, String(h), 'dim gold');
      else g += T(X + h, -0.45, String(b), 'dim gold');
      if (p2 > 0.95) g += T(-0.55, X + h / 2, String(h), 'dim gold');
      if (p3 > 0) {
        g += `<rect x="${P(X)}" y="${P(X)}" width="${h * s}" height="${h * s}" class="sq-c" style="opacity:${0.25 + 0.75 * p3}"/>`;
        g += T(X + h / 2, X + h / 2, p3 > 0.5 ? String(h * h) : '?', 'lab-in red');
      }
      if (p4 > 0) {
        g += `<rect x="${P(0)}" y="${P(0)}" width="${(X + h) * s}" height="${(X + h) * s}" class="sq-all" style="opacity:${p4}"/>`;
        g += T((X + h) / 2, X + h + 0.85, `lado: x + ${h}`, 'dim ink', `style="opacity:${p4}"`);
      }
      svg.innerHTML = g;
      const steps = [
        `${tex(`x^2+\\oro{${b}x}`)}: un cuadrado de lado <i>x</i> y un rectángulo de ${b} por <i>x</i>.`,
        `Partimos el rectángulo en dos tiras iguales: ${tex(`\\oro{${b}x}=\\oro{${h}x}+\\oro{${h}x}`)}.`,
        'Pasamos una tira debajo del cuadrado: ¡ya casi es un cuadrado grande!',
        `Falta la esquina: un cuadrito de ${h} × ${h} = ${tex(`\\rojo{${h * h}}`)}. Eso es lo que hay que <b>sumar</b>.`,
        `${tex(`x^2+\\oro{${b}x}+\\rojo{${h * h}}=(x+${h})^2`)}. ¡Cuadrado completo!`,
      ];
      const i = Math.min(4, Math.max(0, Math.ceil(p - 1e-9)));
      $('o-cuad').innerHTML = `<div class="step-n">Paso ${i + 1} de 5</div><div>${steps[i]}</div>
        <div class="hint">Regla: suma ${tex('\\left(\\tfrac{b}{2}\\right)^2')}, el cuadrado de la mitad del número que acompaña a <i>x</i>. Con signo menos funciona igual: ${tex('x^2-6x+9=(x-3)^2')}.</div>`;
    }
    sb.on(() => { play.stop(); draw(); });
    sp.on(() => { play.stop(); draw(); });
    $('b-cuad').onclick = () => {
      if (play.playing) { play.stop(); return; }
      const from = sp.v >= 4 ? 0 : sp.v;
      play.start(9000 * (4 - from) / 4, (q) => { sp.v = from + (4 - from) * q; draw(); });
    };
    draw();
  }

  /* ---------- Parábola con dobleces de papel ---------- */
  function visFold() {
    const N = 41, F = [0, 2];
    const vdc = (i) => { let r = 0, f = 0.5; while (i) { if (i & 1) r += f; i >>= 1; f /= 2; } return r; };
    const xs = Array.from({ length: N }, (_, i) => -8 + 16 * vdc(i)); // orden que reparte los dobleces
    const sq = slider('s-fold', v => String(Math.round(v * N))), kp = $('k-fold-par');
    const play = playButton($('b-fold'), ['▶ Doblar', '⏸ Pausa']);
    const p = new Plot($('c-fold'), {
      range: 8, zoom: false,
      draw(P) {
        P.lineABC(0, 1, 2, C.red, 2.5);
        P.text('recta', -7.6, -2, C.red, 0, 18, '600 12px Inter, sans-serif');
        if (kp.checked) P.fn(x => x * x / 8, C.blue, 2.5, [6, 4]);
        const n = Math.round(sq.v * N);
        for (let i = 0; i < n; i++) {
          const x = xs[i], last = i === n - 1;
          P.lineThrough(x / 2, 0, x / 2 + 4, x, last ? C.blue : '#2a5d9f45', last ? 2.5 : 1.2);
        }
        if (n > 0) {
          const x = xs[n - 1], D = [x, -2], T = [x, x * x / 8];
          P.segment(F[0], F[1], D[0], D[1], C.gold, 1.5, [4, 4]);
          P.segment(T[0], T[1], F[0], F[1], C.green, 2);
          P.segment(T[0], T[1], D[0], D[1], C.green, 2);
          P.point(D[0], D[1], C.gold, 'D');
          P.point(T[0], T[1], C.green, '');
        }
        P.point(F[0], F[1], C.red, 'F');
      }
    });
    function out() {
      const n = Math.round(sq.v * N);
      $('o-fold').innerHTML = `<div><b>${n}</b> dobleces.</div>
        <div>Cada doblez lleva el punto <b style="color:#c2412d">F</b> sobre un punto <b style="color:#b7791f">D</b> de la recta. El pliegue (azul) toca a la parábola en un punto que está a la <b style="color:#2f7d4f">misma distancia</b> de F y de la recta.</div>
        ${n >= N ? '<div class="hint">¡Los dobleces juntos dibujan la parábola sin trazarla! Pruébalo con una hoja de papel encerado.</div>' : ''}`;
    }
    const upd = () => { out(); p.render(); };
    sq.on(() => { play.stop(); upd(); });
    kp.addEventListener('change', upd);
    $('b-fold').onclick = () => {
      if (play.playing) { play.stop(); return; }
      const from = sq.v >= 1 ? 0 : sq.v;
      play.start(9000 * (1 - from), (q) => { sq.v = from + (1 - from) * q; upd(); });
    };
    upd();
  }

  /* ---------- Botones "Ver en la gráfica" de los ejemplos ---------- */
  function ejemplos() {
    document.querySelectorAll('button.ver-graf').forEach(btn => btn.addEventListener('click', () => {
      const lab = LABS[btn.dataset.lab]; if (!lab) return;
      lab.load(JSON.parse(btn.dataset.set));
      const smooth = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      lab.el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
      lab.el.classList.remove('flash'); void lab.el.offsetWidth; lab.el.classList.add('flash');
    }));
  }

  boot.push(ruta, visFan, visPerp, visLocus, visCone, visPartes, visCuad, visFold, ejemplos);
})();
