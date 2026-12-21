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
      this.cx = opts.cx || 0;
      this.cy = opts.cy || 0;
      this.points = [];   // puntos arrastrables
      this.draw = opts.draw || (() => {});
      this.onChange = opts.onChange || (() => {});
      this.onClick = opts.onClick || null;
      this.dragging = null;
      this.snap = opts.snap !== undefined ? opts.snap : 0.5;
      this._resize();
      this._bind();
      new ResizeObserver(() => { this._resize(); this.render(); }).observe(canvas);
    }

    _resize() {
      const r = this.canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(200, r.width || 400), h = Math.max(200, r.height || 400);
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

    _bind() {
      const c = this.canvas;
      c.addEventListener('pointerdown', (e) => {
        const { px, py } = this._evtPos(e);
        let best = null, bd = 14;
        for (const p of this.points) {
          const d = Math.hypot(this.X(p.x) - px, this.Y(p.y) - py);
          if (d < bd) { bd = d; best = p; }
        }
        if (best) {
          this.dragging = best;
          c.setPointerCapture(e.pointerId);
          e.preventDefault();
        } else if (this.onClick) {
          this.onClick(this.invX(px), this.invY(py));
        }
      });
      c.addEventListener('pointermove', (e) => {
        const { px, py } = this._evtPos(e);
        if (this.dragging) {
          let x = this.invX(px), y = this.invY(py);
          if (this.snap) { x = Math.round(x / this.snap) * this.snap; y = Math.round(y / this.snap) * this.snap; }
          this.dragging.x = +x.toFixed(4); this.dragging.y = +y.toFixed(4);
          this.onChange();
          this.render();
        } else {
          const near = this.points.some(p => Math.hypot(this.X(p.x) - px, this.Y(p.y) - py) < 14);
          c.style.cursor = near ? 'grab' : 'crosshair';
        }
      });
      const end = () => { this.dragging = null; };
      c.addEventListener('pointerup', end);
      c.addEventListener('pointercancel', end);
      c.addEventListener('wheel', (e) => {
        e.preventDefault();
        const f = e.deltaY > 0 ? 1.1 : 1 / 1.1;
        this.range = Math.min(200, Math.max(1, this.range * f));
        this._resize(); this.render();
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
      const step = niceStep(this.xmax - this.xmin, 10);
      const minor = step / 5;
      ctx.lineWidth = 1;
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
      // flechas y etiquetas de ejes
      ctx.fillStyle = '#1f2430';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('x', this.w - 12, oy - 6);
      ctx.fillText('y', ox + 6, 12);
      // números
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
    }

    segment(x1, y1, x2, y2, color, width, dash) {
      const ctx = this.ctx;
      this._style(color, width, dash);
      ctx.beginPath(); ctx.moveTo(this.X(x1), this.Y(y1)); ctx.lineTo(this.X(x2), this.Y(y2)); ctx.stroke();
      ctx.setLineDash([]);
    }

    /* Recta Ax + By + C = 0 */
    lineABC(A, B, C, color, width, dash) {
      const big = (this.range + Math.abs(this.cx) + Math.abs(this.cy)) * 4;
      if (Math.abs(B) > 1e-12) {
        const f = (x) => (-A * x - C) / B;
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
      for (let i = 0; i <= n; i++) {
        const t = t0 + (t1 - t0) * i / n;
        const x = fx(t), y = fy(t);
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) { pen = false; continue; }
        if (pen) ctx.lineTo(this.X(x), this.Y(y)); else { ctx.moveTo(this.X(x), this.Y(y)); pen = true; }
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

    polygon(pts, color, fill, width) {
      const ctx = this.ctx;
      this._style(color, width || 2);
      ctx.beginPath();
      pts.forEach(([x, y], i) => i ? ctx.lineTo(this.X(x), this.Y(y)) : ctx.moveTo(this.X(x), this.Y(y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.stroke();
    }

    /* Curva implícita F(x,y)=0 con marching squares */
    implicit(F, color, width, res = 3) {
      const ctx = this.ctx;
      this._style(color, width);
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
      ctx.stroke();
    }

    point(x, y, color = COLORS.red, label, big) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.arc(this.X(x), this.Y(y), big ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      if (label) this.text(label, x, y, color, 9, -9);
    }

    text(s, x, y, color = COLORS.ink, dx = 6, dy = -6, font) {
      const ctx = this.ctx;
      ctx.font = font || '600 13px Inter, system-ui, sans-serif';
      ctx.fillStyle = color;
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.85)';
      ctx.strokeText(s, this.X(x) + dx, this.Y(y) + dy);
      ctx.fillText(s, this.X(x) + dx, this.Y(y) + dy);
    }

    arc(x, y, r, a0, a1, color, width) {
      const ctx = this.ctx;
      this._style(color, width || 1.5);
      ctx.beginPath();
      ctx.arc(this.X(x), this.Y(y), r, -a0, -a1, a1 > a0);
      ctx.stroke();
    }
  }

  global.Plot = Plot;
  global.PC = COLORS;
})(window);
