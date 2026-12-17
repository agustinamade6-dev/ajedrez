// Barra de secciones del celular: el botón "Más" abre una hoja con las secciones que no entran abajo.
(function () {
  const nav = document.getElementById('nav');
  const mas = document.getElementById('n-mas');
  const hoja = document.getElementById('n-hoja');
  if (!nav || !mas || !hoja) return;

  // Línea de avance de cada sección, calculada al abrir la hoja (si falta un dato queda el texto fijo)
  function avance() {
    const g = App.prog, pon = (k, s) => { const el = document.getElementById('ns-' + k); if (el && s) el.textContent = s; };
    if (!g) return;
    try {
      const lineas = window.APERTURAS.reduce((n, a) => n + a.lineas.length, 0);
      const dom = window.APERTURAS.reduce((n, a) => n + a.lineas.filter((l, k) => App.dominio(a.id, k) >= 1).length, 0);
      pon('aperturas', `${dom} de ${lineas} líneas dominadas`);
      pon('partidas', `${Object.keys(g.partidasVistas).length} de ${window.PARTIDAS.length} vistas`);
      pon('libros', `${window.LIBROS.length} libros clásicos`);
      pon('progreso', `Nivel ${g.rating} en puzzles · racha ${g.racha}`);
    } catch (e) { /* datos todavía sin cargar: queda el texto fijo */ }
  }

  function abrir(si) {
    if (si) avance();
    nav.classList.toggle('abierta', si);
    mas.setAttribute('aria-expanded', String(si));
  }
  // "Más" se marca como actual cuando la sección abierta vive dentro de la hoja
  function marcar() {
    mas.classList.toggle('actual', !!hoja.querySelector('[aria-current=page]'));
  }

  document.getElementById('n-cerrar').addEventListener('click', e => { e.stopPropagation(); abrir(false); mas.focus(); });
  mas.addEventListener('click', e => { e.stopPropagation(); abrir(!nav.classList.contains('abierta')); });
  hoja.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('click', e => { if (nav.classList.contains('abierta') && !nav.contains(e.target)) abrir(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('abierta')) { abrir(false); mas.focus(); } });
  window.addEventListener('hashchange', () => { abrir(false); setTimeout(marcar); });
  new MutationObserver(marcar).observe(hoja, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
  marcar();
})();
