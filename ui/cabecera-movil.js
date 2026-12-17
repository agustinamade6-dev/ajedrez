// Barra de arriba del celular: un anillo con el avance del objetivo de hoy y la racha de días.
// Se repinta cada vez que se guarda el progreso; tocarlo lleva a Mi progreso.
(function () {
  const chip = document.getElementById('hd-hoy');
  if (!chip || !App.avanceHoy) return;
  const arco = chip.querySelector('.hd-arco'), num = chip.querySelector('.hd-num');
  const LARGO = 2 * Math.PI * 15;   // circunferencia del anillo (r = 15)

  function pintar() {
    if (!App.prog) return;
    const { avance, cumplido } = App.avanceHoy(), racha = App.rachaDias();
    arco.style.strokeDasharray = `${(avance * LARGO).toFixed(1)} ${LARGO.toFixed(1)}`;
    chip.classList.toggle('cumplido', cumplido);
    num.textContent = racha;
    chip.setAttribute('aria-label', `Objetivo de hoy al ${Math.round(avance * 100)}%. ${racha} día${racha === 1 ? '' : 's'} seguido${racha === 1 ? '' : 's'}. Ver mi progreso`);
  }

  chip.addEventListener('click', () => App.ir('progreso'));
  const guardar = App.guardar;
  App.guardar = function () { const r = guardar.apply(this, arguments); try { pintar(); } catch (e) { /* nunca romper el guardado */ } return r; };
  window.addEventListener('hashchange', pintar);
  pintar();
})();
