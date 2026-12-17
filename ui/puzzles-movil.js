// Puzzles en el celular: copia el estado, las cifras y los botones del panel lateral
// en el marcador de arriba del tablero y en la barra de abajo (en PC esas piezas no se ven).
(function () {
  const $ = q => document.querySelector(q);
  const cifras = $('#pz-m-cifras'), turno = $('#pz-m-estado'), rey = $('#pz-m-rey'), barra = $('#pz-m-barra');
  if (!cifras || !turno || !barra) return;
  let nivelAntes = null;
  // REGRESIÓN: al cargar, el nivel pasa del valor por defecto al guardado y destellaba como si hubieras fallado
  const cargado = Date.now() + 2500;

  function pintar() {
    const rush = !$('#pz-rush').hidden;
    const celdas = rush
      ? [[$('#pz-r-tiempo').textContent, 'Tiempo'], [$('#pz-r-pts').textContent, 'Resueltos'], [$('#pz-r-vidas').textContent, 'Errores']]
      : [[$('#pz-rating').textContent, 'Tu nivel'], [$('#pz-racha').textContent, 'Racha'], [$('#pz-hoy').textContent, 'Hoy']];
    // El nivel se pinta verde o rojo un momento cuando cambia
    const nivel = Number($('#pz-rating').textContent);
    const tono = !rush && nivelAntes !== null && nivel !== nivelAntes && Date.now() > cargado ? (nivel > nivelAntes ? 'sube' : 'baja') : '';
    if (!rush) nivelAntes = nivel;
    cifras.innerHTML = celdas.map(([v, t], k) => `<div class="${k === 0 ? tono : ''}"><b>${App.esc(v)}</b><span>${t}</span></div>`).join('');

    const e = $('#pz-estado');
    turno.className = 'pz-turno ' + (e.classList.contains('ok') ? 'ok' : e.classList.contains('mal') ? 'mal' : '');
    turno.querySelector('span').textContent = e.textContent;
    const t = e.textContent;
    rey.className = /blancas/.test(t) ? 'w' : /negras/.test(t) ? 'b' : 'no';
    // En la PC: la ficha del turno junto al estado y el destello del nivel cuando cambia
    const tarjeta = $('#pz-estado-card');
    if (tarjeta) tarjeta.dataset.turno = rey.className;
    const marcador = $('#pz-cifras');
    if (marcador && tono) { marcador.classList.remove('sube', 'baja'); void marcador.offsetWidth; marcador.classList.add(tono); }

    barra.classList.toggle('rush', rush);
    for (const b of barra.querySelectorAll('button[data-hace]')) {
      const id = b.dataset.hace;
      if (id === 'ajustes') continue;
      const orig = $('#' + id);
      b.hidden = rush ? id !== 'pz-r-empezar' : id === 'pz-r-empezar';
      b.disabled = !!orig.disabled;
      if (id === 'pz-r-empezar') b.querySelector('span').textContent = orig.textContent;
    }
  }

  barra.addEventListener('click', e => {
    const b = e.target.closest('button[data-hace]');
    if (!b || b.disabled) return;
    if (b.dataset.hace === 'ajustes') { $('#pz-modocard').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#pz-modo').focus({ preventScroll: true }); return; }
    $('#' + b.dataset.hace).click();
  });

  const vigilar = ['#pz-estado', '#pz-rating', '#pz-racha', '#pz-hoy', '#pz-rush', '#pz-botones', '#pz-pista', '#pz-sol', '#pz-otra', '#pz-r-empezar'];
  const obs = new MutationObserver(pintar);
  for (const q of vigilar) { const n = $(q); if (n) obs.observe(n, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'disabled'] }); }
  pintar();
})();
