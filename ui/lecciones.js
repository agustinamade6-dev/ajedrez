// Curso: lecciones con explicación, líneas para ver y ejercicios.
(function () {
  const M = window.Motor, $ = App.$, LEC = window.LECCIONES;
  const E = { lec: null, paso: 0, linea: null, tarea: null, resueltas: new Set() };
  let tab;
  App.CATEGORIAS = [...new Set(LEC.map(l => l.cat))];

  function estado(txt, tipo = '') { const e = $('#le-estado'); e.textContent = txt; e.className = 'estado ' + tipo; e.hidden = !txt; }

  function abrir(id, paso = 0) {
    E.lec = LEC.find(l => l.id === id) || LEC[0];
    App.ls.set('ajedrez-leccion', E.lec.id);
    E.resueltas = new Set();
    irPaso(paso);
    lista();
  }

  function irPaso(n) {
    const lec = E.lec;
    E.paso = Math.max(0, Math.min(n, lec.pasos.length - 1));
    const p = lec.pasos[E.paso];
    $('#le-cat').textContent = `${lec.cat} · ${lec.nivel}`;
    $('#le-titulo').textContent = lec.titulo;
    $('#le-paso').textContent = `Paso ${E.paso + 1} de ${lec.pasos.length}`;
    $('#le-texto').textContent = p.texto;
    $('#le-prev').disabled = E.paso === 0;
    $('#le-next').textContent = E.paso === lec.pasos.length - 1 ? 'Terminar lección' : 'Siguiente paso';
    E.linea = null; E.tarea = null;
    $('#le-linea').hidden = !p.jugadas;
    $('#le-tarea').hidden = !p.tarea;
    estado('');
    const s = M.desdeFen(p.fen);
    // En los finales se puede jugar la posición contra el bot
    const practicable = lec.cat === 'Finales' && M.estado(s) === 'normal';
    $('#le-practicar').hidden = !practicable;
    $('#le-practicar').onclick = () => App.jugarDesde(p.fen, lec.titulo);
    if (p.jugadas) {
      E.linea = App.Linea(tab, { fen: p.fen, pgn: p.jugadas, orient: s.turno === 'b' && p.jugadas ? 'w' : 'w', flechas: true,
        notaEl: $('#le-nota'), jugadasEl: $('#le-jug'), notaInicial: 'Pulsa ▶ para ver la línea jugada a jugada.' });
      E.linea.ir(0);
    } else if (p.tarea) {
      E.tarea = { s, k: 0, fallos: 0, fin: false };
      tab.poner({ s, orient: s.turno, ultima: null, flecha: null, pista: -1, marca: null, activo: true });
      estado(E.resueltas.has(E.paso) ? 'Ya resolviste este ejercicio. Puedes repetirlo.' : `Ejercicio: juegan las ${s.turno === 'w' ? 'blancas' : 'negras'}.`);
    } else {
      tab.poner({ s, orient: 'w', ultima: null, flecha: null, pista: -1, marca: null, activo: false });
    }
    if (E.paso === lec.pasos.length - 1) completarSiCorresponde();
  }

  function completarSiCorresponde() {
    const lec = E.lec;
    const tareas = lec.pasos.map((p, k) => p.tarea ? k : -1).filter(k => k >= 0);
    if (tareas.every(k => E.resueltas.has(k)) && !App.prog.lecciones[lec.id]) {
      App.prog.lecciones[lec.id] = Date.now(); if (App.anotar) App.anotar('lec'); else App.guardar(); lista();
    }
  }

  function jugada(m) {
    const T = E.tarea, p = E.lec.pasos[E.paso];
    if (!T || T.fin) return;
    const uci = M.aUci(m), sol = p.tarea.sol;
    const nuevo = M.mover(T.s, m);
    const ultimaMia = T.k === sol.length - 1;
    const alt = T.k === 0 && (p.tarea.otras || []).includes(uci);
    if (uci === sol[T.k] || alt || (ultimaMia && M.estado(nuevo) === 'mate')) {
      T.s = nuevo; T.k++;
      tab.poner({ s: nuevo, ultima: [m.de, m.a], marca: { sq: m.a, ok: true }, pista: -1 });
      if (alt || T.k >= sol.length) {
        T.fin = true; tab.poner({ activo: false });
        E.resueltas.add(E.paso);
        estado(M.estado(nuevo) === 'mate' ? '¡Jaque mate! Ejercicio resuelto.' : '¡Correcto! Ejercicio resuelto.', 'ok');
        if (E.paso === E.lec.pasos.length - 1) completarSiCorresponde();
        return;
      }
      tab.poner({ activo: false });
      estado('¡Bien! Ahora responde el rival…', 'ok');
      setTimeout(() => {
        if (E.tarea !== T) return;
        const r = M.deUci(T.s, sol[T.k]);
        T.s = M.mover(T.s, r); T.k++;
        tab.poner({ s: T.s, ultima: [r.de, r.a], marca: null, activo: true });
        estado('Tu turno: termina la combinación.');
      }, 500);
    } else {
      T.fallos++;
      tab.poner({ marca: { sq: m.a, ok: false } });
      estado(`${M.san(T.s, m)} no funciona aquí. Prueba otra vez (o usa la pista).`, 'mal');
    }
  }

  function lista() {
    const hechas = App.prog.lecciones;
    const MARCA = '<span class="le-marca" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span>';
    const cats = App.CATEGORIAS.map((cat, i) => {
      const ls = LEC.filter(l => l.cat === cat);
      return { cat, i, ls, n: ls.filter(l => hechas[l.id]).length };
    });
    // Índice del curso (panel de la PC): avance de cada parte, lleva a su grupo en la lista
    const curso = $('#le-curso');
    if (curso) {
      curso.innerHTML = cats.map(c => `<button type="button" class="le-cat-fila ${c.n === c.ls.length ? 'completa' : ''}" data-g="${c.i}">
        <span>${App.esc(c.cat)}</span><b>${c.n} de ${c.ls.length}</b><span class="barra"><i style="width:${Math.round(c.n / c.ls.length * 100)}%"></i></span></button>`).join('');
      App.$$('#le-curso .le-cat-fila').forEach(b => b.onclick = () => $('#le-g-' + b.dataset.g).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
    }
    $('#le-lista').innerHTML = cats.map(({ cat, i, ls, n }) => {
      return `<h3 class="grupo" id="le-g-${i}">${App.esc(cat)} <span class="sub">${n} de ${ls.length}</span></h3><div class="lista">` +
        ls.map(l => `<button type="button" class="card ap ${E.lec && E.lec.id === l.id ? 'sel' : ''} ${hechas[l.id] ? 'hecha' : ''}" data-id="${l.id}">
          <strong>${App.esc(l.titulo)}</strong><span class="sub">${App.esc(l.nivel)} · ${l.pasos.length} paso${l.pasos.length > 1 ? 's' : ''}${l.pasos.some(p => p.tarea) ? ' · con ejercicio' : ''}</span>
          <span class="estado-lec">${hechas[l.id] ? 'Completada' : E.lec && E.lec.id === l.id ? 'En curso' : 'Pendiente'}</span>${MARCA}</button>`).join('') + '</div>';
    }).join('');
    App.$$('#le-lista .ap').forEach(b => b.onclick = () => { abrir(b.dataset.id); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // La primera lección sin completar (para la portada)
  App.siguienteLeccion = () => LEC.find(l => !App.prog.lecciones[l.id]) || null;
  App.abrirLeccion = id => { App.ls.set('ajedrez-leccion', id); if (tab) abrir(id); App.ir('lecciones'); };

  App.seccion('lecciones', {
    iniciar() {
      tab = App.Tablero($('#le-tab'), jugada);
      $('#le-prev').onclick = () => irPaso(E.paso - 1);
      $('#le-next').onclick = () => {
        if (E.paso < E.lec.pasos.length - 1) return irPaso(E.paso + 1);
        completarSiCorresponde();
        const i = LEC.indexOf(E.lec);
        if (App.prog.lecciones[E.lec.id] && LEC[i + 1]) abrir(LEC[i + 1].id);
        else estado('Resuelve el ejercicio de la lección para completarla.', 'mal');
      };
      $('#le-ini').onclick = () => E.linea && E.linea.ir(0);
      $('#le-ant').onclick = () => E.linea && E.linea.ir(E.linea.i - 1);
      $('#le-sig').onclick = () => E.linea && E.linea.ir(E.linea.i + 1);
      $('#le-fin').onclick = () => E.linea && E.linea.ir(E.linea.posiciones.length - 1);
      $('#le-pista').onclick = () => {
        const T = E.tarea; if (!T || T.fin) return;
        const m = M.deUci(T.s, E.lec.pasos[E.paso].tarea.sol[T.k]);
        tab.poner({ pista: m.de });
        estado('Mueve la pieza marcada.');
      };
      $('#le-reintentar').onclick = () => irPaso(E.paso);
      document.addEventListener('keydown', e => {
        if (App.vista !== 'lecciones' || !E.linea || /SELECT|INPUT/.test(e.target.tagName)) return;
        if (e.key === 'ArrowRight') E.linea.ir(E.linea.i + 1);
        if (e.key === 'ArrowLeft') E.linea.ir(E.linea.i - 1);
      });
      abrir(App.ls.get('ajedrez-leccion', LEC[0].id));
    },
    mostrar() {
      const id = App.ls.get('ajedrez-leccion', LEC[0].id);
      if (E.lec && E.lec.id !== id) abrir(id); else lista();
    },
  });
})();
