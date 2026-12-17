// Barra de secciones del celular: el botón "Más" abre una hoja con las secciones que no entran abajo.
(function () {
  const nav = document.getElementById('nav');
  const mas = document.getElementById('n-mas');
  const hoja = document.getElementById('n-hoja');
  if (!nav || !mas || !hoja) return;

  function abrir(si) {
    nav.classList.toggle('abierta', si);
    mas.setAttribute('aria-expanded', String(si));
  }
  // "Más" se marca como actual cuando la sección abierta vive dentro de la hoja
  function marcar() {
    mas.classList.toggle('actual', !!hoja.querySelector('[aria-current=page]'));
  }

  mas.addEventListener('click', e => { e.stopPropagation(); abrir(!nav.classList.contains('abierta')); });
  hoja.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('click', e => { if (nav.classList.contains('abierta') && !nav.contains(e.target)) abrir(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('abierta')) { abrir(false); mas.focus(); } });
  window.addEventListener('hashchange', () => { abrir(false); setTimeout(marcar); });
  new MutationObserver(marcar).observe(hoja, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
  marcar();
})();
