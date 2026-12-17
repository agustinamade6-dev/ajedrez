// Lecciones en el celular: copia el título y el paso del panel lateral encima del tablero,
// dibuja el avance por pasos y maneja la barra de botones de abajo (en PC nada de esto se ve).
(function () {
  const $ = q => document.querySelector(q);
  const cab = $('#le-m-cab'), barra = $('#le-m-barra'), pasos = $('#le-m-pasos');
  if (!cab || !barra || !pasos) return;

  let tituloAntes = null;

  function pintar() {
    // Al abrir otra lección desde la lista, subir al tablero para empezarla
    const titulo = $('#le-titulo').textContent;
    if (tituloAntes !== null && titulo !== tituloAntes && cab.offsetParent && cab.getBoundingClientRect().top < 0) {
      cab.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    tituloAntes = titulo;
    $('#le-m-cat').textContent = $('#le-cat').textContent;
    $('#le-m-titulo').textContent = $('#le-titulo').textContent;
    const m = /(\d+)\D+(\d+)/.exec($('#le-paso').textContent);
    const ahora = m ? Number(m[1]) : 0, total = m ? Number(m[2]) : 0;
    pasos.innerHTML = Array.from({ length: total }, (_, k) => `<i class="${k + 1 < ahora ? 'hecho' : k + 1 === ahora ? 'ahora' : ''}"></i>`).join('');
    pasos.setAttribute('aria-label', m ? `Paso ${ahora} de ${total}` : '');
    const pc = $('#le-pasos-pc');
    if (pc) { pc.innerHTML = pasos.innerHTML; pc.setAttribute('aria-label', pasos.getAttribute('aria-label')); }
    for (const b of barra.querySelectorAll('button[data-hace^="le-"]')) b.disabled = !!$('#' + b.dataset.hace).disabled;
    const sig = $('#le-next').textContent;
    barra.querySelector('[data-hace="le-next"] span').textContent = /Terminar/.test(sig) ? 'Terminar' : 'Siguiente paso';
  }

  barra.addEventListener('click', e => {
    const b = e.target.closest('button[data-hace]');
    if (!b || b.disabled) return;
    if (b.dataset.hace === 'lista') { $('#le-lista').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    $('#' + b.dataset.hace).click();
    // al cambiar de paso, volver a ver el título y el tablero
    if (cab.getBoundingClientRect().top < 0) cab.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  const obs = new MutationObserver(pintar);
  for (const q of ['#le-cat', '#le-titulo', '#le-paso', '#le-prev', '#le-next']) {
    const n = $(q);
    if (n) obs.observe(n, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  }
  pintar();
})();
