// Bot de ajedrez: búsqueda alfa-beta con quiescencia, tablas de posición y libro de aperturas.
// Funciona como Web Worker (en el navegador) o como módulo de Node (para las pruebas).
(function (raiz) {
  const esWorker = typeof importScripts === 'function' && typeof window === 'undefined';
  let M, APS;
  if (esWorker) { importScripts('motor.js', 'aperturas.js', 'aperturas-mas.js'); M = self.Motor; APS = self.APERTURAS; }
  else if (typeof module !== 'undefined' && module.exports) { M = require('./motor.js'); APS = require('./aperturas.js'); }
  else { M = raiz.Motor; APS = raiz.APERTURAS; }

  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  // Tablas desde el punto de vista de las blancas; índice 0 = a8 (igual que el motor)
  const PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
        0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
        -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
        -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
        -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
        0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
        -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    kf: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30,
        -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50],
  };
  const espejo = i => (7 - (i >> 3)) * 8 + (i & 7);

  // Evaluación en centipeones desde el punto de vista del bando que mueve
  function evaluar(s) {
    let mat = 0, damas = 0, piezas = 0;
    for (const p of s.b) if (p) { const t = p.toLowerCase(); if (t === 'q') damas++; if (t !== 'p' && t !== 'k') piezas++; }
    const final = damas === 0 || piezas <= 3;
    for (let i = 0; i < 64; i++) {
      const p = s.b[i];
      if (!p) continue;
      const t = p.toLowerCase(), blanca = p !== t;
      const tabla = t === 'k' && final ? PST.kf : PST[t];
      const v = VAL[t] + tabla[blanca ? i : espejo(i)];
      mat += blanca ? v : -v;
    }
    return s.turno === 'w' ? mat : -mat;
  }

  const MATE = 100000;
  class Tiempo extends Error {}
  const orden = m => (m.captura ? 10 * VAL[m.captura.toLowerCase()] - VAL[m.pieza.toLowerCase()] + 10000 : 0) + (m.prom ? 9000 : 0);

  function buscar(s, opts) {
    const limite = opts.tiempo ? Date.now() + opts.tiempo : Infinity;
    let nodos = 0;
    const mejores = new Map();   // mejor jugada por posición, para ordenar en la siguiente iteración
    const clave = st => st.b.join(',') + st.turno + st.enroques + st.ep;

    function quies(st, alfa, beta, prof) {
      if ((++nodos & 1023) === 0 && Date.now() > limite) throw new Tiempo();
      const quieto = evaluar(st);
      if (quieto >= beta) return beta;
      if (quieto > alfa) alfa = quieto;
      if (prof > 6) return alfa;
      const caps = M.legales(st).filter(m => m.captura || m.prom).sort((a, b) => orden(b) - orden(a));
      for (const m of caps) {
        const v = -quies(M.mover(st, m), -beta, -alfa, prof + 1);
        if (v >= beta) return beta;
        if (v > alfa) alfa = v;
      }
      return alfa;
    }

    function negamax(st, prof, alfa, beta, ply) {
      if ((++nodos & 1023) === 0 && Date.now() > limite) throw new Tiempo();
      const ms = M.legales(st);
      if (!ms.length) return M.enJaque(st) ? -MATE + ply : 0;
      if (st.medio >= 100) return 0;
      if (prof <= 0) return quies(st, alfa, beta, 0);
      const k = clave(st), previa = mejores.get(k);
      ms.sort((a, b) => (previa && M.aUci(b) === previa ? 1e6 : orden(b)) - (previa && M.aUci(a) === previa ? 1e6 : orden(a)));
      let mejor = null;
      for (const m of ms) {
        const v = -negamax(M.mover(st, m), prof - 1, -beta, -alfa, ply + 1);
        if (v > alfa) { alfa = v; mejor = m; }
        if (alfa >= beta) break;
      }
      if (mejor) { if (mejores.size > 200000) mejores.clear(); mejores.set(k, M.aUci(mejor)); }
      return alfa;
    }

    // Puntúa todas las jugadas de la raíz (para los niveles bajos, que eligen entre varias buenas)
    function raizCompleta(prof) {
      return M.legales(s).map(m => ({ m, v: -negamax(M.mover(s, m), prof - 1, -MATE, MATE, 1) }));
    }

    if (opts.todas) return { lista: raizCompleta(opts.prof), nodos };

    let res = null;
    const raiz = M.legales(s);
    for (let prof = 1; prof <= opts.prof; prof++) {
      try {
        const k = clave(s), previa = mejores.get(k);
        const ms = raiz.slice().sort((a, b) => (previa && M.aUci(b) === previa ? 1e6 : orden(b)) - (previa && M.aUci(a) === previa ? 1e6 : orden(a)));
        let alfa = -MATE - 1, mejor = ms[0];
        for (const m of ms) {
          const v = -negamax(M.mover(s, m), prof - 1, -MATE - 1, -alfa, 1);
          if (v > alfa) { alfa = v; mejor = m; }
        }
        mejores.set(k, M.aUci(mejor));
        res = { m: mejor, v: alfa, prof };
        if (Math.abs(alfa) > MATE - 100) break;   // mate encontrado
      } catch (e) {
        if (!(e instanceof Tiempo)) throw e;
        break;
      }
    }
    return { ...res, nodos };
  }

  // ---- Libro de aperturas (las líneas del entrenador) ----
  const libro = new Map();
  const claveLibro = st => M.aFen(st).split(' ').slice(0, 4).join(' ');
  for (const a of APS) for (const l of a.lineas) {
    let st = M.desdeFen(M.INICIAL);
    for (const san of l.pgn.replace(/\{[^}]*\}/g, ' ').trim().split(/\s+/)) {
      const m = M.deSan(st, san);
      if (!m) break;
      const k = claveLibro(st);
      if (!libro.has(k)) libro.set(k, new Set());
      libro.get(k).add(M.aUci(m));
      st = M.mover(st, m);
    }
  }

  // Niveles: profundidad, tiempo máximo, margen de error (cp) y probabilidad de jugada al azar
  const NIVELES = [
    null,
    { prof: 1, margen: 400, azar: 0.30, libro: 0 },
    { prof: 1, margen: 220, azar: 0.12, libro: 0.3 },
    { prof: 2, margen: 150, azar: 0.06, libro: 0.6 },
    { prof: 2, margen: 80, azar: 0.02, libro: 0.8 },
    { prof: 3, margen: 45, azar: 0, libro: 0.9 },
    { prof: 3, margen: 15, azar: 0, libro: 0.9 },
    { prof: 4, tiempo: 1500, libro: 0.95 },
    { prof: 5, tiempo: 2500, libro: 0.95 },
    { prof: 6, tiempo: 4000, libro: 1 },
    { prof: 8, tiempo: 7000, libro: 1 },
  ];

  // tope: ms como máximo para pensar (cuando juega con reloj)
  function pensar(fen, nivel, tope) {
    const s = M.desdeFen(fen), N = NIVELES[nivel] || NIVELES[5];
    const todas = M.legales(s);
    if (!todas.length) return null;
    const enLibro = libro.get(claveLibro(s));
    if (enLibro && Math.random() < N.libro) {
      const ops = [...enLibro];
      return { uci: ops[Math.floor(Math.random() * ops.length)], libro: true };
    }
    if (N.azar && Math.random() < N.azar) return { uci: M.aUci(todas[Math.floor(Math.random() * todas.length)]), azar: true };
    if (N.tiempo) {
      const r = buscar(s, { prof: N.prof, tiempo: tope ? Math.max(100, Math.min(N.tiempo, tope)) : N.tiempo });
      return { uci: M.aUci(r.m), eval: r.v, prof: r.prof };
    }
    const { lista } = buscar(s, { prof: N.prof, todas: true });
    const mejor = Math.max(...lista.map(x => x.v));
    const buenas = lista.filter(x => x.v >= mejor - N.margen);
    const elegida = buenas[Math.floor(Math.random() * buenas.length)];
    return { uci: M.aUci(elegida.m), eval: elegida.v, prof: N.prof };
  }

  // Mejor jugada "en serio" (para pistas y para verificar ejercicios)
  function mejorJugada(fen, prof = 5, tiempo = 3000) {
    const r = buscar(M.desdeFen(fen), { prof, tiempo });
    return r.m ? { uci: M.aUci(r.m), eval: r.v, prof: r.prof, mate: Math.abs(r.v) > MATE - 100 } : null;
  }

  const Bot = { pensar, mejorJugada, evaluar, NIVELES, MATE };
  if (esWorker) {
    self.onmessage = e => {
      const { id, fen, nivel, pista, analizar, tiempo, tope } = e.data;
      const r = analizar ? mejorJugada(fen, 30, tiempo || 500) : pista ? mejorJugada(fen, 6, 2000) : pensar(fen, nivel, tope);
      self.postMessage({ id, ...r });
    };
  } else if (typeof module !== 'undefined' && module.exports) module.exports = Bot;
  else raiz.Bot = Bot;
})(this);
