/* Motor de gráficas ligero para el plano cartesiano (canvas 2D). */
(function (global) {
  'use strict';

  const COLORS = {
    red: '#c2412d', blue: '#2a5d9f', green: '#2f7d4f', purple: '#7a3fa0',
    gold: '#b7791f', ink: '#1f2430', grey: '#8a8f9c', teal: '#167a7a'
  };

  function niceStep(span, target) {
    const raw = span / target;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }

  function fmtTick(v, step) {
    const d = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
    return (+v.toFixed(d)).toString().replace('-', '−');
  }

  class Plot {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.range = opts.range || 10; // semiancho de la vista
      this.range0 = this.range;
      this.cx = this.cx0 = opts.cx || 0;
      this.cy = this.cy0 = opts.cy || 0;
      this.numbers = opts.numbers !== false;
      this.ticks = opts.ticks || 10; // cantidad aproximada de marcas en el eje
      this.points = [];   // puntos arrastrables
      this.draw = opts.draw || (() => {});
      this.onChange = opts.onChange || (() => {});
      this.onClick = opts.onClick || null;
      this.dragging = null;
      this.dashOffset = 0;
      this.snap = opts.snap !== undefined ? opts.snap : 0.5;
      if (opts.zoom !== false) this._zoomButtons();
      this._resize();
      this._bind();
      this._ro = new ResizeObserver(() => { this._resize(); this.render(); });
      this._ro.observe(canvas);
    }

    _zoomButtons() {
      const wrap = document.createElement('div');
      wrap.className = 'plot-wrap';
      this.canvas.parentNode.insertBefore(wrap, this.canvas);
      wrap.appendChild(this.canvas);
      const bar = document.createElement('div');
      bar.className = 'zoom';
      const mk = (txt, label, fn) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = txt; b.title = label; b.setAttribute('aria-label', label);
        b.addEventListener('click', fn);
        bar.appendChild(b);
      };
      mk('+', 'Acercar', () => this.zoomBy(1 / 1.25));
      mk('−', 'Alejar', () => this.zoomBy(1.25));
      mk('⟲', 'Vista original', () => { this.auto = false; this.range = this.range0; this.cx = this.cx0; this.cy = this.cy0; this._resize(); this.render(); });
      wrap.appendChild(bar);
    }

    // Aleja la vista lo necesario para que se vean todos los puntos dados.
    fit(...pts) {
      const need = Math.max(...pts.map(([x, y]) => Math.max(Math.abs(x - this.cx), Math.abs(y - this.cy)))) * 1.2;
      if (need > this.range) { this.range = Math.ceil(need); this._resize(); }
    }

    // Acerca o aleja la vista a un ejemplo, sin mover el centro. Si luego se cambia un control, follow() la abre cuando haga falta.
    focus(pts, min = 4, pad = 1.35) {
      const need = Math.max(...pts.map(([x, y]) => Math.max(Math.abs(x - this.cx0), Math.abs(y - this.cy0)))) * pad;
      this.cx = this.cx0; this.cy = this.cy0; this.auto = true;
      this.range = Math.max(min, Math.ceil(need)); this._resize();
    }

    follow(pts) { if (this.auto) this.fit(...pts); }

    // Centra la vista en los puntos dados y ajusta el acercamiento para que quepan todos.
    frame(pts, min = 4, pad = 1.2) {
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      this.cx = this.cx0 = (x0 + x1) / 2; this.cy = this.cy0 = (y0 + y1) / 2;
      this.range = this.range0 = Math.max(min, (x1 - x0) / 2 * pad, (y1 - y0) / 2 * pad);
      this._resize();
    }

    zoomBy(f) {
      this.auto = false;
      this.range = Math.min(200, Math.max(1, this.range * f));
      this._resize(); this.render();
    }

    _resize() {
      const r = this.canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(120, r.width || 400), h = Math.max(120, r.height || 400);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.w = w; this.h = h;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.scale = Math.min(w, h) / (2 * this.range);
    }

    X(x) { return this.w / 2 + (x - this.cx) * this.scale; }
    Y(y) { return this.h / 2 - (y - this.cy) * this.scale; }
    invX(px) { return (px - this.w / 2) / this.scale + this.cx; }
    invY(py) { return -(py - this.h / 2) / this.scale + this.cy; }
    get xmin() { return this.invX(0); }
    get xmax() { return this.invX(this.w); }
    get ymin() { return this.invY(this.h); }
    get ymax() { return this.invY(0); }

    addPoint(name, x, y, color = COLORS.red) {
      const p = { name, x, y, color };
      this.points.push(p);
      return p;
    }

    _evtPos(e) {
      const r = this.canvas.getBoundingClientRect();
      return { px: e.clientX - r.left, py: e.clientY - r.top };
    }

    _nearest(px, py, radius) {
      let best = null, bd = radius;
      for (const p of this.points) {
        const d = Math.hypot(this.X(p.x) - px, this.Y(p.y) - py);
        if (d < bd) { bd = d; best = p; }
      }
      return best;
    }

    _bind() {
      const c = this.canvas;
      let down = null;
      // En pantallas táctiles: solo se bloquea el desplazamiento si el dedo empieza sobre un punto.
      c.addEventListener('touchstart', (e) => {
        const t = e.touches[0], r = c.getBoundingClientRect();
        if (this._nearest(t.clientX - r.left, t.clientY - r.top, 26)) e.preventDefault();
      }, { passive: false });
      c.addEventListener('pointerdown', (e) => {
        const { px, py } = this._evtPos(e);
        const best = this._nearest(px, py, e.pointerType === 'touch' ? 26 : 14);
        if (best) {
          this.dragging = best;
          try { c.setPointerCapture(e.pointerId); } catch (err) { /* */ }
          e.preventDefault();
        } else {
          down = { px, py };
        }
      });
      c.addEventListener('pointermove', (e) => {
        const { px, py } = this._evtPos(e);
        if (this.dragging) {
          let x = this.invX(px), y = this.invY(py);
          if (this.snap) { x = Math.round(x / this.snap) * this.snap; y = Math.round(y / this.snap) * this.snap; }
          this.dragging.x = +x.toFixed(4); this.dragging.y = +y.toFixed(4);
          this.onChange(this.dragging);
          this.render();
        } else if (e.pointerType === 'mouse') {
          c.style.cursor = this._nearest(px, py, 14) ? 'grab' : (this.onClick ? 'crosshair' : 'default');
        }
      });
      c.addEventListener('pointerup', (e) => {
        if (!this.dragging && down && this.onClick) {
          const { px, py } = this._evtPos(e);
          if (Math.hypot(px - down.px, py - down.py) < 8) this.onClick(this.invX(px), this.invY(py));
        }
        this.dragging = null; down = null;
      });
      c.addEventListener('pointercancel', () => { this.dragging = null; down = null; });
      // Zoom con Ctrl + rueda (o gesto de pellizco en el panel táctil); la rueda sola desplaza la página.
      c.addEventListener('wheel', (e) => {
        if (!(e.ctrlKey || e.metaKey)) return;
        e.preventDefault();
        this.zoomBy(e.deltaY > 0 ? 1.1 : 1 / 1.1);
      }, { passive: false });
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      this._grid();
      this.draw(this);
      for (const p of this.points) this.point(p.x, p.y, p.color, p.name, true);
    }

    _grid() {
      const ctx = this.ctx;
      const step = niceStep(this.xmax - this.xmin, this.ticks);
      const minor = step / 5;
      ctx.lineWidth = 1;
      ctx.setLineDash([]);
      // menores
      ctx.strokeStyle = '#f1ede3';
      ctx.beginPath();
      for (let x = Math.ceil(this.xmin / minor) * minor; x <= this.xmax; x += minor) { const X = Math.round(this.X(x)) + .5; ctx.moveTo(X, 0); ctx.lineTo(X, this.h); }
      for (let y = Math.ceil(this.ymin / minor) * minor; y <= this.ymax; y += minor) { const Y = Math.round(this.Y(y)) + .5; ctx.moveTo(0, Y); ctx.lineTo(this.w, Y); }
      ctx.stroke();
      // mayores
      ctx.strokeStyle = '#e2dccb';
      ctx.beginPath();
      for (let x = Math.ceil(this.xmin / step) * step; x <= this.xmax; x += step) { const X = Math.round(this.X(x)) + .5; ctx.moveTo(X, 0); ctx.lineTo(X, this.h); }
      for (let y = Math.ceil(this.ymin / step) * step; y <= this.ymax; y += step) { const Y = Math.round(this.Y(y)) + .5; ctx.moveTo(0, Y); ctx.lineTo(this.w, Y); }
      ctx.stroke();
      // ejes
      ctx.strokeStyle = '#1f2430';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const ox = this.X(0), oy = this.Y(0);
      ctx.moveTo(0, oy); ctx.lineTo(this.w, oy);
      ctx.moveTo(ox, 0); ctx.lineTo(ox, this.h);
      ctx.stroke();
      ctx.fillStyle = '#1f2430';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('x', this.w - 12, oy - 6);
      ctx.fillText('y', ox + 6, 12);
      if (!this.numbers) return;
      ctx.font = '10.5px ui-monospace, Menlo, monospace';
      ctx.fillStyle = '#6b7080';
      ctx.textAlign = 'center';
      const lyLab = Math.min(Math.max(oy + 13, 12), this.h - 4);
      for (let x = Math.ceil(this.xmin / step) * step; x <= this.xmax; x += step) {
        if (Math.abs(x) < step / 2) continue;
        ctx.fillText(fmtTick(x, step), this.X(x), lyLab);
      }
      ctx.textAlign = 'right';
      const lxLab = Math.min(Math.max(ox - 4, 28), this.w - 4);
      for (let y = Math.ceil(this.ymin / step) * step; y <= this.ymax; y += step) {
        if (Math.abs(y) < step / 2) continue;
        ctx.fillText(fmtTick(y, step), lxLab, this.Y(y) + 3.5);
      }
      ctx.textAlign = 'left';
    }

    _style(color, width, dash) {
      const ctx = this.ctx;
      ctx.strokeStyle = color || COLORS.blue;
      ctx.lineWidth = width || 2;
      ctx.setLineDash(dash || []);
      ctx.lineDashOffset = dash ? this.dashOffset : 0;
    }

    segment(x1, y1, x2, y2, color, width, dash) {
      const ctx = this.ctx;
      this._style(color, width, dash);
      ctx.beginPath(); ctx.moveTo(this.X(x1), this.Y(y1)); ctx.lineTo(this.X(x2), this.Y(y2)); ctx.stroke();
      ctx.setLineDash([]);
    }

    /* Flecha de (x1,y1) a (x2,y2) */
    arrow(x1, y1, x2, y2, color, width = 2.5, head = 10) {
      const ctx = this.ctx;
      const X1 = this.X(x1), Y1 = this.Y(y1), X2 = this.X(x2), Y2 = this.Y(y2);
      const len = Math.hypot(X2 - X1, Y2 - Y1);
      if (len < 1) return;
      const ux = (X2 - X1) / len, uy = (Y2 - Y1) / len;
      const hh = Math.min(head, len * 0.6);
      this._style(color, width);
      ctx.beginPath(); ctx.moveTo(X1, Y1); ctx.lineTo(X2 - ux * hh * 0.7, Y2 - uy * hh * 0.7); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(X2, Y2);
      ctx.lineTo(X2 - ux * hh - uy * hh * 0.5, Y2 - uy * hh + ux * hh * 0.5);
      ctx.lineTo(X2 - ux * hh + uy * hh * 0.5, Y2 - uy * hh - ux * hh * 0.5);
      ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
    }

    /* Recta Ax + By + C = 0 */
    lineABC(A, B, C, color, width, dash) {
      const big = (this.range + Math.abs(this.cx) + Math.abs(this.cy)) * 4;
      if (Math.abs(B) > 1e-12) {
        const f = (x) => (-A * x - C) / B;
        if (Math.abs(A / B) > 1e3) { const x = -C / A; this.segment(x, -big, x, big, color, width, dash); return; }
        this.segment(-big, f(-big), big, f(big), color, width, dash);
      } else if (Math.abs(A) > 1e-12) {
        const x = -C / A;
        this.segment(x, -big, x, big, color, width, dash);
      }
    }

    lineThrough(x1, y1, x2, y2, color, width, dash) {
      this.lineABC(y2 - y1, x1 - x2, x2 * y1 - x1 * y2, color, width, dash);
    }

    fn(f, color, width, dash) {
      const ctx = this.ctx;
      this._style(color, width, dash);
      ctx.beginPath();
      let pen = false, prevY = null;
      const n = Math.ceil(this.w * 1.5);
      for (let i = 0; i <= n; i++) {
        const x = this.xmin + (this.xmax - this.xmin) * i / n;
        const y = f(x);
        if (!isFinite(y) || (prevY !== null && Math.abs(y - prevY) > (this.ymax - this.ymin) * 2)) { pen = false; prevY = isFinite(y) ? y : null; continue; }
        const X = this.X(x), Y = Math.max(-1e4, Math.min(1e4, this.Y(y)));
        if (pen) ctx.lineTo(X, Y); else { ctx.moveTo(X, Y); pen = true; }
        prevY = y;
      }
      ctx.stroke(); ctx.setLineDash([]);
    }

    param(fx, fy, t0, t1, color, width, n = 800, dash) {
      const ctx = this.ctx;
      this._style(color, width, dash);
      ctx.beginPath();
      let pen = false;
      const lim = (this.range + Math.abs(this.cx) + Math.abs(this.cy)) * 20;
      for (let i = 0; i <= n; i++) {
        const t = t0 + (t1 - t0) * i / n;
        const x = fx(t), y = fy(t);
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > lim || Math.abs(y) > lim) { pen = false; continue; }
        if (pen) ctx.lineTo(this.X(x), this.Y(y)); else { ctx.moveTo(this.X(x), this.Y(y)); pen = true; }
      }
      ctx.stroke(); ctx.setLineDash([]);
    }

    /* Polilínea a partir de una lista de puntos [x, y] (null corta el trazo) */
    path(pts, color, width, dash) {
      const ctx = this.ctx;
      this._style(color, width, dash);
      ctx.beginPath();
      let pen = false;
      for (const p of pts) {
        if (!p) { pen = false; continue; }
        if (pen) ctx.lineTo(this.X(p[0]), this.Y(p[1])); else { ctx.moveTo(this.X(p[0]), this.Y(p[1])); pen = true; }
      }
      ctx.stroke(); ctx.setLineDash([]);
    }

    polar(r, t0, t1, color, width, n = 1500) {
      this.param(t => r(t) * Math.cos(t), t => r(t) * Math.sin(t), t0, t1, color, width, n);
    }

    circle(h, k, r, color, width, fill, dash) {
      const ctx = this.ctx;
      this._style(color, width, dash);
      ctx.beginPath();
      ctx.arc(this.X(h), this.Y(k), Math.abs(r) * this.scale, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.stroke(); ctx.setLineDash([]);
    }

    ellipse(h, k, rx, ry, color, width, dash, fill) {
      const ctx = this.ctx;
      this._style(color, width, dash);
      ctx.beginPath();
      ctx.ellipse(this.X(h), this.Y(k), rx * this.scale, ry * this.scale, 0, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.stroke(); ctx.setLineDash([]);
    }

    /* Hipérbola completa (ambas ramas); horiz: eje transverso horizontal */
    hyperbola(h, k, a, b, horiz, color, width, dash, s = 4) {
      for (const g of [1, -1]) {
        if (horiz) this.param(t => h + g * a * Math.cosh(t), t => k + b * Math.sinh(t), -s, s, color, width, 600, dash);
        else this.param(t => h + b * Math.sinh(t), t => k + g * a * Math.cosh(t), -s, s, color, width, 600, dash);
      }
    }

    /* Parábola de vértice (h,k) y distancia dirigida p del vértice al foco; vert: eje vertical */
    parabola(vert, h, k, p, color, width, dash) {
      const L = (this.range + Math.abs(this.cx) + Math.abs(this.cy)) * 2 + Math.abs(vert ? h : k);
      if (vert) this.param(t => h + t, t => k + t * t / (4 * p), -L, L, color, width, 1600, dash);
      else this.param(t => h + t * t / (4 * p), t => k + t, -L, L, color, width, 1600, dash);
    }

    /* Franja sombreada: x entre x0 y x1, y entre y0 y y1 (±Infinity = hasta el borde) */
    band(x0, x1, y0, y1, fill) {
      const ctx = this.ctx;
      const X0 = Math.max(0, this.X(Math.max(x0, this.xmin))), X1 = Math.min(this.w, this.X(Math.min(x1, this.xmax)));
      const Y0 = Math.max(0, this.Y(Math.min(y1, this.ymax))), Y1 = Math.min(this.h, this.Y(Math.max(y0, this.ymin)));
      if (X1 <= X0 || Y1 <= Y0) return;
      ctx.fillStyle = fill; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    }

    /* Marca de ángulo recto en la esquina c, con lados en las direcciones unitarias u y w */
    rightAngle(c, u, w, color) {
      const s = 11 / this.scale;
      this.path([[c[0] + u[0] * s, c[1] + u[1] * s], [c[0] + (u[0] + w[0]) * s, c[1] + (u[1] + w[1]) * s], [c[0] + w[0] * s, c[1] + w[1] * s]], color, 1.3);
    }

    /* Etiqueta junto al borde por donde sale la recta que pasa por (x,y) con dirección (ux,uy) */
    lineLabel(s, x, y, ux, uy, color) {
      const m = 20 / this.scale, L = Math.hypot(ux, uy);
      let t0 = -Infinity, t1 = Infinity;
      for (const [d, a, b] of [[ux, this.xmin + m - x, this.xmax - m - x], [uy, this.ymin + m - y, this.ymax - m - y]]) {
        if (Math.abs(d) < 1e-12) { if (a > 0 || b < 0) return; continue; }
        t0 = Math.max(t0, Math.min(a / d, b / d)); t1 = Math.min(t1, Math.max(a / d, b / d));
      }
      if (!(t0 < t1)) return;
      const corner = (t) => this.X(x + ux * t) > this.w - 60 && this.Y(y + uy * t) < 125; // ahí están los botones de zoom
      const t = corner(t1) ? t0 : t1;
      this.text(s, x + ux * t, y + uy * t, color, uy / L * 14, ux / L * 14 + 4, '700 15px Inter, system-ui, sans-serif', 'center');
    }

    /* Arco con punta de flecha, de a0 a a1 (radianes, antihorario); r en pixeles */
    arcArrow(x, y, r, a0, a1, color, width = 2) {
      this.arc(x, y, r, a0, a1, color, width);
      if (Math.abs(a1 - a0) * r < 12) return;
      const ctx = this.ctx, X = this.X(x) + r * Math.cos(a1), Y = this.Y(y) - r * Math.sin(a1);
      const d = (a1 > a0 ? 1 : -1), tx = -Math.sin(a1) * d, ty = -Math.cos(a1) * d; // dirección de avance en pantalla
      ctx.beginPath(); ctx.moveTo(X + tx * 4, Y + ty * 4);
      ctx.lineTo(X - tx * 6 - ty * 5, Y - ty * 6 + tx * 5); ctx.lineTo(X - tx * 6 + ty * 5, Y - ty * 6 - tx * 5);
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    }

    polygon(pts, color, fill, width, dash) {
      const ctx = this.ctx;
      this._style(color, width || 2, dash);
      ctx.beginPath();
      pts.forEach(([x, y], i) => i ? ctx.lineTo(this.X(x), this.Y(y)) : ctx.moveTo(this.X(x), this.Y(y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (color) ctx.stroke();
      ctx.setLineDash([]);
    }

    /* Curva implícita F(x,y)=0 con marching squares */
    implicit(F, color, width, res = 3, dash) {
      const ctx = this.ctx;
      this._style(color, width, dash);
      const nx = Math.ceil(this.w / res), ny = Math.ceil(this.h / res);
      const vals = new Float64Array((nx + 1) * (ny + 1));
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        vals[j * (nx + 1) + i] = F(this.invX(i * res), this.invY(j * res));
      }
      ctx.beginPath();
      const lerp = (a, b) => a / (a - b);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const a = vals[j * (nx + 1) + i], b = vals[j * (nx + 1) + i + 1];
        const c = vals[(j + 1) * (nx + 1) + i + 1], d = vals[(j + 1) * (nx + 1) + i];
        if (![a, b, c, d].every(isFinite)) continue;
        const pts = [];
        const x0 = i * res, y0 = j * res;
        if ((a > 0) !== (b > 0)) pts.push([x0 + res * lerp(a, b), y0]);
        if ((b > 0) !== (c > 0)) pts.push([x0 + res, y0 + res * lerp(b, c)]);
        if ((d > 0) !== (c > 0)) pts.push([x0 + res * lerp(d, c), y0 + res]);
        if ((a > 0) !== (d > 0)) pts.push([x0, y0 + res * lerp(a, d)]);
        if (pts.length >= 2) { ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); }
        if (pts.length === 4) { ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); }
      }
      ctx.stroke(); ctx.setLineDash([]);
    }

    // lado: dónde va el letrero ('abajo' o 'izq'); si no se indica, arriba a la derecha.
    point(x, y, color = COLORS.red, label, big, lado) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.arc(this.X(x), this.Y(y), big ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.setLineDash([]); ctx.stroke();
      if (big) { ctx.beginPath(); ctx.arc(this.X(x), this.Y(y), 11, 0, Math.PI * 2); ctx.lineWidth = 1; ctx.strokeStyle = color + '55'; ctx.stroke(); }
      const [dx, dy, al] = lado === 'abajo' ? [9, 20] : lado === 'izq' ? [-10, 5, 'right'] : [9, -9];
      if (label) this.text(label, x, y, color, dx, dy, undefined, al);
    }

    text(s, x, y, color = COLORS.ink, dx = 6, dy = -6, font, align) {
      const ctx = this.ctx;
      ctx.font = font || '600 13px Inter, system-ui, sans-serif';
      ctx.textAlign = align || 'left';
      ctx.fillStyle = color;
      ctx.setLineDash([]);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.88)';
      ctx.strokeText(s, this.X(x) + dx, this.Y(y) + dy);
      ctx.fillText(s, this.X(x) + dx, this.Y(y) + dy);
      ctx.textAlign = 'left';
    }

    arc(x, y, r, a0, a1, color, width) {
      const ctx = this.ctx;
      this._style(color, width || 1.5);
      ctx.beginPath();
      ctx.arc(this.X(x), this.Y(y), r, -a0, -a1, a1 > a0);
      ctx.stroke();
    }
  }

  /* Vista 3D sencilla (proyección ortogonal) para canvas 2D. */
  class View3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.yaw = opts.yaw ?? -2.0;
      this.pitch = opts.pitch ?? 0.38;
      this.zoom = opts.zoom || 1;
      this.draw = opts.draw || (() => {});
      this.onRotate = opts.onRotate || null;
      this._resize();
      let drag = null;
      canvas.addEventListener('pointerdown', (e) => {
        drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch };
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* */ }
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!drag) return;
        this.yaw = drag.yaw - (e.clientX - drag.x) * 0.01;
        if (e.pointerType === 'mouse') this.pitch = Math.max(-1.2, Math.min(1.4, drag.pitch + (e.clientY - drag.y) * 0.01));
        this.render();
        if (this.onRotate) this.onRotate();
      });
      const end = () => { drag = null; };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      this._ro = new ResizeObserver(() => { this._resize(); this.render(); });
      this._ro.observe(canvas);
    }

    _resize() {
      const r = this.canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(160, r.width || 400), h = Math.max(160, r.height || 400);
      this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
      this.w = w; this.h = h;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.scale = Math.min(w, h) / 2 * 0.8 * this.zoom;
    }

    /* Vector unitario hacia el fondo (lejos del observador) */
    get back() {
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      return [Math.sin(this.yaw) * cp, Math.cos(this.yaw) * cp, -sp];
    }

    project(p) {
      const [x, y, z] = p;
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
      return [this.w / 2 + x1 * this.scale, this.h / 2 - (z * cp + y1 * sp) * this.scale, y1 * cp - z * sp];
    }

    line(a, b, color, width = 1.5, dash) {
      const ctx = this.ctx, A = this.project(a), B = this.project(b);
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      ctx.setLineDash([]);
    }

    arrow(a, b, color, width = 2) {
      const ctx = this.ctx, A = this.project(a), B = this.project(b);
      const len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (len < 2) return;
      const ux = (B[0] - A[0]) / len, uy = (B[1] - A[1]) / len, hh = 9;
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0] - ux * hh * 0.7, B[1] - uy * hh * 0.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(B[0], B[1]);
      ctx.lineTo(B[0] - ux * hh - uy * hh * 0.5, B[1] - uy * hh + ux * hh * 0.5);
      ctx.lineTo(B[0] - ux * hh + uy * hh * 0.5, B[1] - uy * hh - ux * hh * 0.5);
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    }

    path(pts, color, width = 2, dash) {
      const ctx = this.ctx;
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
      ctx.lineJoin = 'round';
      ctx.beginPath();
      let pen = false;
      for (const p of pts) {
        if (!p) { pen = false; continue; }
        const P = this.project(p);
        if (pen) ctx.lineTo(P[0], P[1]); else { ctx.moveTo(P[0], P[1]); pen = true; }
      }
      ctx.stroke(); ctx.setLineDash([]);
    }

    poly(pts, stroke, fill, width = 1) {
      const ctx = this.ctx;
      ctx.beginPath();
      pts.forEach((p, i) => { const P = this.project(p); i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]); });
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.setLineDash([]); ctx.stroke(); }
    }

    /* Rellena la envolvente convexa de los puntos proyectados */
    hull(pts, fill) {
      const P = pts.map(p => this.project(p)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower = [], upper = [];
      for (const p of P) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
      const h = lower.slice(0, -1).concat(upper.slice(0, -1));
      const ctx = this.ctx;
      ctx.beginPath(); h.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
    }

    dot(p, color, r = 5) {
      const ctx = this.ctx, P = this.project(p);
      ctx.beginPath(); ctx.arc(P[0], P[1], r, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    }

    text(s, p, color = COLORS.ink, dx = 6, dy = -6, font) {
      const ctx = this.ctx, P = this.project(p);
      ctx.font = font || '600 13px Inter, system-ui, sans-serif';
      ctx.fillStyle = color; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.strokeText(s, P[0] + dx, P[1] + dy); ctx.fillText(s, P[0] + dx, P[1] + dy);
    }

    render() {
      this.ctx.clearRect(0, 0, this.w, this.h);
      this.draw(this);
    }
  }

  global.Plot = Plot;
  global.View3D = View3D;
  global.PC = COLORS;
})(window);
