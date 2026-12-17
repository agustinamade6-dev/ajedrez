// Motor de reglas de ajedrez: posiciones FEN, jugadas legales, SAN y UCI.
// Casillas 0..63: 0 = a8, 7 = h8, 56 = a1, 63 = h1.
// Piezas: mayúscula = blancas (PNBRQK), minúscula = negras, null = vacía.
(function (raiz) {
  const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const fila = i => i >> 3;          // 0 = fila 8
  const col = i => i & 7;            // 0 = columna a
  const nombre = i => 'abcdefgh'[col(i)] + (8 - fila(i));
  const casilla = s => (8 - Number(s[1])) * 8 + 'abcdefgh'.indexOf(s[0]);
  const color = p => (p ? (p === p.toUpperCase() ? 'w' : 'b') : null);
  const otro = c => (c === 'w' ? 'b' : 'w');

  function desdeFen(fen) {
    const [pos, turno, enroques, ep, medio, num] = fen.trim().split(/\s+/);
    const b = [];
    for (const ch of pos.replace(/\//g, '')) {
      if (/\d/.test(ch)) for (let k = 0; k < Number(ch); k++) b.push(null);
      else b.push(ch);
    }
    if (b.length !== 64) throw new Error('FEN inválido: ' + fen);
    return { b, turno: turno || 'w', enroques: enroques && enroques !== '-' ? enroques : '',
      ep: ep && ep !== '-' ? casilla(ep) : -1, medio: Number(medio || 0), num: Number(num || 1) };
  }

  function aFen(s) {
    let out = '';
    for (let r = 0; r < 8; r++) {
      let vacias = 0;
      for (let c = 0; c < 8; c++) {
        const p = s.b[r * 8 + c];
        if (!p) { vacias++; continue; }
        if (vacias) { out += vacias; vacias = 0; }
        out += p;
      }
      if (vacias) out += vacias;
      if (r < 7) out += '/';
    }
    return `${out} ${s.turno} ${s.enroques || '-'} ${s.ep >= 0 ? nombre(s.ep) : '-'} ${s.medio} ${s.num}`;
  }

  const DIR_N = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const DIR_R = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const DIR_T = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const DIR_A = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const dentro = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

  // ¿La casilla i está atacada por el color c?
  function atacada(b, i, c) {
    const r = fila(i), k = col(i);
    const peon = c === 'w' ? 'P' : 'p', dr = c === 'w' ? 1 : -1;
    for (const dc of [-1, 1]) if (dentro(r + dr, k + dc) && b[(r + dr) * 8 + k + dc] === peon) return true;
    const cab = c === 'w' ? 'N' : 'n';
    for (const [a, d] of DIR_N) if (dentro(r + a, k + d) && b[(r + a) * 8 + k + d] === cab) return true;
    const rey = c === 'w' ? 'K' : 'k';
    for (const [a, d] of DIR_R) if (dentro(r + a, k + d) && b[(r + a) * 8 + k + d] === rey) return true;
    const linea = (dirs, piezas) => {
      for (const [a, d] of dirs) {
        let rr = r + a, cc = k + d;
        while (dentro(rr, cc)) {
          const p = b[rr * 8 + cc];
          if (p) { if (color(p) === c && piezas.includes(p.toUpperCase())) return true; break; }
          rr += a; cc += d;
        }
      }
      return false;
    };
    return linea(DIR_T, 'RQ') || linea(DIR_A, 'BQ');
  }

  const reyDe = (b, c) => b.indexOf(c === 'w' ? 'K' : 'k');
  const enJaque = (s, c = s.turno) => atacada(s.b, reyDe(s.b, c), otro(c));

  function pseudo(s) {
    const { b, turno } = s, out = [];
    const agrega = (de, a, extra = {}) => out.push({ de, a, pieza: b[de], captura: b[a] || null, ...extra });
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p || color(p) !== turno) continue;
      const r = fila(i), k = col(i), t = p.toUpperCase();
      if (t === 'P') {
        const dr = turno === 'w' ? -1 : 1, inicio = turno === 'w' ? 6 : 1, ultima = turno === 'w' ? 0 : 7;
        const conProm = (a, extra = {}) => {
          if (fila(a) === ultima) for (const pr of 'QRBN') agrega(i, a, { ...extra, prom: turno === 'w' ? pr : pr.toLowerCase() });
          else agrega(i, a, extra);
        };
        const f1 = (r + dr) * 8 + k;
        if (dentro(r + dr, k) && !b[f1]) {
          conProm(f1);
          const f2 = (r + 2 * dr) * 8 + k;
          if (r === inicio && !b[f2]) agrega(i, f2, { doble: true });
        }
        for (const dc of [-1, 1]) {
          if (!dentro(r + dr, k + dc)) continue;
          const a = (r + dr) * 8 + k + dc;
          if (b[a] && color(b[a]) !== turno) conProm(a);
          else if (a === s.ep) agrega(i, a, { alPaso: true, captura: turno === 'w' ? 'p' : 'P' });
        }
      } else if (t === 'N' || t === 'K') {
        for (const [a, d] of t === 'N' ? DIR_N : DIR_R) {
          if (!dentro(r + a, k + d)) continue;
          const j = (r + a) * 8 + k + d;
          if (!b[j] || color(b[j]) !== turno) agrega(i, j);
        }
      } else {
        const dirs = t === 'R' ? DIR_T : t === 'B' ? DIR_A : DIR_R;
        for (const [a, d] of dirs) {
          let rr = r + a, cc = k + d;
          while (dentro(rr, cc)) {
            const j = rr * 8 + cc;
            if (b[j]) { if (color(b[j]) !== turno) agrega(i, j); break; }
            agrega(i, j);
            rr += a; cc += d;
          }
        }
      }
    }
    // Enroques
    const enemigo = otro(turno);
    const enr = (lado, rey, torre, vacias, pasa) => {
      if (!s.enroques.includes(lado)) return;
      if (b[rey] !== (turno === 'w' ? 'K' : 'k') || b[torre] !== (turno === 'w' ? 'R' : 'r')) return;
      if (vacias.some(x => b[x])) return;
      if ([rey, ...pasa].some(x => atacada(b, x, enemigo))) return;
      agrega(rey, pasa[1], { enroque: torre > rey ? 'O-O' : 'O-O-O' });
    };
    if (turno === 'w') {
      enr('K', 60, 63, [61, 62], [61, 62]);
      enr('Q', 60, 56, [57, 58, 59], [59, 58]);
    } else {
      enr('k', 4, 7, [5, 6], [5, 6]);
      enr('q', 4, 0, [1, 2, 3], [3, 2]);
    }
    return out;
  }

  function mover(s, m) {
    const b = s.b.slice();
    const p = b[m.de];
    b[m.a] = m.prom || p;
    b[m.de] = null;
    if (m.alPaso) b[m.a + (s.turno === 'w' ? 8 : -8)] = null;
    if (m.enroque) {
      const [td, ta] = { 62: [63, 61], 58: [56, 59], 6: [7, 5], 2: [0, 3] }[m.a];
      b[ta] = b[td]; b[td] = null;
    }
    let enroques = s.enroques;
    const quita = (sq, letra) => { if (m.de === sq || m.a === sq) enroques = enroques.replace(letra, ''); };
    if (p === 'K') enroques = enroques.replace(/[KQ]/g, '');
    if (p === 'k') enroques = enroques.replace(/[kq]/g, '');
    quita(63, 'K'); quita(56, 'Q'); quita(7, 'k'); quita(0, 'q');
    return {
      b, turno: otro(s.turno), enroques,
      ep: m.doble ? (m.de + m.a) / 2 : -1,
      medio: p.toUpperCase() === 'P' || m.captura ? 0 : s.medio + 1,
      num: s.num + (s.turno === 'b' ? 1 : 0),
    };
  }

  function legales(s) {
    return pseudo(s).filter(m => !enJaque(mover(s, m), s.turno));
  }

  function estado(s) {
    const hay = legales(s).length > 0;
    if (hay) return enJaque(s) ? 'jaque' : 'normal';
    return enJaque(s) ? 'mate' : 'ahogado';
  }

  function san(s, m, todas = legales(s)) {
    let txt;
    if (m.enroque) txt = m.enroque;
    else {
      const t = m.pieza.toUpperCase();
      if (t === 'P') {
        txt = (m.captura ? 'abcdefgh'[col(m.de)] + 'x' : '') + nombre(m.a);
        if (m.prom) txt += '=' + m.prom.toUpperCase();
      } else {
        const rivales = todas.filter(o => o.a === m.a && o.pieza === m.pieza && o.de !== m.de);
        let des = '';
        if (rivales.length) {
          const mismaCol = rivales.some(o => col(o.de) === col(m.de));
          const mismaFila = rivales.some(o => fila(o.de) === fila(m.de));
          if (!mismaCol) des = 'abcdefgh'[col(m.de)];
          else if (!mismaFila) des = String(8 - fila(m.de));
          else des = nombre(m.de);
        }
        txt = t + des + (m.captura ? 'x' : '') + nombre(m.a);
      }
    }
    const e = estado(mover(s, m));
    return txt + (e === 'mate' ? '#' : e === 'jaque' ? '+' : '');
  }

  const limpia = t => t.replace(/[+#!?]/g, '').replace(/0/g, 'O');

  function deSan(s, texto) {
    const todas = legales(s), buscado = limpia(texto);
    return todas.find(m => limpia(san(s, m, todas)) === buscado) || null;
  }

  function deUci(s, uci) {
    const de = casilla(uci.slice(0, 2)), a = casilla(uci.slice(2, 4)), pr = uci[4];
    return legales(s).find(m => m.de === de && m.a === a &&
      (!m.prom || m.prom.toLowerCase() === (pr || 'q'))) || null;
  }

  const aUci = m => nombre(m.de) + nombre(m.a) + (m.prom ? m.prom.toLowerCase() : '');

  const Motor = { INICIAL, desdeFen, aFen, legales, mover, estado, san, deSan, deUci, aUci, enJaque, nombre, casilla, color };
  if (typeof module !== 'undefined' && module.exports) module.exports = Motor;
  else raiz.Motor = Motor;
})(this);
