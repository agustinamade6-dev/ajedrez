// Puzzles: nivel tipo Elo, temas, pista y solución.
(function () {
  const M = window.Motor, $ = App.$;
  const TEMAS = { mix: 'Todos los temas', fork: 'Ataque doble', pin: 'Clavada', skewer: 'Enfilada', discoveredAttack: 'Ataque a la descubierta',
    hangingPiece: 'Pieza colgada', mateIn1: 'Mate en 1', mateIn2: 'Mate en 2', mateIn3: 'Mate en 3', backRankMate: 'Mate en la última fila',
    sacrifice: 'Sacrificio', deflection: 'Desviación', promotion: 'Coronación', endgame: 'Final', opening: 'Apertura', defensiveMove: 'Jugada defensiva',
    mate: 'Mate', kingsideAttack: 'Ataque al rey', attraction: 'Atracción', exposedKing: 'Rey expuesto', quietMove: 'Jugada tranquila',
    intermezzo: 'Jugada intermedia', trappedPiece: 'Pieza atrapada', clearance: 'Despeje', interference: 'Interferencia', xRayAttack: 'Rayos X',
    zugzwang: 'Zugzwang', capturingDefender: 'Eliminar al defensor', doubleCheck: 'Jaque doble', smotheredMate: 'Mate de la coz',
    rookEndgame: 'Final de torres', pawnEndgame: 'Final de peones', queenEndgame: 'Final de damas', bishopEndgame: 'Final de alfiles',
    knightEndgame: 'Final de caballos', enPassant: 'Al paso', castling: 'Enroque', underPromotion: 'Subpromoción', advancedPawn: 'Peón avanzado',
    hookMate: 'Mate del gancho', anastasiaMate: 'Mate de Anastasia', arabianMate: 'Mate árabe', bodenMate: 'Mate de Boden',
    dovetailMate: 'Mate de la cola de golondrina', doubleBishopMate: 'Mate de dos alfiles', killBoxMate: 'Mate en caja', vukovicMate: 'Mate de Vukovic' };
  const OCULTOS = ['short', 'long', 'veryLong', 'oneMove', 'crushing', 'advantage', 'middlegame', 'master', 'masterVsMaster', 'superGM', 'equality', 'mate'];
  App.TEMAS = TEMAS; App.TEMAS_OCULTOS = OCULTOS;
  App.nombreTema = t => TEMAS[t] || t.replace(/([A-Z])/g, ' $1').toLowerCase();

  let PUZ = [], porId = new Map(), tab, cargados = false, modo = 'normal';
  const P = { p: null, paso: 0, fallado: false, ayuda: false, fin: false, registrado: false };
  // Contrarreloj y supervivencia: puzzles cada vez más difíciles, 3 errores y se termina
  const R = { activo: false, fin: 0, pts: 0, errores: 0, nivel: 600, usados: new Set(), timer: null };
  const DIA = 86400000, INTERVALOS = [1, 3, 7, 21];   // días hasta el próximo repaso
  const repasos = () => (App.prog.repasos = App.prog.repasos || {});
  const manana = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() + DIA; };
  const pendientes = () => Object.entries(repasos()).filter(([id, x]) => x.prox <= Date.now() && porId.has(id)).map(([id]) => porId.get(id));

  function estado(txt, tipo = '') { const e = $('#pz-estado'); e.textContent = txt; e.className = 'estado ' + tipo; }
  function cifras() {
    $('#pz-rating').textContent = App.prog.rating;
    $('#pz-racha').textContent = App.prog.racha;
    $('#pz-hoy').textContent = App.prog.dias[App.hoy()] || 0;
  }

  // Si no hay base de puzzles, se usan los ejercicios de las lecciones
  function desdeLecciones() {
    const TEMA = { horquilla: 'fork', clavada: 'pin', enfilada: 'skewer', descubierta: 'discoveredAttack', desviacion: 'capturingDefender',
      atraccion: 'attraction', 'mate-pasillo': 'backRankMate', 'mate-coz': 'smotheredMate', 'mate-anastasia': 'anastasiaMate',
      'mate-arabe': 'arabianMate', 'mate-boden': 'bodenMate' };
    const out = [];
    for (const l of window.LECCIONES) for (const [k, p] of l.pasos.entries()) if (p.tarea) {
      let s = M.desdeFen(p.fen);
      for (const u of p.tarea.sol) s = M.mover(s, M.deUci(s, u));
      const n = p.tarea.sol.length, t = [];
      if (TEMA[l.id]) t.push(TEMA[l.id]);
      if (M.estado(s) === 'mate') t.push('mateIn' + Math.ceil(n / 2));
      out.push({ id: `${l.id}-${k}`, fen: p.fen, ult: null, sol: p.tarea.sol, otras: p.tarea.otras || [],
        r: l.nivel === 'Inicial' ? 700 + n * 60 : l.nivel === 'Intermedio' ? 1100 + n * 60 : 1500, t });
    }
    return out;
  }

  function elegir() {
    if (!PUZ.length) return;
    if (modo === 'errores') {
      const c = pendientes();
      infoModo();
      if (!c.length) { P.p = null; tab.poner({ activo: false }); estado('No tienes puzzles para repasar hoy. Los que falles en modo Normal vuelven aquí al día siguiente.'); return; }
      return cargar(c[Math.floor(Math.random() * c.length)]);
    }
    if (R.activo) {
      let c = PUZ.filter(p => !R.usados.has(p.id) && Math.abs(p.r - R.nivel) < 120);
      if (!c.length) c = PUZ.filter(p => !R.usados.has(p.id));
      const p = c[Math.floor(Math.random() * c.length)];
      R.usados.add(p.id);
      return cargar(p);
    }
    const tema = $('#pz-tema').value;
    const delTema = PUZ.filter(p => tema === 'mix' || p.t.includes(tema));
    if (!delTema.length) { estado('No hay puzzles de este tema todavía. Elige otro.'); return; }
    const vistos = new Set(App.prog.vistos);
    let c = delTema.filter(p => !vistos.has(p.id));
    if (!c.length) c = delTema;
    c = c.slice().sort((a, b) => Math.abs(a.r - App.prog.rating) - Math.abs(b.r - App.prog.rating)).slice(0, 12);
    cargar(c[Math.floor(Math.random() * c.length)]);
  }

  function cargar(p) {
    Object.assign(P, { p, paso: 0, fallado: false, ayuda: false, fin: false, registrado: false });
    const s = M.desdeFen(p.fen);
    const ult = p.ult ? [M.casilla(p.ult.slice(0, 2)), M.casilla(p.ult.slice(2, 4))] : null;
    tab.poner({ s, orient: s.turno, activo: true, ultima: ult, pista: -1, flecha: null, marca: null });
    estado(`Juegan las ${s.turno === 'w' ? 'blancas' : 'negras'}: encuentra la mejor jugada.`);
    $('#pz-info').textContent = `Dificultad del puzzle: ${p.r}`;
    $('#pz-tags').innerHTML = p.t.filter(t => TEMAS[t] && !OCULTOS.includes(t) && t !== 'mix').map(t => `<span>${App.esc(App.nombreTema(t))}</span>`).join('');
    $('#pz-tags').hidden = true;
    $('#pz-pista').disabled = $('#pz-sol').disabled = false;
  }

  function registrar(ok) {
    const p = P.p, g = App.prog;
    P.registrado = true;
    if (modo === 'errores') {   // repaso: no cambia tu nivel, solo cuándo vuelve
      const x = repasos()[p.id] || { n: 0 };
      if (ok) { x.n++; x.prox = Date.now() + INTERVALOS[Math.min(x.n, 3)] * DIA; if (x.n >= 4) delete repasos()[p.id]; else repasos()[p.id] = x; g.dias[App.hoy()] = (g.dias[App.hoy()] || 0) + 1; }
      else repasos()[p.id] = { n: 0, prox: manana() };
      App.guardar(); cifras(); infoModo();
      return;
    }
    if (!ok) repasos()[p.id] = { n: 0, prox: manana() };
    const esperado = 1 / (1 + 10 ** ((p.r - g.rating) / 400));
    const k = g.jugados < 20 ? 40 : 20;
    g.rating = Math.max(400, Math.round(g.rating + k * ((ok ? 1 : 0) - esperado)));
    g.jugados++;
    if (ok) { g.resueltos++; g.racha++; g.mejorRacha = Math.max(g.mejorRacha, g.racha); g.dias[App.hoy()] = (g.dias[App.hoy()] || 0) + 1; }
    else g.racha = 0;
    g.historial = [...g.historial, g.rating].slice(-60);
    g.vistos = [...g.vistos.filter(v => v !== p.id), p.id].slice(-1500);
    for (const t of p.t) if (TEMAS[t] && t !== 'mix') { const x = g.temas[t] || { ok: 0, n: 0 }; x.n++; if (ok) x.ok++; g.temas[t] = x; }
    App.guardar(); cifras();
  }

  function terminar(ok) {
    P.fin = true;
    tab.poner({ activo: false });
    $('#pz-tags').hidden = false;
    $('#pz-pista').disabled = $('#pz-sol').disabled = true;
    const antes = App.prog.rating;
    if (!P.registrado) registrar(ok && !P.fallado && !P.ayuda);
    const dif = App.prog.rating - antes;
    if (ok && !P.fallado && !P.ayuda) estado(`¡Correcto! Tu nivel ${dif >= 0 ? 'sube' : 'cambia'} ${dif >= 0 ? '+' : ''}${dif}.`, 'ok');
    else estado(ok ? 'Resuelto, pero con ayuda o con un error: no suma.' : 'Esta era la solución. Pulsa Siguiente.', ok ? '' : 'mal');
  }

  function jugada(m) {
    if (P.fin) return;
    const s = tab.s, uci = M.aUci(m), esperado = P.p.sol[P.paso];
    const nuevo = M.mover(s, m);
    const ultimaMia = P.paso === P.p.sol.length - 1;
    const alternativa = P.paso === 0 && (P.p.otras || []).includes(uci);
    if (uci === esperado || alternativa || (ultimaMia && M.estado(nuevo) === 'mate')) {
      P.paso++;
      tab.poner({ s: nuevo, ultima: [m.de, m.a], pista: -1, flecha: null, marca: { sq: m.a, ok: true } });
      if (R.activo && (alternativa || P.paso >= P.p.sol.length)) return rushAcierto();
      if (alternativa || P.paso >= P.p.sol.length) return terminar(true);
      estado('¡Bien! Sigue…', 'ok');
      tab.poner({ activo: false });
      const actual = P.p;
      setTimeout(() => {
        if (P.p !== actual || P.fin) return;
        const r = M.deUci(tab.s, P.p.sol[P.paso]);
        P.paso++;
        tab.poner({ s: M.mover(tab.s, r), ultima: [r.de, r.a], marca: null, activo: true });
        estado('Tu turno: ¿cuál es la siguiente?');
      }, 450);
    } else if (R.activo) {
      rushFallo(m);
    } else {
      if (!P.fallado) { P.fallado = true; registrar(false); }
      tab.poner({ marca: { sq: m.a, ok: false } });
      estado(`${M.san(s, m)} no es la jugada. Prueba otra vez o mira la solución.`, 'mal');
    }
  }


  // ---- Modos ----
  function infoModo() {
    const e = $('#pz-modo-info');
    if (modo === 'errores') { const n = pendientes().length, total = Object.keys(repasos()).length; e.textContent = `${n} para repasar hoy · ${total} en total. Cada acierto lo aleja: vuelve a los 1, 3, 7 y 21 días.`; }
    else if (modo === 'normal') e.textContent = '';
    else e.textContent = modo === 'sup' ? 'Sin límite de tiempo. Los puzzles se ponen cada vez más difíciles. No cambia tu nivel.' : 'Resuelve todos los que puedas. Con 3 errores también se termina. No cambia tu nivel.';
    const rec = (App.prog.rush || {})[modo];
    $('#pz-r-record').textContent = modo in { t3: 1, t5: 1, sup: 1 } ? `Tu récord: ${rec || 0}` : '';
  }
  function ponerModo(m) {
    if (R.activo) rushFin(true);
    modo = m; App.ls.set('ajedrez-modo-pz', m);
    const rush = m in { t3: 1, t5: 1, sup: 1 };
    $('#pz-rush').hidden = !rush;
    $('#pz-botones').hidden = $('#pz-temacard').hidden = rush;
    $('#pz-r-tiempo').textContent = m === 'sup' ? '∞' : m === 't3' ? '3:00' : '5:00';
    $('#pz-r-pts').textContent = 0; $('#pz-r-vidas').textContent = '0 / 3';
    infoModo();
    if (rush) { P.p = null; tab.poner({ s: M.desdeFen(M.INICIAL), activo: false, ultima: null, marca: null, pista: -1 }); estado('Pulsa Empezar cuando estés listo.'); }
    else elegir();
  }
  function rushEmpezar() {
    if (!PUZ.length) return;
    Object.assign(R, { activo: true, pts: 0, errores: 0, nivel: 600, usados: new Set(), fin: performance.now() + (modo === 't3' ? 180000 : 300000) });
    $('#pz-r-pts').textContent = 0; $('#pz-r-vidas').textContent = '0 / 3';
    $('#pz-r-empezar').textContent = 'Abandonar';
    clearInterval(R.timer);
    if (modo !== 'sup') { R.timer = setInterval(rushTic, 200); rushTic(); }
    estado('¡Vamos! Encuentra la mejor jugada.');
    elegir();
  }
  function rushTic() {
    const r = R.fin - performance.now();
    $('#pz-r-tiempo').textContent = App.formatoReloj ? App.formatoReloj(r).replace(/\.\d$/, '') : Math.ceil(r / 1000);
    if (r <= 0) rushFin();
  }
  function rushAcierto() {
    R.pts++; R.nivel = Math.min(2600, R.nivel + 60);
    $('#pz-r-pts').textContent = R.pts;
    App.prog.dias[App.hoy()] = (App.prog.dias[App.hoy()] || 0) + 1;
    tab.poner({ activo: false });
    setTimeout(() => { if (R.activo) elegir(); }, 250);
  }
  function rushFallo(m) {
    R.errores++;
    $('#pz-r-vidas').textContent = `${R.errores} / 3`;
    tab.poner({ marca: { sq: m.a, ok: false }, activo: false });
    if (R.errores >= 3) return rushFin();
    estado(`Fallo ${R.errores} de 3. Siguiente…`, 'mal');
    setTimeout(() => { if (R.activo) { estado('¡Sigue!'); elegir(); } }, 600);
  }
  function rushFin(silencioso) {
    if (!R.activo) return;
    R.activo = false; clearInterval(R.timer);
    tab.poner({ activo: false });
    $('#pz-r-empezar').textContent = 'Empezar otra vez';
    const rec = App.prog.rush = App.prog.rush || {}, antes = rec[modo] || 0;
    rec[modo] = Math.max(antes, R.pts);
    App.guardar(); cifras(); infoModo();
    if (!silencioso) estado(R.pts > antes ? `¡Nuevo récord: ${R.pts} resueltos!` : `Terminado: ${R.pts} resueltos. Tu récord es ${antes}.`, R.pts > antes ? 'ok' : '');
  }

  App.seccion('puzzles', {
    iniciar() {
      tab = App.Tablero($('#pz-tab'), jugada);
      tab.poner({ s: M.desdeFen(M.INICIAL), activo: false });
      $('#pz-tema').innerHTML = ['mix', 'fork', 'pin', 'skewer', 'discoveredAttack', 'hangingPiece', 'mateIn1', 'mateIn2', 'mateIn3', 'backRankMate',
        'sacrifice', 'deflection', 'attraction', 'promotion', 'endgame', 'opening', 'defensiveMove'].map(t => `<option value="${t}">${App.esc(TEMAS[t])}</option>`).join('');
      $('#pz-tema').value = App.ls.get('ajedrez-tema', 'mix');
      $('#pz-tema').onchange = () => { App.ls.set('ajedrez-tema', $('#pz-tema').value); elegir(); };
      $('#pz-pista').onclick = () => {
        if (P.fin || !P.p) return;
        P.ayuda = true;
        const m = M.deUci(tab.s, P.p.sol[P.paso]);
        tab.poner({ pista: m.de });
        estado('Mueve la pieza marcada en azul.');
      };
      $('#pz-sol').onclick = () => {
        if (P.fin || !P.p) return;
        P.ayuda = true; P.fin = true;
        // REGRESIÓN: ver la solución y pasar enseguida al siguiente no registraba el fallo
        if (!P.registrado) registrar(false);
        let s = tab.s, i = P.paso;
        const actual = P.p;
        tab.poner({ activo: false });
        const paso = () => {
          if (P.p !== actual) return;
          if (i >= P.p.sol.length) { P.fin = false; return terminar(false); }
          const m = M.deUci(s, P.p.sol[i]);
          s = M.mover(s, m); i++;
          tab.poner({ s, ultima: [m.de, m.a], pista: -1, flecha: null, marca: null });
          setTimeout(paso, 700);
        };
        paso();
      };
      $('#pz-modo').onchange = () => ponerModo($('#pz-modo').value);
      $('#pz-r-empezar').onclick = () => R.activo ? rushFin() : rushEmpezar();
      $('#pz-otra').onclick = () => {
        if (P.p && !P.fin && !P.registrado && P.paso > 0) registrar(false);
        elegir();
      };
      fetch('puzzles.json').then(r => { if (!r.ok) throw new Error(); return r.json(); })
        // Formato compacto: [id, fen, última jugada del rival, solución, dificultad, temas]
        .then(d => { PUZ = d.map(x => Array.isArray(x) ? { id: x[0], fen: x[1], ult: x[2], sol: x[3].split(' '), r: x[4], t: x[5].split(' ') } : x); })
        .then(() => { porId = new Map(PUZ.map(p => [p.id, p])); })
        .catch(() => { PUZ = desdeLecciones(); App.$('#pz-fuente').textContent = 'Por ahora, los puzzles son los ejercicios de las lecciones.'; })
        .finally(() => {
          if (!porId.size) porId = new Map(PUZ.map(p => [p.id, p]));
          cargados = true;
          modo = App.ls.get('ajedrez-modo-pz', 'normal');
          if (modo in { t3: 1, t5: 1, sup: 1 }) modo = 'normal';
          $('#pz-modo').value = modo;
          if (App.vista === 'puzzles') ponerModo(modo); else infoModo();
        });
    },
    mostrar() {
      cifras();
      if (cargados && !P.p) elegir();
      else if (!cargados) estado('Cargando puzzles…');
    },
  });
})();
