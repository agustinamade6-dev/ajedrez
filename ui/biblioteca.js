// Partidas famosas comentadas y libros recomendados.
(function () {
  const M = window.Motor, $ = App.$, PAR = window.PARTIDAS, LIB = window.LIBROS;
  let tab, linea = null, actual = null, auto = null;

  function abrir(id) {
    parar();
    actual = PAR.find(p => p.id === id) || PAR[0];
    App.ls.set('ajedrez-partida-famosa', actual.id);
    $('#pa-titulo').textContent = actual.titulo;
    $('#pa-meta').textContent = `${actual.blancas} – ${actual.negras} · ${actual.lugar}, ${actual.anio}`;
    $('#pa-leccion').textContent = actual.leccion;
    linea = App.Linea(tab, { fen: M.INICIAL, pgn: actual.pgn, orient: 'w', notaEl: $('#pa-nota'), jugadasEl: $('#pa-jug'),
      notaInicial: 'Pulsa ▶ o "Reproducir" para ver la partida.',
      alCambiar: (i, total) => {
        $('#pa-paso').textContent = `Jugada ${Math.ceil(i / 2)} de ${Math.ceil(total / 2)}`;
        if (i === total && !App.prog.partidasVistas[actual.id]) { App.prog.partidasVistas[actual.id] = Date.now(); App.guardar(); lista(); }
      } });
    linea.ir(0);
    lista();
  }

  function parar() { if (auto) { clearInterval(auto); auto = null; } const b = $('#pa-auto'); if (b) b.textContent = 'Reproducir'; }
  function reproducir() {
    if (auto) return parar();
    if (linea.i >= linea.posiciones.length - 1) linea.ir(0);
    $('#pa-auto').textContent = 'Pausa';
    auto = setInterval(() => {
      if (App.vista !== 'partidas' || linea.i >= linea.posiciones.length - 1) return parar();
      linea.ir(linea.i + 1);
    }, 1400);
  }

  function lista() {
    $('#pa-lista').innerHTML = PAR.map(p => `<button type="button" class="card ap ${actual && actual.id === p.id ? 'sel' : ''} ${App.prog.partidasVistas[p.id] ? 'hecha' : ''}" data-id="${p.id}">
      <strong>${App.esc(p.titulo)}</strong><span class="sub">${App.esc(p.blancas)} – ${App.esc(p.negras)}, ${p.anio}</span>
      <span class="estado-lec">${App.prog.partidasVistas[p.id] ? 'Vista' : 'Sin ver'}</span></button>`).join('');
    App.$$('#pa-lista .ap').forEach(b => b.onclick = () => { abrir(b.dataset.id); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  App.seccion('partidas', {
    iniciar() {
      tab = App.Tablero($('#pa-tab'), () => {});
      $('#pa-ini').onclick = () => { parar(); linea.ir(0); };
      $('#pa-ant').onclick = () => { parar(); linea.ir(linea.i - 1); };
      $('#pa-sig').onclick = () => { parar(); linea.ir(linea.i + 1); };
      $('#pa-fin').onclick = () => { parar(); linea.ir(linea.posiciones.length - 1); };
      $('#pa-auto').onclick = reproducir;
      $('#pa-girar').onclick = () => tab.poner({ orient: tab.orient === 'w' ? 'b' : 'w' });
      document.addEventListener('keydown', e => {
        if (App.vista !== 'partidas' || /SELECT|INPUT/.test(e.target.tagName)) return;
        if (e.key === 'ArrowRight') { parar(); linea.ir(linea.i + 1); }
        if (e.key === 'ArrowLeft') { parar(); linea.ir(linea.i - 1); }
      });
      abrir(App.ls.get('ajedrez-partida-famosa', PAR[0].id));
    },
    mostrar() { lista(); },
  });

  App.seccion('libros', {
    iniciar() {
      const niveles = ['Inicial', 'Intermedio', 'Avanzado'];
      const NOMBRE = { lecciones: 'Ir a Lecciones', partidas: 'Ir a Partidas famosas', puzzles: 'Ir a Puzzles', aperturas: 'Ir a Aperturas' };
      const ir = l => { const s = App.seccionDeLibro(l.enApp); return s ? `<button type="button" class="li-ir" data-sec="${s}">${NOMBRE[s]}</button>` : ''; };
      $('#li-lista').innerHTML = niveles.map(n => `<h3 class="grupo" id="li-n-${n.toLowerCase()}">Nivel ${n.toLowerCase()}</h3><div class="libros">` +
        LIB.filter(l => l.nivel === n).map((l, k) => `<article class="libro">
          <div class="tapa t${(niveles.indexOf(n) * 3 + k) % 4}"><span class="pieza-tapa" aria-hidden="true">${'♞♝♜♛'[k % 4]}</span><h4>${App.esc(l.titulo)}</h4><span>${App.esc(l.autor)}</span></div>
          <div class="txt"><p>${App.esc(l.tema)}</p><p class="sub"><b>En esta app:</b> ${App.esc(l.enApp)}</p>${ir(l)}</div></article>`).join('') + '</div>').join('');
      App.$$('#li-lista .li-ir').forEach(b => b.onclick = () => App.ir(b.dataset.sec));
    },
  });
})();
