// Funciones puras para analizar partidas: leer PGN (de chess.com, Lichess o escrito a mano),
// pasar evaluaciones a probabilidad de ganar, clasificar jugadas y calcular la precisión.
(function (raiz) {
  const M = typeof module !== 'undefined' && module.exports ? require('./motor.js') : raiz.Motor;

  // ---------- PGN ----------
  function leerPgn(texto) {
    const cab = {};
    texto = String(texto || '').replace(/\r/g, '');
    texto = texto.replace(/^\s*\[(\w+)\s+"([^"]*)"\]\s*$/gm, (_, k, v) => { cab[k] = v; return ''; });
    texto = texto.replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
    // Quitar variantes (pueden estar anidadas)
    let antes;
    do { antes = texto; texto = texto.replace(/\([^()]*\)/g, ' '); } while (texto !== antes);
    const fen = cab.FEN || M.INICIAL;
    let s;
    try { s = M.desdeFen(fen); } catch (e) { return { error: 'La posición inicial (FEN) no es válida.' }; }
    const inicial = s, jugadas = [];
    const fichas = texto.replace(/\$\d+/g, ' ').split(/\s+/).filter(Boolean);
    for (let f of fichas) {
      f = f.replace(/^\d+\.+/, '');
      if (!f || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(f)) continue;
      const m = jugadaSan(s, f);
      if (!m) return { error: `No entiendo la jugada "${f}" (jugada ${Math.floor(jugadas.length / 2) + 1}).`, cab, fen, jugadas };
      jugadas.push(M.aUci(m));
      s = M.mover(s, m);
    }
    return { cab, fen: M.aFen(inicial), jugadas };
  }

  function jugadaSan(s, san) {
    const limpia = san.replace(/[?!]+$/, '').replace(/0/g, 'O').replace(/[+#]+$/, '').replace(/^([a-h][18])([QRBN])$/, '$1=$2');
    try { const m = M.deSan(s, limpia); if (m) return m; } catch (e) {}
    // Último recurso: comparar con la notación de cada jugada legal
    const sin = x => x.replace(/[+#=]/g, '');
    return M.legales(s).find(m => sin(M.san(s, m)) === sin(limpia)) || null;
  }

  // ---------- Evaluación ----------
  const MATE = 100000;
  // Evaluación del motor (punto de vista del que mueve) a centipeones desde las blancas
  function aBlancas(v, turno) {
    let cp = v;
    if (Math.abs(v) > MATE - 1000) cp = Math.sign(v) * (10000 - (MATE - Math.abs(v)));   // mate: muy grande, mayor cuanto más cerca
    return turno === 'w' ? cp : -cp;
  }
  // Probabilidad de ganar (0 a 1) para las blancas, la misma curva que usa Lichess
  const ganar = cp => 1 / (1 + Math.exp(-0.00368208 * Math.max(-2000, Math.min(2000, cp))));
  function textoEval(cp) {
    if (Math.abs(cp) > 9000) { const n = Math.ceil((10000 - Math.abs(cp)) / 2); return (cp > 0 ? '' : '-') + 'M' + Math.max(1, n); }
    const p = cp / 100;
    return (p > 0 ? '+' : '') + p.toFixed(1);
  }

  // Clasifica la jugada del bando `color` que pasó de la evaluación `antes` a `despues` (centipeones desde las blancas)
  function clasificar(antes, despues, color, eraLaMejor) {
    const signo = color === 'w' ? 1 : -1;
    const perdida = Math.max(0, (ganar(antes) - ganar(despues)) * signo);   // de 0 a 1
    let clase;
    if (eraLaMejor || perdida < 0.02) clase = 'mejor';
    else if (perdida < 0.05) clase = 'buena';
    else if (perdida < 0.10) clase = 'imprecision';
    else if (perdida < 0.20) clase = 'error';
    else clase = 'grave';
    // Si ya estaba todo decidido (más de 95 %), no se castiga
    if (clase !== 'mejor' && ganar(antes * signo) > 0.97 && ganar(despues * signo) > 0.95) clase = 'buena';
    return { clase, perdida };
  }
  // Precisión de una jugada (fórmula de Lichess), 0 a 100
  const precisionJugada = perdida => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * perdida * 100) - 3.1669));

  function resumen(jugadas) {
    const r = { w: { n: 0, suma: 0, imprecision: 0, error: 0, grave: 0 }, b: { n: 0, suma: 0, imprecision: 0, error: 0, grave: 0 } };
    for (const j of jugadas) {
      if (!j.clase) continue;
      const x = r[j.color];
      x.n++; x.suma += precisionJugada(j.perdida);
      if (x[j.clase] !== undefined) x[j.clase]++;
    }
    for (const c of ['w', 'b']) r[c].precision = r[c].n ? Math.round(r[c].suma / r[c].n * 10) / 10 : null;
    return r;
  }

  const Analisis = { MATE_MOTOR: MATE, leerPgn, jugadaSan, aBlancas, ganar, textoEval, clasificar, precisionJugada, resumen };
  if (typeof module !== 'undefined' && module.exports) module.exports = Analisis;
  else raiz.Analisis = Analisis;
})(this);
