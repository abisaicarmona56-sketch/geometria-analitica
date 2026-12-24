/* Utilidades compartidas por todos los laboratorios (window.GA). */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function fmt(v, d = 3) {
    if (!isFinite(v)) return v > 0 ? '\\infty' : '-\\infty';
    let r = +v.toFixed(d);
    if (Object.is(r, -0) || Math.abs(r) < 1e-12) r = 0;
    return String(r);
  }

  // Fracción si es "bonita" (denominador ≤ 12), raíz si es √n, si no decimal.
  function nice(v) {
    if (!isFinite(v)) return fmt(v);
    if (Math.abs(v - Math.round(v)) < 1e-9) return fmt(Math.round(v));
    for (let q = 2; q <= 12; q++) {
      const p = Math.round(v * q);
      if (Math.abs(v - p / q) < 1e-9) return (p < 0 ? '-' : '') + `\\tfrac{${Math.abs(p)}}{${q}}`;
    }
    const s = v * v;
    if (Math.abs(s - Math.round(s)) < 1e-9 && Math.round(s) < 1000) {
      let n = Math.round(s), out = 1;
      for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; out *= i; }
      return (v < 0 ? '-' : '') + (out > 1 ? out : '') + `\\sqrt{${n}}` + ` \\approx ${fmt(v)}`;
    }
    return fmt(v);
  }

  // Colores de las fórmulas: los mismos que usan las gráficas.
  const MACROS = {
    '\\rojo': '\\textcolor{##c2412d}{#1}',
    '\\azul': '\\textcolor{##2a5d9f}{#1}',
    '\\verde': '\\textcolor{##2f7d4f}{#1}',
    '\\morado': '\\textcolor{##7a3fa0}{#1}',
    '\\oro': '\\textcolor{##b7791f}{#1}',
    '\\turq': '\\textcolor{##167a7a}{#1}',
  };
  const mathOpts = {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
    throwOnError: false,
    macros: MACROS,
  };

  function tex(s, display) {
    if (window.katex) {
      try { return katex.renderToString(s, { throwOnError: false, displayMode: !!display, macros: MACROS }); } catch (e) { /* */ }
    }
    return s;
  }

  function renderMath(el) {
    if (window.renderMathInElement && el) renderMathInElement(el, mathOpts);
  }

  // Polinomio: [[coef, 'x'], [coef, 'y'], [coef, '']]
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

  function shift(v, h) { // (x - h) con el signo correcto
    if (Math.abs(h) < 1e-10) return v;
    return `(${v} ${h > 0 ? '-' : '+'} ${fmt(Math.abs(h))})`;
  }

  function rows(list) {
    // Una etiqueta entre $...$ se dibuja como fórmula.
    const label = (k) => k.startsWith('$') ? tex(k.slice(1, -1)) : k;
    return list.map(([k, v]) => `<div>${k ? `<span class="k">${label(k)}:</span> ` : ''}${tex(v)}</div>`).join('');
  }

  function slider(id, fmtFn) {
    const el = $(id), out = $('v' + id.slice(1));
    const upd = () => { if (out) out.textContent = fmtFn ? fmtFn(+el.value) : el.value; };
    upd();
    return {
      el,
      get v() { return +el.value; },
      set v(x) { el.value = x; upd(); },
      on(cb) { el.addEventListener('input', () => { upd(); cb(); }); }
    };
  }

  const deg = (r) => r * 180 / Math.PI;
  const rad = (d) => d * Math.PI / 180;
  const ease = (p) => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);

  // Anima de 0 a 1 en `ms` milisegundos; devuelve una función para detenerla.
  function animate(ms, step, done) {
    let start = null, id = 0, stopped = false;
    const f = (now) => {
      if (stopped) return;
      if (start === null) start = now;
      const p = Math.min(1, (now - start) / ms);
      step(p);
      if (p < 1) id = requestAnimationFrame(f); else if (done) done();
    };
    id = requestAnimationFrame(f);
    return () => { stopped = true; cancelAnimationFrame(id); };
  }

  // Botón de reproducir/pausar que controla una animación.
  function playButton(btn, labels = ['▶ Reproducir', '⏸ Pausa']) {
    let stop = null;
    btn.textContent = labels[0];
    return {
      get playing() { return !!stop; },
      start(ms, step, done) {
        this.stop();
        btn.textContent = labels[1];
        stop = animate(ms, step, () => { stop = null; btn.textContent = labels[0]; if (done) done(); });
      },
      stop() { if (stop) { stop(); stop = null; } btn.textContent = labels[0]; },
    };
  }

  // Ejecuta fn solo mientras el elemento está en pantalla (para animaciones continuas).
  function whileVisible(el, fn) {
    let id = 0, visible = false, wanted = false;
    const tick = (t) => { fn(t); id = requestAnimationFrame(tick); };
    const sync = () => {
      cancelAnimationFrame(id); id = 0;
      if (visible && wanted) id = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; sync(); });
    io.observe(el);
    return { set on(v) { wanted = v; sync(); }, get on() { return wanted; } };
  }

  /* Reto "iguala la figura": el estudiante mueve los deslizadores hasta obtener la ecuación pedida. */
  function reto(box, cfg) {
    const state = { active: false, target: null, ghost: false, solved: false, streak: 0 };
    function paint() {
      if (!state.active) {
        box.innerHTML = '<button type="button" class="reto-btn">🎯 Reto: iguala la ecuación</button>';
        box.querySelector('button').onclick = () => { state.active = true; next(); };
        return;
      }
      box.innerHTML = `<div class="reto-card${state.solved ? ' ok' : ''}">
          <div class="reto-q">Mueve los controles hasta obtener:</div>
          <div class="reto-eq">${tex(cfg.tex(state.target), true)}</div>
          <div class="reto-st">${state.solved ? '¡Exacto! 🎉 Lo lograste.' : 'Todavía no coincide… sigue intentando.'}</div>
          <div class="reto-row">
            <label class="chk"><input type="checkbox" class="reto-ghost"${state.ghost ? ' checked' : ''}> Pista: ver la figura</label>
            <span class="reto-streak">Aciertos: ${state.streak}</span>
          </div>
          <div class="reto-row"><button type="button" class="reto-next">Otro reto</button><button type="button" class="ghost reto-exit">Salir</button></div>
        </div>`;
      box.querySelector('.reto-ghost').onchange = (e) => { state.ghost = e.target.checked; cfg.redraw(); };
      box.querySelector('.reto-next').onclick = next;
      box.querySelector('.reto-exit').onclick = () => { state.active = false; state.ghost = false; paint(); cfg.redraw(); };
    }
    function next() {
      let t, tries = 0;
      do { t = cfg.make(); tries++; } while (tries < 30 && cfg.check(t));
      state.target = t; state.solved = false;
      paint(); cfg.redraw();
    }
    state.update = () => {
      if (!state.active) return;
      const ok = cfg.check(state.target);
      if (ok && !state.solved) { state.solved = true; state.streak++; paint(); }
      else if (!ok && state.solved) { state.solved = false; paint(); }
    };
    paint();
    return state;
  }

  // Registro de laboratorios para que los ejemplos puedan cargar sus datos en la gráfica.
  const LABS = {};
  const boot = []; // funciones que se ejecutan al cargar la página

  window.GA = {
    $, fmt, nice, tex, renderMath, poly, shift, rows, slider, deg, rad, ease, rnd, pick, shuffle, gcd,
    animate, playButton, whileVisible, reto, MACROS, mathOpts, LABS, boot,
  };
})();
