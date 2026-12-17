// Entrenador de coordenadas: aparece una casilla y hay que tocarla. 30 segundos.
(function () {
  const M = window.Motor, $ = App.$;
  const DURA = 30000;
  const C = { activo: false, obj: -1, pts: 0, fin: 0, orient: 'w', timer: null };
  let tab;

  const record = () => ((App.prog.coords || {})[C.orient] || 0);
  function nueva() {
    let i;
    do i = Math.floor(Math.random() * 64); while (i === C.obj);
    C.obj = i;
    $('#co-obj').textContent = M.nombre(i);
  }
  function tic() {
    const r = C.fin - performance.now();
    $('#co-tiempo').textContent = Math.max(0, Math.ceil(r / 1000));
    if (r <= 0) terminar();
  }
  function empezar() {
    C.activo = true; C.pts = 0; C.fin = performance.now() + DURA;
    $('#co-pts').textContent = 0;
    $('#co-empezar').textContent = 'Reiniciar';
    estado('¡Toca la casilla!');
    nueva();
    clearInterval(C.timer); C.timer = setInterval(tic, 100); tic();
  }
  function terminar() {
    clearInterval(C.timer); C.activo = false;
    const antes = record();
    App.prog.coords = { ...(App.prog.coords || {}), [C.orient]: Math.max(antes, C.pts) };
    if (App.anotar) App.anotar('co'); else App.guardar();
    $('#co-rec').textContent = record();
    $('#co-obj').textContent = C.pts;
    $('#co-empezar').textContent = 'Otra vez';
    estado(C.pts > antes ? `¡Nuevo récord: ${C.pts} aciertos!` : `${C.pts} aciertos. Tu récord es ${antes}.`, C.pts > antes ? 'ok' : '');
  }
  function estado(t, tipo = '') { const e = $('#co-estado'); e.textContent = t; e.className = 'estado ' + tipo; }
  function tocar(i) {
    if (!C.activo) return;
    if (i === C.obj) { C.pts++; $('#co-pts').textContent = C.pts; tab.poner({ marca: { sq: i, ok: true } }); nueva(); }
    else tab.poner({ marca: { sq: i, ok: false } });
  }
  function orientar(c) {
    C.orient = c;
    $('#co-w').setAttribute('aria-pressed', String(c === 'w'));
    $('#co-b').setAttribute('aria-pressed', String(c === 'b'));
    tab.poner({ orient: c });
    $('#co-rec').textContent = record();
  }

  App.seccion('coordenadas', {
    iniciar() {
      tab = App.Tablero($('#co-tab'), () => {});
      tab.alTocar = tocar;
      tab.poner({ s: M.desdeFen(M.INICIAL), orient: 'w', activo: false, sinCoords: true });
      $('#co-empezar').onclick = empezar;
      $('#co-w').onclick = () => { if (!C.activo) orientar('w'); };
      $('#co-b').onclick = () => { if (!C.activo) orientar('b'); };
      $('#co-letras').onchange = () => tab.poner({ sinCoords: !$('#co-letras').checked });
    },
    mostrar() { $('#co-rec').textContent = record(); },
  });
})();
