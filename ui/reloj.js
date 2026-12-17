// Reloj de ajedrez para las partidas contra el bot: tiempo base + incremento por jugada.
(function () {
  // Formato de un tiempo en milisegundos: 4:05, o 0:07.3 en los últimos 10 segundos
  App.formatoReloj = ms => {
    ms = Math.max(0, ms);
    if (ms < 10000) return `0:0${Math.floor(ms / 1000)}.${Math.floor(ms % 1000 / 100)}`;
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  // pintar(ms, corre) se llama a menudo; alCaer(color) cuando a un bando se le acaba el tiempo
  App.Reloj = function ({ pintar, alCaer }) {
    const R = { ms: { w: 0, b: 0 }, inc: 0, corre: null, desde: 0, activo: false };
    let timer = null;
    const ahora = () => performance.now();
    function restante(c) { return R.corre === c ? R.ms[c] - (ahora() - R.desde) : R.ms[c]; }
    function tic() {
      const ms = { w: restante('w'), b: restante('b') };
      pintar(ms, R.corre);
      if (R.corre && ms[R.corre] <= 0) { const c = R.corre; detener(); R.ms[c] = 0; pintar({ ...ms, [c]: 0 }, null); alCaer(c); }
    }
    function detener() {
      if (R.corre) R.ms[R.corre] = restante(R.corre);
      R.corre = null;
      clearInterval(timer); timer = null;
    }
    return {
      // minutos = 0 significa sin reloj
      configurar(minutos, inc, guardado) {
        detener();
        R.activo = minutos > 0; R.inc = inc * 1000;
        R.ms = guardado ? { ...guardado } : { w: minutos * 60000, b: minutos * 60000 };
        tic();
      },
      // El bando que acaba de mover recibe el incremento y empieza a correr el tiempo del otro
      cambiar(movio) {
        if (!R.activo) return;
        const otro = movio === 'w' ? 'b' : 'w';
        if (R.corre === movio) { R.ms[movio] = restante(movio) + R.inc; }
        else if (R.corre) R.ms[R.corre] = restante(R.corre);
        R.corre = otro; R.desde = ahora();
        clearInterval(timer); timer = setInterval(tic, 100);
        tic();
      },
      parar() { detener(); tic(); },
      get activo() { return R.activo; },
      estado() { return R.activo ? { w: restante('w'), b: restante('b') } : null; },
    };
  };
})();
