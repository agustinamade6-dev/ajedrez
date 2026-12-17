// Entrenador de aperturas: aprender jugada a jugada y practicar de memoria.
(function () {
  const M = window.Motor, $ = App.$, APS = window.APERTURAS;
  const A = { ap: null, li: 0, jug: [], i: 0, modo: 'aprender', errores: 0, fin: false, tok: 0, tuNota: '' };
  let tab;
  const clave = () => A.ap.id + '/' + A.li;
  App.dominio = (id, li) => Math.min(1, ((App.prog.aps[id + '/' + li] || {}).perfectas || 0) / 3);
  const numero = i => Math.floor(i / 2) + 1 + (i % 2 ? '… ' : '. ');
  function estado(txt, tipo = '') { const e = $('#ap-estado'); e.textContent = txt; e.className = 'estado ' + tipo; }

  function posicionHasta(n) {
    let s = M.desdeFen(M.INICIAL), ult = null;
    for (let k = 0; k < n; k++) { const m = M.deSan(s, A.jug[k].san); ult = [m.de, m.a]; s = M.mover(s, m); }
    return { s, ult };
  }

  function elegir(id, li = 0) {
    A.ap = APS.find(a => a.id === id) || APS[0];
    A.li = Math.min(li, A.ap.lineas.length - 1);
    A.jug = App.partir(A.ap.lineas[A.li].pgn);
    $('#ap-nombre').textContent = A.ap.nombre;
    $('#ap-meta').textContent = `Con ${A.ap.lado === 'w' ? 'blancas' : 'negras'} · ${A.ap.eco} · ${A.ap.nivel}`;
    $('#ap-idea').textContent = A.ap.idea;
    $('#ap-planes').innerHTML = A.ap.planes.map(p => `<li>${App.esc(p)}</li>`).join('');
    $('#ap-linea').innerHTML = A.ap.lineas.map((l, k) => `<option value="${k}">${App.esc(l.nombre)}</option>`).join('');
    $('#ap-linea').value = A.li;
    App.ls.set('ajedrez-apertura', [A.ap.id, A.li]);
    lista();
    modo(A.modo);
  }

  function modo(m) {
    A.tok++; A.modo = m; A.errores = 0; A.fin = false; A.tuNota = '';
    $('#ap-m-ap').setAttribute('aria-pressed', String(m === 'aprender'));
    $('#ap-m-pr').setAttribute('aria-pressed', String(m === 'practicar'));
    $('#ap-nav').hidden = m !== 'aprender';
    $('#ap-prnav').hidden = m !== 'practicar';
    irA(0);
    if (m === 'practicar') {
      estado(`Juegas con ${A.ap.lado === 'w' ? 'blancas' : 'negras'}. Haz las jugadas de la línea de memoria.`);
      $('#ap-nota').textContent = 'Las explicaciones aparecen cuando aciertas.';
      rival();
    }
  }

  function irA(n) {
    A.i = Math.max(0, Math.min(n, A.jug.length));
    const { s, ult } = posicionHasta(A.i);
    tab.poner({ s, orient: A.ap.lado, ultima: ult, flecha: null, pista: -1, marca: null,
      activo: A.modo === 'aprender' ? A.i < A.jug.length : (!A.fin && s.turno === A.ap.lado) });
    jugadas();
    if (A.modo === 'aprender') {
      $('#ap-nota').textContent = A.i === 0 ? 'Pulsa ▶ o haz la jugada en el tablero para empezar.' : (A.jug[A.i - 1].nota || 'Sigue con ▶.');
      if (A.i < A.jug.length) {
        const m = M.deSan(s, A.jug[A.i].san);
        tab.poner({ flecha: [m.de, m.a] });
        estado(`Siguiente: ${numero(A.i)}${A.jug[A.i].san}`);
      } else estado('Fin de la línea. Ahora prueba en modo Practicar.', 'ok');
    }
  }

  function jugadas() {
    $('#ap-jug').innerHTML = A.jug.map((j, k) => (k % 2 === 0 ? `<span class="n">${k / 2 + 1}.</span>` : '') +
      `<span class="${k === A.i - 1 ? 'act' : ''}">${k < A.i || A.modo === 'aprender' ? App.esc(j.san) : '…'}</span>`).join('');
  }

  function rival() {
    if (A.i >= A.jug.length) return finPractica();
    if (tab.s.turno === A.ap.lado) { tab.poner({ activo: true }); return; }
    tab.poner({ activo: false });
    const tok = ++A.tok;
    setTimeout(() => {
      if (tok !== A.tok) return;
      irA(A.i + 1);
      const n = A.jug[A.i - 1].nota;
      const txt = [A.tuNota, n ? `Rival (${A.jug[A.i - 1].san}): ${n}` : ''].filter(Boolean).join(' — ');
      A.tuNota = '';
      if (txt) $('#ap-nota').textContent = txt;
      if (A.i >= A.jug.length) finPractica();
    }, 450);
  }

  function finPractica() {
    A.fin = true;
    tab.poner({ activo: false });
    const r = App.prog.aps[clave()] || { perfectas: 0, intentos: 0 };
    r.intentos++;
    if (!A.errores) r.perfectas++;
    r.ultima = Date.now();
    App.prog.aps[clave()] = r; App.guardar();
    estado(A.errores ? `Línea completa con ${A.errores} error${A.errores > 1 ? 'es' : ''}. ¡Otra vez!`
      : `¡Perfecta! Dominio de la línea: ${Math.round(App.dominio(A.ap.id, A.li) * 100)}%.`, A.errores ? '' : 'ok');
    lista();
  }

  function jugada(m) {
    const s = tab.s, esperado = M.deSan(s, A.jug[A.i].san);
    if (esperado && M.aUci(m) === M.aUci(esperado)) {
      irA(A.i + 1);
      if (A.modo === 'practicar') {
        const n = A.jug[A.i - 1].nota;
        A.tuNota = n ? `Tú (${A.jug[A.i - 1].san}): ${n}` : '';
        $('#ap-nota').textContent = A.tuNota;
        estado('Correcto.', 'ok');
        rival();
      }
    } else {
      const san = M.san(s, m);
      if (A.modo === 'practicar') A.errores++;
      tab.poner({ marca: { sq: m.a, ok: false } });
      estado(A.modo === 'practicar' ? `${san} no es la jugada de la línea. Inténtalo de nuevo.` : `${san} es posible, pero en esta línea se juega ${A.jug[A.i].san}.`, 'mal');
    }
  }

  const GRUPOS = [
    ['Con blancas', a => a.lado === 'w'],
    ['Con negras contra 1.e4', a => a.lado === 'b' && a.lineas[0].pgn.startsWith('e4')],
    ['Con negras contra 1.d4', a => a.lado === 'b' && a.lineas[0].pgn.startsWith('d4')],
  ];
  function lista() {
    $('#ap-lista').innerHTML = GRUPOS.map(([titulo, f]) => `<h3 class="grupo">${titulo}</h3><div class="lista">` +
      APS.filter(f).map(a => {
        const d = a.lineas.reduce((n, l, k) => n + App.dominio(a.id, k), 0) / a.lineas.length;
        return `<button type="button" class="card ap ${A.ap && A.ap.id === a.id ? 'sel' : ''}" data-id="${a.id}">
          <strong>${App.esc(a.nombre)}</strong><span class="sub">${App.esc(a.nivel)} · ${a.lineas.length} línea${a.lineas.length > 1 ? 's' : ''}</span>
          <span class="barra"><i style="width:${Math.round(d * 100)}%"></i></span></button>`;
      }).join('') + '</div>').join('');
    App.$$('#ap-lista .ap').forEach(b => b.onclick = () => { elegir(b.dataset.id, 0); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  App.seccion('aperturas', {
    iniciar() {
      tab = App.Tablero($('#ap-tab'), jugada);
      $('#ap-m-ap').onclick = () => modo('aprender');
      $('#ap-m-pr').onclick = () => modo('practicar');
      $('#ap-ini').onclick = () => irA(0);
      $('#ap-ant').onclick = () => irA(A.i - 1);
      $('#ap-sig').onclick = () => irA(A.i + 1);
      $('#ap-fin').onclick = () => irA(A.jug.length);
      $('#ap-rei').onclick = () => modo('practicar');
      $('#ap-ver').onclick = () => {
        if (A.fin || A.i >= A.jug.length) return;
        A.errores++;
        const m = M.deSan(tab.s, A.jug[A.i].san);
        tab.poner({ flecha: [m.de, m.a] });
        estado(`La jugada es ${A.jug[A.i].san} (cuenta como error).`);
      };
      $('#ap-linea').onchange = () => elegir(A.ap.id, Number($('#ap-linea').value));
      document.addEventListener('keydown', e => {
        if (App.vista !== 'aperturas' || A.modo !== 'aprender' || /SELECT|INPUT/.test(e.target.tagName)) return;
        if (e.key === 'ArrowRight') irA(A.i + 1);
        if (e.key === 'ArrowLeft') irA(A.i - 1);
      });
      const [id, li] = App.ls.get('ajedrez-apertura', ['italiana', 0]);
      elegir(id, li);
    },
    mostrar() { lista(); },
  });
})();
