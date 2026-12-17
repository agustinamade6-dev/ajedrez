// Aperturas en el celular: copia el nombre, el modo y las jugadas del panel lateral encima del tablero
// y maneja la barra de botones de abajo (en PC nada de esto se ve).
(function () {
  const $ = q => document.querySelector(q);
  const cab = $('#apm-cab'), barra = $('#apm-barra'), tira = $('#apm-tira');
  if (!cab || !barra || !tira) return;
  let nombreAntes = null;

  function pintar() {
    const nombre = $('#ap-nombre').textContent;
    // Al elegir otra apertura en la lista, subir al tablero
    if (nombreAntes !== null && nombre !== nombreAntes && cab.offsetParent && cab.getBoundingClientRect().top < 0) {
      cab.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    nombreAntes = nombre;
    $('#apm-nombre').textContent = nombre;
    $('#apm-meta').textContent = $('#ap-meta').textContent;
    const practica = $('#ap-m-pr').getAttribute('aria-pressed') === 'true';
    for (const b of cab.querySelectorAll('.segmento button')) b.setAttribute('aria-pressed', $('#' + b.dataset.hace).getAttribute('aria-pressed'));
    tira.innerHTML = $('#ap-jug').innerHTML;
    const act = tira.querySelector('.act');
    tira.scrollLeft = act ? act.offsetLeft - tira.clientWidth / 2 : 0;
    barra.classList.toggle('practicar', practica);
    for (const b of barra.querySelectorAll('button[data-modo]')) {
      b.hidden = b.dataset.modo !== (practica ? 'practicar' : 'aprender');
      b.disabled = !!$('#' + b.dataset.hace).disabled;
    }
  }

  function pulsar(e) {
    const b = e.target.closest('button[data-hace]');
    if (!b || b.disabled) return;
    if (b.dataset.hace === 'lista') { $('#ap-lista').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    $('#' + b.dataset.hace).click();
  }
  barra.addEventListener('click', pulsar);
  cab.addEventListener('click', pulsar);

  const obs = new MutationObserver(pintar);
  for (const q of ['#ap-nombre', '#ap-meta', '#ap-jug', '#ap-m-ap', '#ap-m-pr', '#ap-ini', '#ap-ant', '#ap-sig', '#ap-fin', '#ap-ver', '#ap-rei']) {
    const n = $(q);
    if (n) obs.observe(n, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'disabled', 'class'] });
  }
  pintar();
})();
