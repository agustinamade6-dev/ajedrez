// Motor de análisis. Usa Stockfish 19 (versión liviana, en un Worker) y, si el navegador no lo
// puede cargar, la versión en JavaScript puro; como último recurso, el motor propio de bot.js.
// App.analizar(fen, ms, { vivo }) → { uci, cp (centipeones desde las blancas), prof }
(function () {
  const M = window.Motor, A = window.Analisis;
  const ARCHIVOS = ['motor/stockfish-19-lite-single.js', 'motor/stockfish-19-asm.js'];
  App.nombreMotor = 'cargando…';

  // ---- Stockfish por UCI ----
  let sf = null, cola = [], actual = null;
  function arrancar(k) {
    if (k >= ARCHIVOS.length) return Promise.resolve(null);
    return new Promise(res => {
      let w, listo = false;
      const fallo = () => { if (listo) return; listo = true; try { w && w.terminate(); } catch (e) {} res(arrancar(k + 1)); };
      try { w = new Worker(ARCHIVOS[k]); } catch (e) { return fallo(); }
      const espera = setTimeout(fallo, k === 0 ? 10000 : 20000);
      w.onerror = fallo;
      w.onmessage = e => {
        if (String(e.data).startsWith('uciok')) {
          w.postMessage('isready');
        } else if (String(e.data).startsWith('readyok') && !listo) {
          listo = true; clearTimeout(espera);
          w.onmessage = ev => linea(String(ev.data));
          w.onerror = () => { sf = null; App.nombreMotor = 'motor propio'; if (actual) { actual.res(null); actual = null; } for (const x of cola) x.res(null); cola = []; };
          res(w);
        }
      };
      w.postMessage('uci');
    });
  }
  const listo = arrancar(0).then(w => {
    sf = w;
    App.nombreMotor = w ? 'Stockfish 19' : 'motor propio';
    if (w) w.postMessage('setoption name Hash value 32');
    if (App.alCambiarMotor) App.alCambiarMotor();
  });

  function linea(t) {
    if (!actual) return;
    if (t.startsWith('info') && / pv /.test(t)) {
      const prof = / depth (\d+)/.exec(t), cp = / score cp (-?\d+)/.exec(t), mate = / score mate (-?\d+)/.exec(t), pv = / pv (\S+)/.exec(t);
      if (/ multipv (\d+)/.exec(t) && !/ multipv 1 /.test(t + ' ')) return;
      if (cp) actual.v = Number(cp[1]);
      if (mate) { const n = Number(mate[1]); actual.v = (n > 0 ? 1 : -1) * (A.MATE_MOTOR - Math.max(1, Math.abs(n) * 2 - 1)); }
      if (pv) actual.uci = pv[1];
      if (prof) actual.prof = Number(prof[1]);
    } else if (t.startsWith('bestmove')) {
      const x = actual; actual = null;
      const b = t.split(' ')[1];
      if (b && b !== '(none)') x.uci = x.uci || b;
      x.res(x.uci ? { uci: b && b !== '(none)' ? b : x.uci, cp: A.aBlancas(x.v || 0, x.turno), prof: x.prof } : null);
      siguiente();
    }
  }
  function siguiente() {
    if (actual || !cola.length || !sf) return;
    actual = cola.shift();
    sf.postMessage('position fen ' + actual.fen);
    sf.postMessage('go movetime ' + actual.ms);
  }

  // ---- Respaldo: el motor propio en otro Worker ----
  let propio = null, n = 0;
  const esperas = {};
  function conPropio(fen, ms) {
    if (!propio) {
      try {
        propio = new Worker('bot.js');
        propio.onmessage = e => { const f = esperas[e.data.id]; delete esperas[e.data.id]; if (f) f(e.data); };
      } catch (e) { return Promise.resolve(null); }
    }
    const id = ++n, turno = M.desdeFen(fen).turno;
    return new Promise(res => { esperas[id] = res; propio.postMessage({ id, fen, analizar: true, tiempo: ms }); })
      .then(r => r && r.uci ? { uci: r.uci, cp: A.aBlancas(r.eval, turno), prof: r.prof } : null);
  }

  App.analizar = async (fen, ms = 500, op = {}) => {
    const s = M.desdeFen(fen), e = M.estado(s);
    if (e === 'mate') return { uci: null, cp: s.turno === 'w' ? -10000 : 10000, fin: true };
    if (e === 'ahogado') return { uci: null, cp: 0, fin: true };
    await listo;
    let r = null;
    if (sf) {
      // El análisis "en vivo" reemplaza a otro en vivo que todavía espera turno
      if (op.vivo) cola = cola.filter(x => { if (x.vivo) { x.res(null); return false; } return true; });
      r = await new Promise(res => { cola.push({ fen, ms, res, turno: s.turno, vivo: !!op.vivo }); siguiente(); });
    } else r = await conPropio(fen, ms);
    return r || { uci: null, cp: 0 };
  };
})();
