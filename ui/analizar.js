// Analizar: tablero libre, cargar partidas en PGN (por ejemplo de chess.com) y revisión jugada por jugada.
(function () {
  const M = window.Motor, AN = window.Analisis, $ = App.$;
  const SIGNO = { imprecision: '?!', error: '?', grave: '??' };
  const NOMBRE = { imprecision: 'Imprecisión', error: 'Error', grave: 'Error grave', mejor: 'La mejor jugada', buena: 'Buena jugada' };
  const A = { inicial: null, linea: [], pos: 0, evals: [], var: null, orient: 'w', titulo: '', yo: null, motor: false, revision: 0, revisada: false };
  let tab, vivo = 0;

  const sMain = i => i === 0 ? A.inicial : A.linea[i - 1].t;
  function actual() {
    if (!A.var) return sMain(A.pos);
    return A.var.pos === 0 ? sMain(A.var.desde) : A.var.hist[A.var.pos - 1].t;
  }
  function ultimaJugada() {
    if (A.var) return A.var.pos ? A.var.hist[A.var.pos - 1].m : (A.var.desde ? A.linea[A.var.desde - 1].m : null);
    return A.pos ? A.linea[A.pos - 1].m : null;
  }
  const paso = (s, m) => ({ s, m, san: M.san(s, m), uci: M.aUci(m), t: M.mover(s, m) });

  function cargar({ fen, jugadas = [], titulo = '', yo = null, orient }) {
    A.revision++;
    A.inicial = M.desdeFen(fen || M.INICIAL);
    A.linea = []; A.evals = []; A.var = null; A.revisada = false;
    let s = A.inicial;
    for (const u of jugadas) { const m = M.deUci(s, u); if (!m) break; const p = paso(s, m); A.linea.push(p); s = p.t; }
    A.pos = A.linea.length ? 0 : 0;
    A.titulo = titulo; A.yo = yo;
    A.orient = orient || yo || A.inicial.turno;
    $('#an-resumen').hidden = true;
    $('#an-progreso').textContent = '';
    pintar();
  }

  // ---- Revisión completa de la partida ----
  async function revisar() {
    if (!A.linea.length) { aviso('Primero carga una partida o juega algunas jugadas.'); return; }
    const yo = ++A.revision;
    A.var = null; A.evals = [];
    $('#an-revisar').disabled = true;
    const ms = A.linea.length > 80 ? 250 : 400;
    for (let i = 0; i <= A.linea.length; i++) {
      $('#an-progreso').textContent = `Analizando jugada ${Math.min(i + 1, A.linea.length)} de ${A.linea.length}…`;
      const r = await App.analizar(M.aFen(sMain(i)), ms);
      if (yo !== A.revision) return;
      A.evals[i] = r;
      if (i > 0) clasificar(i - 1);
      if (i === A.pos || i % 6 === 0) pintar();
    }
    $('#an-progreso').textContent = '';
    $('#an-revisar').disabled = false;
    A.revisada = true;
    if (App.anotar) App.anotar('an');
    resumen(); pintar();
  }
  function clasificar(k) {
    const j = A.linea[k], antes = A.evals[k], despues = A.evals[k + 1];
    if (!antes || !despues) return;
    const c = AN.clasificar(antes.cp, despues.cp, j.s.turno, antes.uci === j.uci);
    j.clase = c.clase; j.perdida = c.perdida; j.color = j.s.turno;
  }
  function resumen() {
    const r = AN.resumen(A.linea);
    const fila = (t, k) => `<tr><th scope="row">${t}</th><td>${r.w[k] ?? '—'}</td><td>${r.b[k] ?? '—'}</td></tr>`;
    $('#an-tabla').innerHTML = `<tr><th></th><th scope="col">Blancas${A.yo === 'w' ? ' (tú)' : ''}</th><th scope="col">Negras${A.yo === 'b' ? ' (tú)' : ''}</th></tr>` +
      fila('Precisión', 'precision') + fila('Imprecisiones ?!', 'imprecision') + fila('Errores ?', 'error') + fila('Errores graves ??', 'grave');
    $('#an-resumen').hidden = false;
  }

  // ---- Dibujo ----
  function pintar() {
    if (!tab) return;
    const s = actual(), ult = ultimaJugada();
    const j = !A.var && A.pos ? A.linea[A.pos - 1] : null;
    let flecha = null, coment = '';
    const ev = !A.var ? A.evals[A.pos] : null;
    if (j && j.clase) {
      const antes = A.evals[A.pos - 1];
      coment = `<b class="cl-${j.clase}">${Math.ceil(A.pos / 2)}.${j.s.turno === 'b' ? '..' : ''} ${App.esc(j.san)}${SIGNO[j.clase] || ''}</b> ${NOMBRE[j.clase]}.`;
      if (['imprecision', 'error', 'grave'].includes(j.clase) && antes && antes.uci) {
        const mj = M.deUci(j.s, antes.uci);
        coment += ` Lo mejor era <b>${App.esc(M.san(j.s, mj))}</b>.`;
        flecha = [mj.de, mj.a];
      }
    }
    if (!flecha && A.motor && A.vivo && A.vivo.fen === M.aFen(s) && A.vivo.uci) { const m = M.deUci(s, A.vivo.uci); if (m) flecha = [m.de, m.a]; }
    tab.poner({ s, orient: A.orient, ultima: ult ? [ult.de, ult.a] : null, flecha, activo: true });
    $('#an-coment').innerHTML = coment || (A.var ? 'Estás explorando una variante. Pulsa «Volver a la partida» para seguir con la original.' : '');
    $('#an-coment').hidden = !$('#an-coment').innerHTML;
    $('#an-volver').hidden = !A.var;
    barra(ev ? ev.cp : (A.motor && A.vivo && A.vivo.fen === M.aFen(s) ? A.vivo.cp : null));
    lista();
    $('#an-motor-nombre').textContent = `Motor: ${App.nombreMotor}`;
    $('#an-titulo').textContent = A.titulo || (A.linea.length ? `${A.linea.length} jugadas` : 'Tablero libre: mueve las piezas que quieras.');
    if (A.motor) motorVivo();
  }
  function barra(cp) {
    const b = $('#an-barra');
    b.classList.toggle('giro', A.orient === 'b');
    if (cp === null || cp === undefined) { $('#an-barra i').style.height = '50%'; $('#an-barra span').textContent = ''; return; }
    $('#an-barra i').style.height = Math.round(AN.ganar(cp) * 100) + '%';
    const sp = $('#an-barra span');
    sp.textContent = AN.textoEval(cp);
    sp.className = cp >= 0 ? 'bl' : 'ng';
  }
  function lista() {
    const caja = $('#an-jugadas');
    caja.innerHTML = A.linea.map((j, k) => {
      const num = Math.floor((k + (A.inicial.turno === 'b' ? 1 : 0)) / 2) + 1;
      const n = j.s.turno === 'w' ? `<span class="n">${num}.</span>` : k === 0 ? `<span class="n">${num}.</span><span class="vacia">…</span>` : '';
      return n + `<button type="button" data-k="${k + 1}" class="${!A.var && A.pos === k + 1 ? 'act' : ''} ${j.clase ? 'cl-' + j.clase : ''}">${App.esc(j.san)}${SIGNO[j.clase] || ''}</button>`;
    }).join('') || '<span class="sub">Sin jugadas todavía.</span>';
    if (A.var) caja.innerHTML += `<div class="variante">Variante: ${A.var.hist.map((h, k) => `<button type="button" data-v="${k + 1}" class="${A.var.pos === k + 1 ? 'act' : ''}">${App.esc(h.san)}</button>`).join(' ')}</div>`;
    const act = caja.querySelector('.act');
    if (act) act.scrollIntoView({ block: 'nearest' });
  }
  function aviso(t) { const e = $('#an-coment'); e.textContent = t; e.hidden = false; }

  async function motorVivo() {
    const s = actual(), fen = M.aFen(s);
    if (A.vivo && A.vivo.fen === fen) return;
    const id = ++vivo;
    A.vivo = { fen, cp: null, uci: null };
    const r = await App.analizar(fen, 900, { vivo: true });
    if (id !== vivo || !A.motor) return;
    A.vivo = { fen, cp: r.cp, uci: r.uci };
    if (M.aFen(actual()) === fen) pintar();
  }

  // ---- Movimiento y navegación ----
  function mover(m) {
    const s = actual(), uci = M.aUci(m);
    if (!A.var) {
      if (A.pos < A.linea.length && A.linea[A.pos].uci === uci) A.pos++;
      else if (A.pos === A.linea.length && !A.revisada) { A.linea.push(paso(s, m)); A.pos++; }
      else A.var = { desde: A.pos, hist: [paso(s, m)], pos: 1 };
    } else {
      const v = A.var;
      if (v.pos < v.hist.length && v.hist[v.pos].uci === uci) v.pos++;
      else { v.hist = v.hist.slice(0, v.pos); v.hist.push(paso(s, m)); v.pos++; }
    }
    pintar();
  }
  function ir(d) {
    if (A.var) {
      const v = A.var;
      if (d === -Infinity || (d < 0 && v.pos === 0)) { A.pos = v.desde; A.var = null; }
      else v.pos = Math.max(0, Math.min(v.hist.length, d === Infinity ? v.hist.length : v.pos + d));
    } else A.pos = Math.max(0, Math.min(A.linea.length, d === Infinity ? A.linea.length : d === -Infinity ? 0 : A.pos + d));
    pintar();
  }
  function siguienteError() {
    const malas = A.linea.map((j, k) => ({ j, k })).filter(({ j }) => ['error', 'grave'].includes(j.clase) && (!A.yo || j.color === A.yo));
    if (!malas.length) { aviso(A.revisada ? 'No hay errores ni errores graves. ¡Muy bien jugado!' : 'Primero pulsa «Revisar la partida».'); return; }
    const sig = malas.find(({ k }) => k + 1 > A.pos) || malas[0];
    A.var = null; A.pos = sig.k + 1; pintar();
  }

  // Abrir desde otras secciones (por ejemplo, al terminar una partida contra el bot)
  App.abrirAnalisis = (op) => { App.ir('analizar'); cargar(op); if (op.revisar) revisar(); };

  App.seccion('analizar', {
    iniciar() {
      tab = App.Tablero($('#an-tab'), mover);
      cargar({ fen: M.INICIAL });
      $('#an-ini').onclick = () => ir(-Infinity);
      $('#an-atras').onclick = () => ir(-1);
      $('#an-adel').onclick = () => ir(1);
      $('#an-fin').onclick = () => ir(Infinity);
      $('#an-girar').onclick = () => { A.orient = A.orient === 'w' ? 'b' : 'w'; pintar(); };
      $('#an-volver').onclick = () => ir(-Infinity);
      $('#an-revisar').onclick = revisar;
      $('#an-error').onclick = siguienteError;
      $('#an-motor').onchange = () => { A.motor = $('#an-motor').checked; A.vivo = null; pintar(); };
      $('#an-nuevo').onclick = () => cargar({ fen: M.INICIAL });
      $('#an-cargar').onclick = () => {
        const t = $('#an-pgn').value.trim();
        if (!t) { aviso('Pega el PGN de la partida en el cuadro.'); return; }
        if (/^[rnbqkpRNBQKP1-8]+(\/[rnbqkpRNBQKP1-8]+){7}\s+[wb]/.test(t)) {   // es una posición FEN
          try { M.desdeFen(t); cargar({ fen: t, titulo: 'Posición cargada' }); } catch (e) { aviso('Esa posición (FEN) no es válida.'); }
          return;
        }
        const r = AN.leerPgn(t);
        if (r.error) { aviso(r.error); return; }
        const c = r.cab, titulo = c.White ? `${c.White} – ${c.Black}${c.Result && c.Result !== '*' ? ' · ' + c.Result : ''}` : 'Partida cargada';
        const yo = ($('#an-yo').value || '').trim().toLowerCase();
        const color = yo && c.White && c.White.toLowerCase() === yo ? 'w' : yo && c.Black && c.Black.toLowerCase() === yo ? 'b' : null;
        if (yo) App.ls.set('ajedrez-usuario', $('#an-yo').value.trim());
        cargar({ fen: r.fen, jugadas: r.jugadas, titulo, yo: color });
        revisar();
      };
      $('#an-yo').value = App.ls.get('ajedrez-usuario', '');
      $('#an-jugadas').onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.k) { A.var = null; A.pos = Number(b.dataset.k); }
        else if (b.dataset.v) A.var.pos = Number(b.dataset.v);
        pintar();
      };
      document.addEventListener('keydown', e => {
        if (App.vista !== 'analizar' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
        const d = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }[e.key];
        if (d) { e.preventDefault(); ir(d); }
      });
      // La barra de evaluación mide lo mismo que el tablero
      const ajustar = () => { const t = $('#an-tab .tablero'); if (t) $('#an-barra').style.height = t.offsetHeight + 'px'; };
      if (window.ResizeObserver) new ResizeObserver(ajustar).observe($('#an-tab'));
    },
    mostrar() { App.alCambiarMotor = pintar; pintar(); },
  });
})();
