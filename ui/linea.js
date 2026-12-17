// Visor de una línea de jugadas con comentarios (lecciones y partidas famosas).
(function () {
  const M = window.Motor;
  // opciones: { fen, pgn, orient, notaEl, jugadasEl, alCambiar(i, total) }
  App.Linea = function (tab, o) {
    const L = { jug: App.partir(o.pgn), i: 0, posiciones: [] };
    let s = M.desdeFen(o.fen);
    L.posiciones.push({ s, ult: null });
    for (const j of L.jug) {
      const m = M.deSan(s, j.san);
      if (!m) break;
      s = M.mover(s, m);
      L.posiciones.push({ s, ult: [m.de, m.a] });
    }
    L.ir = n => {
      L.i = Math.max(0, Math.min(n, L.posiciones.length - 1));
      const p = L.posiciones[L.i];
      const sig = L.jug[L.i] && M.deSan(p.s, L.jug[L.i].san);
      tab.poner({ s: p.s, orient: o.orient || 'w', ultima: p.ult, flecha: sig && o.flechas ? [sig.de, sig.a] : null, marca: null, pista: -1, activo: false });
      if (o.notaEl) o.notaEl.textContent = L.i === 0 ? (o.notaInicial || 'Usa ▶ para avanzar.') : (L.jug[L.i - 1].nota || '');
      if (o.jugadasEl) {
        const mueveNegro = o.fen.split(' ')[1] === 'b';
        o.jugadasEl.innerHTML = L.jug.map((j, k) => {
          const ply = k + (mueveNegro ? 1 : 0);
          const num = ply % 2 === 0 ? `<span class="n">${ply / 2 + 1}.</span>` : (k === 0 ? `<span class="n">${(ply + 1) / 2}…</span>` : '');
          return num + `<button type="button" class="jg ${k === L.i - 1 ? 'act' : ''}" data-k="${k + 1}">${App.esc(j.san)}</button>`;
        }).join('');
        o.jugadasEl.querySelectorAll('.jg').forEach(b => b.onclick = () => L.ir(Number(b.dataset.k)));
        const act = o.jugadasEl.querySelector('.act');
        if (act) o.jugadasEl.scrollTop = act.offsetTop - o.jugadasEl.offsetTop - 40;
      }
      if (o.alCambiar) o.alCambiar(L.i, L.posiciones.length - 1);
    };
    return L;
  };
})();
