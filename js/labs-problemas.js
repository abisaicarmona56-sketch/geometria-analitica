/* Los dos problemas fundamentales: análisis de una ecuación paso a paso e intersección de dos curvas.
   Las listas GA.CURVAS y GA.PARES se pueden ampliar desde otro archivo antes de que cargue la página. */
(function () {
  'use strict';
  const { $, fmt, num, tex, rows, slider, animate, pasos, LABS, CURVAS, PARES, boot } = GA;
  const C = window.PC;
  const labOf = (id) => $(id).closest('.lab');
  const punto = ([x, y]) => `(${num(x)},\\,${num(y)})`;

  // Llena un <select> agrupando las opciones que tengan `grupo`.
  function opciones(sel, list) {
    const grupos = new Map();
    list.forEach(o => { const g = o.grupo || ''; if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(o); });
    grupos.forEach((os, g) => {
      const box = g ? sel.appendChild(Object.assign(document.createElement('optgroup'), { label: g })) : sel;
      os.forEach(o => box.appendChild(Object.assign(document.createElement('option'), { value: o.id, textContent: o.op })));
    });
  }

  /* ---------- Primer problema: análisis de una ecuación ---------- */
  /* Cada curva: eq (TeX), F(x,y), tr (tramos para trazarla), ejeX/ejeY (intercepciones), sim (simetrías respecto
     al eje X, al eje Y y al origen: [¿cumple?, ecuación que resulta]), ext (extensión), as (asíntotas) y tab (tabla). */
  CURVAS.push(
    {
      id: 'homografica', op: 'xy − 2x − y − 2 = 0', eq: 'xy-2x-y-2=0', F: (x, y) => x * y - 2 * x - y - 2,
      tr: [{ x: t => 1 - Math.exp(-t), y: t => 2 - 4 * Math.exp(t), a: -3.5, b: 3 }, { x: t => 1 + Math.exp(-t), y: t => 2 + 4 * Math.exp(t), a: -3.5, b: 3 }],
      ejeX: ['-2x-2=0\\ \\Rightarrow\\ x=-1', [[-1, 0]]], ejeY: ['-y-2=0\\ \\Rightarrow\\ y=-2', [[0, -2]]],
      q: [3, 4], sim: [[0, '-xy-2x+y-2=0'], [0, '-xy+2x-y-2=0'], [0, 'xy+2x+y-2=0']],
      ext: { y: 'y=\\frac{2x+2}{x-1}', x: 'x=\\frac{y+2}{y-2}', vx: 'x\\neq 1', vy: 'y\\neq 2', px: [1], py: [2], nota: 'Un denominador no puede valer 0.' },
      as: { v: [1], h: [2], nota: 'Salen de los denominadores: x − 1 = 0 y y − 2 = 0.' },
      tab: [[-3, 1], [-1, 0], [0, -2], [2, 6], [3, 4], [5, 3]],
    },
    {
      id: 'elipse', op: '9x² + 4y² = 36', eq: '9x^2+4y^2=36', F: (x, y) => 9 * x * x + 4 * y * y - 36, range: 5,
      tr: [{ x: t => 2 * Math.cos(t), y: t => 3 * Math.sin(t), a: 0, b: 2 * Math.PI }],
      ejeX: ['9x^2=36\\ \\Rightarrow\\ x=\\pm2', [[2, 0], [-2, 0]]], ejeY: ['4y^2=36\\ \\Rightarrow\\ y=\\pm3', [[0, 3], [0, -3]]],
      q: [1.2, 2.4], sim: [[1, '9x^2+4y^2=36'], [1, '9x^2+4y^2=36'], [1, '9x^2+4y^2=36']],
      ext: { y: 'y=\\pm\\tfrac32\\sqrt{4-x^2}', x: 'x=\\pm\\tfrac23\\sqrt{9-y^2}', vx: '-2\\le x\\le 2', vy: '-3\\le y\\le 3', nx: [[-Infinity, -2], [2, Infinity]], ny: [[-Infinity, -3], [3, Infinity]], nota: 'Lo que está dentro de una raíz cuadrada no puede ser negativo.' },
      as: { nota: 'No tiene: al despejar no quedan variables en ningún denominador.' },
      tab: [[-2, 0], [0, 3], [1, 2.6], [1, -2.6], [2, 0], [0, -3]],
    },
    {
      id: 'cubica', op: 'x³ − 4x − y = 0', eq: 'x^3-4x-y=0', F: (x, y) => x ** 3 - 4 * x - y, range: 6,
      tr: [{ x: t => t, y: t => t ** 3 - 4 * t, a: -3.6, b: 3.6 }],
      ejeX: ['x(x^2-4)=0\\ \\Rightarrow\\ x=0,\\ x=\\pm2', [[0, 0], [2, 0], [-2, 0]]], ejeY: ['-y=0\\ \\Rightarrow\\ y=0', [[0, 0]]],
      q: [-1, 3], sim: [[0, 'x^3-4x+y=0'], [0, '-x^3+4x-y=0'], [1, '-x^3+4x+y=0\\ \\xrightarrow{\\times(-1)}\\ x^3-4x-y=0']],
      ext: { y: 'y=x^3-4x', vx: 'x\\in\\mathbb R', vy: 'y\\in\\mathbb R', nota: 'No hay raíces cuadradas ni denominadores: se vale cualquier número.' },
      as: { nota: 'No tiene: no hay variables en ningún denominador.' },
      tab: [[-2, 0], [-1, 3], [0, 0], [1, -3], [2, 0], [2.4, 4.224]],
    },
    {
      id: 'campana', op: 'x²y + 4y − 8 = 0', eq: 'x^2y+4y-8=0', F: (x, y) => x * x * y + 4 * y - 8, range: 6,
      tr: [{ x: t => t, y: t => 8 / (t * t + 4), a: -30, b: 30 }],
      ejeX: ['-8=0\\ \\text{(imposible): no corta al eje }X', []], ejeY: ['4y-8=0\\ \\Rightarrow\\ y=2', [[0, 2]]],
      q: [2, 1], sim: [[0, '-x^2y-4y-8=0'], [1, 'x^2y+4y-8=0'], [0, '-x^2y-4y-8=0']],
      ext: { y: 'y=\\frac{8}{x^2+4}', x: 'x=\\pm\\sqrt{\\frac{8-4y}{y}}', vx: 'x\\in\\mathbb R', vy: '0<y\\le 2', ny: [[-Infinity, 0], [2, Infinity]], nota: 'x² + 4 nunca es 0. En la raíz, 8 − 4y y y deben tener el mismo signo.' },
      as: { h: [0], nota: 'Al despejar x, el denominador es y: la asíntota es el propio eje X.' },
      tab: [[-4, 0.4], [-2, 1], [0, 2], [1, 1.6], [2, 1], [4, 0.4]],
    },
    {
      id: 'parabola', op: 'y² − x − 4 = 0', eq: 'y^2-x-4=0', F: (x, y) => y * y - x - 4, range: 6,
      tr: [{ x: t => t * t - 4, y: t => t, a: -4, b: 4 }],
      ejeX: ['-x-4=0\\ \\Rightarrow\\ x=-4', [[-4, 0]]], ejeY: ['y^2=4\\ \\Rightarrow\\ y=\\pm2', [[0, 2], [0, -2]]],
      q: [2.25, 2.5], sim: [[1, 'y^2-x-4=0'], [0, 'y^2+x-4=0'], [0, 'y^2+x-4=0']],
      ext: { y: 'y=\\pm\\sqrt{x+4}', x: 'x=y^2-4', vx: 'x\\ge -4', vy: 'y\\in\\mathbb R', nx: [[-Infinity, -4]], nota: 'Lo que está dentro de una raíz cuadrada no puede ser negativo.' },
      as: { nota: 'No tiene: al despejar no quedan variables en ningún denominador.' },
      tab: [[-4, 0], [-3, 1], [-3, -1], [0, 2], [0, -2], [5, 3], [5, -3]],
    },
    {
      id: 'hiperbola', op: 'x² − y² = 4', eq: 'x^2-y^2=4', F: (x, y) => x * x - y * y - 4, range: 6,
      tr: [{ x: t => 2 * Math.cosh(t), y: t => 2 * Math.sinh(t), a: -2.6, b: 2.6 }, { x: t => -2 * Math.cosh(t), y: t => 2 * Math.sinh(t), a: -2.6, b: 2.6 }],
      ejeX: ['x^2=4\\ \\Rightarrow\\ x=\\pm2', [[2, 0], [-2, 0]]], ejeY: ['-y^2=4\\ \\text{(imposible): no corta al eje }Y', []],
      q: [2.5, 1.5], sim: [[1, 'x^2-y^2=4'], [1, 'x^2-y^2=4'], [1, 'x^2-y^2=4']],
      ext: { y: 'y=\\pm\\sqrt{x^2-4}', x: 'x=\\pm\\sqrt{y^2+4}', vx: 'x\\le -2\\ \\text{o}\\ x\\ge 2', vy: 'y\\in\\mathbb R', nx: [[-2, 2]], nota: 'Entre −2 y 2 la raíz sería de un número negativo: ahí no hay curva.' },
      as: { nota: 'No tiene horizontales ni verticales. Tiene dos inclinadas, y = ±x, que se estudian con la hipérbola.', obl: [1, -1] },
      tab: [[-4, 3.46], [-2, 0], [2, 0], [3, 2.24], [3, -2.24], [4, -3.46]],
    },
  );

  function labAna() {
    const sel = $('s-ana'), o = $('o-ana');
    opciones(sel, CURVAS);
    let q = 1, stop = null; // q: avance del trazado
    const cur = () => CURVAS.find(c => c.id === sel.value) || CURVAS[0];
    const EJES = ['al eje X', 'al eje Y', 'al origen'];
    const espejo = ([x, y]) => [[x, -y], [-x, y], [-x, -y]];
    const p = new Plot($('c-ana'), {
      range: 8,
      draw(P) {
        const c = cur(), i = st.i, big = 99;
        if (i >= 2) { // zonas donde no puede haber curva
          (c.ext.nx || []).forEach(([a, b]) => P.band(a, b, -big, big, 'rgba(194,65,45,.10)'));
          (c.ext.ny || []).forEach(([a, b]) => P.band(-big, big, a, b, 'rgba(194,65,45,.10)'));
        }
        if (i === 2) {
          (c.ext.px || []).forEach(v => { P.segment(v, -big, v, big, C.red, 1.5, [3, 5]); P.text(`x ≠ ${fmt(v)}`, v, P.ymin, C.red, 6, -10); });
          (c.ext.py || []).forEach(v => { P.segment(-big, v, big, v, C.red, 1.5, [3, 5]); P.text(`y ≠ ${fmt(v)}`, P.xmin, v, C.red, 8, -7); });
        }
        if (i >= 3) {
          (c.as.v || []).forEach(v => { P.segment(v, -big, v, big, C.gold, 2.2, [9, 6]); P.text(`x = ${fmt(v)}`, v, P.ymin, C.gold, 6, -10); });
          (c.as.h || []).forEach(v => { P.segment(-big, v, big, v, C.gold, 2.2, [9, 6]); P.text(`y = ${fmt(v)}`, P.xmin, v, C.gold, 8, -7); });
          (c.as.obl || []).forEach(m => P.fn(x => m * x, C.gold + '80', 1.3, [4, 6]));
        }
        c.tr.forEach(t => P.param(t.x, t.y, t.a, t.b, C.blue + '2e', 2, 900));
        if (i === 1) {
          const m = espejo(c.q);
          m.forEach((X, j) => {
            const ok = c.sim[j][0], col = ok ? C.green : C.grey;
            P.segment(c.q[0], c.q[1], X[0], X[1], col, 1.5, [4, 4]);
            P.point(X[0], X[1], col, (ok ? '✓ ' : '✗ ') + ['eje X', 'eje Y', 'origen'][j]);
          });
          P.point(c.q[0], c.q[1], C.ink, 'P', true);
        }
        if (i === 4) {
          c.tr.forEach(t => P.param(t.x, t.y, t.a, t.a + (t.b - t.a) * q, C.blue, 3, 900));
          if (q >= 1) c.tab.forEach(X => P.point(X[0], X[1], C.blue, ''));
        }
        [...c.ejeX[1], ...c.ejeY[1]].forEach(X => P.point(X[0], X[1], C.red, i === 0 ? `(${fmt(X[0], 2)}, ${fmt(X[1], 2)})` : ''));
      }
    });
    const st = pasos($('p-ana'), ['Intercepciones', 'Simetría', 'Extensión', 'Asíntotas', 'Trazado'], ir);

    function out() {
      const c = cur(), i = st.i;
      const sims = c.sim.map((s, j) => s[0] ? EJES[j] : '').filter(Boolean);
      const asin = [...(c.as.v || []).map(v => `x=${num(v)}`), ...(c.as.h || []).map(v => `y=${num(v)}`)];
      const head = `<div class="eq-mid">${tex(c.eq)}</div>`;
      const html = [
        () => `<div>Un punto del <b>eje X</b> tiene ${tex('y=0')}; uno del <b>eje Y</b> tiene ${tex('x=0')}.</div>` + rows([['Con el eje X (y = 0)', c.ejeX[0]], ['Con el eje Y (x = 0)', c.ejeY[0]]]),
        () => '<div>Cambia los signos y mira si la ecuación queda <b>igual</b>:</div>' + ['$y\\to -y$', '$x\\to -x$', '$x\\to -x,\\ y\\to -y$'].map((k, j) =>
          `<div>${c.sim[j][0] ? '✅' : '❌'} ${tex(k.slice(1, -1))}: ${tex(c.sim[j][1])} <span class="k">— ${c.sim[j][0] ? 'sí es' : 'no es'} simétrica respecto ${EJES[j]}</span></div>`).join('') +
          '<div class="hint">En la gráfica, P se refleja: si el reflejo cae sobre la curva, hay simetría.</div>',
        () => '<div>Despeja cada variable y revisa qué valores se permiten:</div>' + rows([...(c.ext.y ? [['Despejando y', c.ext.y]] : []), ['Valores de x', c.ext.vx], ...(c.ext.x ? [['Despejando x', c.ext.x]] : []), ['Valores de y', c.ext.vy]]) +
          `<div class="hint">${c.ext.nota} ${c.ext.nx || c.ext.ny ? 'En las zonas rojas no puede haber curva.' : ''}</div>`,
        () => (asin.length ? rows([[asin.length > 1 ? 'Asíntotas' : 'Asíntota', `\\oro{${asin.join(',\\quad ')}}`]]) : '<div><b>Sin asíntotas horizontales ni verticales.</b></div>') + `<div class="hint">${c.as.nota}</div>`,
        () => `<div>Con todo lo anterior ya sabes por dónde va la curva. Unos cuantos puntos más y listo:</div>
          <div class="tabla-xy"><table><tr><th>x</th>${c.tab.map(X => `<td>${fmt(X[0], 2)}</td>`).join('')}</tr><tr><th>y</th>${c.tab.map(X => `<td>${fmt(X[1], 2)}</td>`).join('')}</tr></table></div>
          <div class="k">Resumen</div>` + rows([
          ['Intercepciones', [...new Set([...c.ejeX[1], ...c.ejeY[1]].map(punto))].join(',\\ ') || '\\text{no tiene}'],
          ['Simetría', `\\text{${sims.length ? 'respecto ' + sims.join(', ') : 'no tiene'}}`],
          ['Extensión', `${c.ext.vx};\\quad ${c.ext.vy}`],
          ['Asíntotas', asin.length ? asin.join(',\\ ') : '\\text{no tiene}'],
        ]),
      ];
      o.innerHTML = head + html[i]();
      $('b-ana-sig').textContent = i === 4 ? '↺ Volver al paso 1' : 'Siguiente paso →';
    }
    function ir() {
      if (stop) { stop(); stop = null; }
      const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (st.i === 4 && !calm) { q = 0; stop = animate(2600, v => { q = v; p.render(); }, () => { stop = null; }); } else q = 1;
      out(); p.render();
    }
    const nueva = (i) => { p.range = p.range0 = cur().range || 8; p._resize(); st.go(i); };
    sel.addEventListener('change', () => nueva(0));
    $('b-ana-sig').onclick = () => st.go((st.i + 1) % 5);
    LABS.ana = { el: labOf('c-ana'), load(d) { sel.value = d.id; nueva(d.paso ?? 4); } };
    nueva(0);
  }

  /* ---------- Intersección de dos curvas ---------- */
  /* Cada pareja: e1, e2 (TeX), F1, F2 (valen 0 sobre cada curva), c1 (recorrido de la primera), sol y proc (procedimiento). */
  PARES.push(
    {
      id: 'circ-recta', op: 'Circunferencia y recta', e1: 'x^2+y^2=25', e2: 'x-y+1=0', range: 7,
      F1: (x, y) => x * x + y * y - 25, F2: (x, y) => x - y + 1, c1: { x: t => 5 * Math.cos(t), y: t => 5 * Math.sin(t), a: 0, b: 2 * Math.PI },
      sol: [[3, 4], [-4, -3]],
      proc: ['\\text{Despeja y en la recta: } y=x+1', '\\text{Sustituye: } x^2+(x+1)^2=25', '2x^2+2x-24=0\\ \\Rightarrow\\ x^2+x-12=0', '(x-3)(x+4)=0\\ \\Rightarrow\\ x=3,\\ x=-4', 'y=x+1\\ \\Rightarrow\\ (3,4)\\ \\text{y}\\ (-4,-3)'],
    },
    {
      id: 'parab-recta', op: 'Parábola y recta', e1: 'y^2=4x', e2: '2x-y-4=0', range: 7,
      F1: (x, y) => y * y - 4 * x, F2: (x, y) => 2 * x - y - 4, c1: { x: t => t * t / 4, y: t => t, a: -5.2, b: 5.2 },
      sol: [[1, -2], [4, 4]],
      proc: ['\\text{Despeja y en la recta: } y=2x-4', '\\text{Sustituye: } (2x-4)^2=4x', '4x^2-20x+16=0\\ \\Rightarrow\\ x^2-5x+4=0', '(x-1)(x-4)=0\\ \\Rightarrow\\ x=1,\\ x=4', 'y=2x-4\\ \\Rightarrow\\ (1,-2)\\ \\text{y}\\ (4,4)'],
    },
    {
      id: 'circ-hip', op: 'Circunferencia e hipérbola', e1: 'x^2+y^2=20', e2: 'xy=8', range: 7,
      F1: (x, y) => x * x + y * y - 20, F2: (x, y) => x * y - 8, c1: { x: t => Math.sqrt(20) * Math.cos(t), y: t => Math.sqrt(20) * Math.sin(t), a: 0, b: 2 * Math.PI },
      sol: [[4, 2], [2, 4], [-2, -4], [-4, -2]],
      proc: ['\\text{Despeja: } y=\\tfrac 8x', '\\text{Sustituye: } x^2+\\tfrac{64}{x^2}=20\\ \\xrightarrow{\\times x^2}\\ x^4-20x^2+64=0', '(x^2-16)(x^2-4)=0\\ \\Rightarrow\\ x=\\pm4,\\ x=\\pm2', 'y=\\tfrac 8x\\ \\Rightarrow\\ (4,2),\\ (-4,-2),\\ (2,4),\\ (-2,-4)'],
    },
    {
      id: 'dos-parab', op: 'Dos parábolas', e1: 'y=x^2-4', e2: 'y=2x-x^2', range: 6,
      F1: (x, y) => x * x - 4 - y, F2: (x, y) => 2 * x - x * x - y, c1: { x: t => t, y: t => t * t - 4, a: -3, b: 3 },
      sol: [[2, 0], [-1, -3]],
      proc: ['\\text{Iguala las dos y: } x^2-4=2x-x^2', '2x^2-2x-4=0\\ \\Rightarrow\\ x^2-x-2=0', '(x-2)(x+1)=0\\ \\Rightarrow\\ x=2,\\ x=-1', 'y=x^2-4\\ \\Rightarrow\\ (2,0)\\ \\text{y}\\ (-1,-3)'],
    },
    {
      id: 'tangente', op: 'Se tocan en un solo punto', e1: 'y=x^2', e2: '2x-y-1=0', range: 5,
      F1: (x, y) => x * x - y, F2: (x, y) => 2 * x - y - 1, c1: { x: t => t, y: t => t * t, a: -2.2, b: 2.2 },
      sol: [[1, 1]],
      proc: ['\\text{Sustituye } y=x^2: \\ 2x-x^2-1=0', 'x^2-2x+1=0\\ \\Rightarrow\\ (x-1)^2=0', '\\text{Una sola solución: } x=1,\\ y=1', '\\text{La recta es }\\textbf{tangente}\\text{ a la parábola en }(1,1)'],
    },
    {
      id: 'nada', op: 'No se cortan', e1: 'x^2+y^2=4', e2: 'x-y+5=0', range: 7,
      F1: (x, y) => x * x + y * y - 4, F2: (x, y) => x - y + 5, c1: { x: t => 2 * Math.cos(t), y: t => 2 * Math.sin(t), a: 0, b: 2 * Math.PI },
      sol: [],
      proc: ['\\text{Despeja y sustituye: } x^2+(x+5)^2=4', '2x^2+10x+21=0', 'b^2-4ac=100-168=-68<0', '\\text{No hay solución real: las curvas no se cortan}'],
    },
  );

  function labInt() {
    const sel = $('s-int'), t = slider('s-int-t', v => Math.round(v * 100) + '%'), o = $('o-int'), kv = $('k-int-ver');
    opciones(sel, PARES);
    let found = new Set(), X = [0, 0], hit = -1;
    const cur = () => PARES.find(c => c.id === sel.value) || PARES[0];
    const p = new Plot($('c-int'), {
      range: 7,
      draw(P) {
        const c = cur();
        P.implicit(c.F1, C.blue, 2.8, 2.5); P.implicit(c.F2, C.red, 2.8, 2.5);
        c.sol.forEach((S, i) => { if (found.has(i) || kv.checked) P.point(S[0], S[1], C.purple, `(${fmt(S[0], 2)}, ${fmt(S[1], 2)})`); });
        P.point(X[0], X[1], hit >= 0 ? C.green : C.ink, hit >= 0 ? '' : 'P', true);
      }
    });
    function mueve() { // P recorre la curva azul; cerca de una solución se "pega" a ella
      const c = cur(), s = c.c1.a + (c.c1.b - c.c1.a) * t.v;
      X = [c.c1.x(s), c.c1.y(s)];
      hit = c.sol.findIndex(S => Math.hypot(S[0] - X[0], S[1] - X[1]) < p.range * 0.03);
      if (hit >= 0) { X = c.sol[hit]; found.add(hit); }
    }
    function out() {
      const c = cur(), v = c.F2(X[0], X[1]), n = c.sol.length, pos = 50 + 48 * Math.tanh(v / 8), ok = hit >= 0;
      let msg;
      if (ok) msg = `<div><b>✅ ¡Aquí se cortan!</b> ${tex(`P${punto(X)}`)} cumple las dos ecuaciones.</div>`;
      else if (!n) msg = `<div>${t.v >= 0.98 ? '<b>Recorriste toda la curva y nunca llegó a 0</b>: no se cortan.' : 'Recorre toda la curva azul: ¿llega a 0 alguna vez?'}</div>`;
      else msg = '<div>P cumple la ecuación azul, pero todavía no la roja.</div>';
      o.innerHTML = rows([['Azul', `\\azul{${c.e1}}`], ['Roja', `\\rojo{${c.e2}}`]]) +
        `<div class="k">La ecuación roja vale 0 solo sobre la curva roja. En P vale <b>${fmt(v, 2)}</b>:</div>
        <div class="gauge${ok ? ' ok' : ''}" role="img" aria-label="Valor de la segunda ecuación en P: ${fmt(v, 2)}"><i></i><b style="left:${pos}%"></b><span>0</span></div>${msg}
        <div class="hint">${n ? `Puntos encontrados: ${found.size} de ${n}` : 'Esta pareja no tiene puntos en común.'}</div>
        <details class="solution"><summary>Ver el procedimiento</summary>${rows(c.proc.map(r => ['', r]))}</details>`;
    }
    const upd = () => { mueve(); const open = o.querySelector('details')?.open; out(); if (open) o.querySelector('details').open = true; p.render(); };
    const nueva = () => { found = new Set(); p.range = p.range0 = cur().range || 7; p._resize(); t.v = 0.12; mueve(); found.clear(); out(); p.render(); };
    t.on(upd); sel.addEventListener('change', nueva); kv.addEventListener('change', () => p.render());
    LABS.int = {
      el: labOf('c-int'),
      load(d) {
        sel.value = d.id; nueva(); kv.checked = true;
        const { c1, sol } = cur();
        if (sol.length) { // P empieza justo en la primera solución
          let best = 0, m = Infinity;
          for (let q = 0; q <= 1; q += 0.001) { const s = c1.a + (c1.b - c1.a) * q, e = Math.hypot(c1.x(s) - sol[0][0], c1.y(s) - sol[0][1]); if (e < m) { m = e; best = q; } }
          t.v = best; mueve();
        }
        found = new Set(sol.keys()); out(); o.querySelector('details').open = true; p.render();
      }
    };
    nueva();
  }

  GA.opciones = opciones;
  boot.push(labAna, labInt);
})();
