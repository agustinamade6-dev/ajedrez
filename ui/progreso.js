// Portada y pantalla de progreso.
(function () {
  const $ = App.$, M = window.Motor;
  let tabPortada;

  function resumen() {
    const g = App.prog;
    const lecs = window.LECCIONES.length, hechas = Object.keys(g.lecciones).length;
    const lineas = window.APERTURAS.reduce((n, a) => n + a.lineas.length, 0);
    const dominadas = window.APERTURAS.reduce((n, a) => n + a.lineas.filter((l, k) => App.dominio(a.id, k) >= 1).length, 0);
    const bot = Object.values(g.bot).reduce((o, r) => ({ g: o.g + r.g, e: o.e + r.e, p: o.p + r.p }), { g: 0, e: 0, p: 0 });
    const mejorNivel = Object.entries(g.bot).filter(([, r]) => r.g > 0).map(([n]) => Number(n)).sort((a, b) => b - a)[0] || 0;
    return { lecs, hechas, lineas, dominadas, bot, mejorNivel };
  }

  App.seccion('inicio', {
    iniciar() {
      tabPortada = App.Tablero($('#in-tab'), () => {});
      // Posición final de la partida de la ópera (Morphy, 1858)
      let s = M.desdeFen(M.INICIAL), ult = null;
      for (const san of window.PARTIDAS[0].pgn.replace(/\{[^}]*\}/g, ' ').trim().split(/\s+/)) { const m = M.deSan(s, san); ult = [m.de, m.a]; s = M.mover(s, m); }
      tabPortada.poner({ s, orient: 'w', ultima: ult, activo: false });
      App.$$('[data-ir]').forEach(b => b.onclick = () => App.ir(b.dataset.ir));
    },
    mostrar() {
      const r = resumen(), g = App.prog;
      $('#in-rating').textContent = g.rating;
      $('#in-racha').textContent = g.racha;
      $('#in-lecs').textContent = `${r.hechas}/${r.lecs}`;
      $('#in-bot').textContent = r.mejorNivel ? `Nivel ${r.mejorNivel}` : '—';
      const sig = App.siguienteLeccion();
      $('#in-sig').textContent = sig ? `${sig.cat}: ${sig.titulo}` : '¡Completaste todas las lecciones!';
      $('#in-seguir').onclick = () => sig ? App.abrirLeccion(sig.id) : App.ir('lecciones');
      const barras = { lecciones: r.hechas / r.lecs, aperturas: r.dominadas / r.lineas, partidas: Object.keys(g.partidasVistas).length / window.PARTIDAS.length };
      for (const [k, v] of Object.entries(barras)) { const el = $('#in-b-' + k); if (el) el.style.width = Math.round(v * 100) + '%'; }
      $('#in-t-lecciones').textContent = `${r.hechas} de ${r.lecs} completadas`;
      $('#in-t-aperturas').textContent = `${r.dominadas} de ${r.lineas} líneas dominadas`;
      $('#in-t-partidas').textContent = `${Object.keys(g.partidasVistas).length} de ${window.PARTIDAS.length} vistas`;
      $('#in-t-puzzles').textContent = `Nivel ${g.rating} · ${g.resueltos} resueltos`;
      $('#in-t-jugar').textContent = r.bot.g + r.bot.e + r.bot.p ? `${r.bot.g} ganadas, ${r.bot.e} tablas, ${r.bot.p} perdidas` : '10 niveles, de principiante a fuerte';
      $('#in-t-libros').textContent = `${window.LIBROS.length} libros clásicos`;
      App.pintarObjetivo();
    },
  });

  App.seccion('progreso', {
    mostrar() {
      const g = App.prog, r = resumen();
      $('#pr-guardado').textContent = `Tu progreso se guarda en ${App.dondeGuarda}.`;
      $('#pr-rating').textContent = g.rating;
      App.pintarObjetivo();
      $('#pr-total').textContent = g.jugados;
      $('#pr-acierto').textContent = g.jugados ? Math.round(g.resueltos / g.jugados * 100) + '%' : '—';
      $('#pr-racha').textContent = g.mejorRacha;
      const h = g.historial.length ? g.historial : [g.rating];
      const min = Math.min(...h) - 30, max = Math.max(...h) + 30;
      // REGRESIÓN: con un solo puzzle el gráfico era un bloque lleno sin información; mostrarlo desde 2 puntos.
      $('#pr-barras').hidden = g.historial.length < 2;
      $('#pr-barras').innerHTML = h.map(v => `<i style="height:${Math.round((v - min) / (max - min) * 100)}%" title="${v}"></i>`).join('');
      $('#pr-rango').textContent = g.historial.length ? `Últimos ${h.length} puzzles: entre ${Math.min(...h)} y ${Math.max(...h)}` : 'Todavía no resolviste puzzles.';
      const temas = Object.entries(g.temas).filter(([t]) => !App.TEMAS_OCULTOS.includes(t)).sort((a, b) => b[1].n - a[1].n).slice(0, 12);
      $('#pr-temas').innerHTML = temas.length ? temas.map(([t, x]) => {
        const pc = Math.round(x.ok / x.n * 100);
        return `<div class="fila-barra"><span>${App.esc(App.nombreTema(t))}</span><span class="barra"><i style="width:${pc}%" class="${pc < 50 ? 'flojo' : ''}"></i></span><span>${pc}% · ${x.n}</span></div>`;
      }).join('') + '<p class="sub">En rojo, los temas para reforzar.</p>' : '<p class="sub">Resuelve algunos puzzles para ver tus temas fuertes y débiles.</p>';
      const jugoBot = Object.values(g.bot).some(x => x.g + x.e + x.p);
      $('#pr-bot').innerHTML = (jugoBot ? '' : '<p class="sub">Todavía no jugaste contra el bot. Tus resultados por nivel van a aparecer acá.</p>') + Array.from({ length: 10 }, (_, k) => k + 1).map(n => {
        const x = g.bot[n] || { g: 0, e: 0, p: 0 }, t = x.g + x.e + x.p;
        return `<div class="fila-barra${t ? '' : ' sin-jugar'}"><span>Nivel ${n} · ${App.esc(App.NIVELES_BOT[n])}</span><span class="barra"><i style="width:${t ? Math.round((x.g + x.e / 2) / t * 100) : 0}%"></i></span><span>${t ? `${x.g}-${x.e}-${x.p}` : '—'}</span></div>`;
      }).join('');
      $('#pr-lec').textContent = `${r.hechas} de ${r.lecs} lecciones completadas · ${Object.keys(g.partidasVistas).length} de ${window.PARTIDAS.length} partidas famosas vistas`;
      $('#pr-aps').innerHTML = window.APERTURAS.map(a => a.lineas.map((l, k) => {
        const x = g.aps[a.id + '/' + k];
        if (!x) return '';
        const d = Math.round(App.dominio(a.id, k) * 100);
        return `<div class="fila-barra"><span>${App.esc(a.nombre)}: ${App.esc(l.nombre)}</span><span class="barra"><i style="width:${d}%"></i></span><span>${d}%</span></div>`;
      }).join('')).join('') || '<p class="sub">Practica una línea de apertura y aparecerá aquí.</p>';
    },
  });
})();
