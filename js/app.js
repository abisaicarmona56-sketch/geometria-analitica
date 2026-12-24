/* Arranque: dibuja las fórmulas, inicia todos los laboratorios y la navegación. */
(function () {
  'use strict';
  const { $, boot, renderMath } = GA;

  function nav() {
    const links = [...document.querySelectorAll('#navList a')];
    const grupos = [...document.querySelectorAll('#navList .grp')];
    const secs = links.map(a => document.querySelector(a.getAttribute('href')));
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    secs.forEach(s => s && io.observe(s));
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    $('navSearch').addEventListener('input', (e) => {
      const q = norm(e.target.value);
      links.forEach((l, i) => {
        const txt = norm(l.textContent + ' ' + (secs[i] ? secs[i].textContent.slice(0, 4000) : ''));
        l.parentElement.classList.toggle('hidden', !!q && !txt.includes(q));
      });
      grupos.forEach(g => { // un título se oculta si ninguno de sus temas coincide
        let n = g.nextElementSibling, hay = false;
        for (; n && !n.classList.contains('grp'); n = n.nextElementSibling) hay = hay || !n.classList.contains('hidden');
        g.classList.toggle('hidden', !hay);
      });
    });
    // En el teléfono el índice se abre desde la barra de arriba y se cierra con ella, tocando fuera o con Escape.
    const sb = $('sidebar'), mb = $('menuBtn');
    const menu = (on) => { sb.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); mb.firstElementChild.textContent = on ? '✕ Cerrar' : '☰ Índice'; };
    mb.onclick = () => menu(!sb.classList.contains('open'));
    links.forEach(l => l.addEventListener('click', () => menu(false)));
    document.addEventListener('click', (e) => { if (sb.classList.contains('open') && !sb.contains(e.target) && !mb.contains(e.target)) menu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
    const tt = $('toTop');
    window.addEventListener('scroll', () => tt.classList.toggle('show', window.scrollY > 600), { passive: true });
    tt.onclick = () => window.scrollTo({ top: 0 });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderMath(document.body);
    boot.forEach(fn => { try { fn(); } catch (e) { console.error(fn.name || 'arranque', e); } });
    nav();
    // Imprimir solo funciona cuando la página no está dentro de otro marco (por ejemplo, un visor).
    const pb = $('b-print');
    if (pb) { if (window.self !== window.top) pb.parentElement.remove(); else pb.onclick = () => window.print(); }
  });
})();
