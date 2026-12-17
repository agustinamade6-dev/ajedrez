// Objetivo diario, racha de días y calendario del mes.
// Un día está cumplido con N puzzles resueltos y además una lección, una partida contra el bot o un análisis.
(function () {
  const $ = App.$;
  const fecha = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  const leer = f => { const [y, m, d] = f.split('-').map(Number); return new Date(y, m - 1, d); };
  const act = () => (App.prog.actividad = App.prog.actividad || {});
  App.meta = () => App.prog.meta || 10;

  App.anotar = (tipo, n = 1) => {
    const a = act(), h = App.hoy();
    a[h] = a[h] || {};
    a[h][tipo] = (a[h][tipo] || 0) + n;
    App.guardar();
  };
  const puzzlesDe = f => (App.prog.dias || {})[f] || 0;
  const extraDe = f => { const x = act()[f] || {}; return (x.lec || 0) + (x.par || 0) + (x.an || 0); };
  App.diaCumplido = f => puzzlesDe(f) >= App.meta() && extraDe(f) >= 1;
  const huboAlgo = f => puzzlesDe(f) > 0 || Object.values(act()[f] || {}).some(v => v > 0);

  // Días seguidos cumplidos hasta hoy (si hoy todavía no, cuenta desde ayer)
  App.rachaDias = () => {
    const d = new Date();
    if (!App.diaCumplido(fecha(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (App.diaCumplido(fecha(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  App.mejorRachaDias = () => {
    const dias = new Set([...Object.keys(App.prog.dias || {}), ...Object.keys(act())].filter(App.diaCumplido));
    let mejor = 0;
    for (const f of dias) {
      const d = leer(f); d.setDate(d.getDate() - 1);
      if (dias.has(fecha(d))) continue;   // no es el primer día de una racha
      let n = 0; const x = leer(f);
      while (dias.has(fecha(x))) { n++; x.setDate(x.getDate() + 1); }
      mejor = Math.max(mejor, n);
    }
    return mejor;
  };

  // Avance del objetivo de hoy de 0 a 1: los puzzles valen 3/4 y la lección, partida o análisis 1/4
  App.avanceHoy = () => {
    const h = App.hoy(), pz = puzzlesDe(h), meta = App.meta(), extra = extraDe(h) >= 1;
    return { avance: Math.min(pz / meta, 1) * 0.75 + (extra ? 0.25 : 0), cumplido: App.diaCumplido(h) };
  };

  App.pintarObjetivo = () => {
    const h = App.hoy(), pz = puzzlesDe(h), meta = App.meta(), extra = extraDe(h) >= 1;
    if ($('#in-meta')) {
      const falta = [];
      if (pz < meta) falta.push(`${meta - pz} puzzle${meta - pz === 1 ? '' : 's'}`);
      if (!extra) falta.push('una lección, partida o análisis');
      const racha = App.rachaDias();
      $('#in-meta').textContent = falta.length ? `${Math.min(pz, meta)}/${meta} puzzles · te falta ${falta.join(' y ')}`
        : `¡Cumplido! ${racha} día${racha === 1 ? '' : 's'} seguido${racha === 1 ? '' : 's'}.`;
      $('#in-b-meta').style.width = Math.round(App.avanceHoy().avance * 100) + '%';
    }
    if ($('#pr-cal')) {
      $('#pr-meta').value = String(meta);
      $('#pr-dias').textContent = App.rachaDias();
      $('#pr-mejor-dias').textContent = App.mejorRachaDias();
      const hoy = new Date(), y = hoy.getFullYear(), m = hoy.getMonth();
      const primero = (new Date(y, m, 1).getDay() + 6) % 7, total = new Date(y, m + 1, 0).getDate();
      let cumplidos = 0, html = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<b>${d}</b>`).join('') + '<span class="vacio"></span>'.repeat(primero);
      for (let d = 1; d <= total; d++) {
        const f = `${y}-${m + 1}-${d}`, ok = App.diaCumplido(f);
        if (ok) cumplidos++;
        html += `<span class="${ok ? 'cumplido' : huboAlgo(f) ? 'algo' : ''} ${d === hoy.getDate() ? 'hoy' : ''}" title="${puzzlesDe(f)} puzzles">${d}</span>`;
      }
      $('#pr-cal').innerHTML = html;
      $('#pr-mes').textContent = cumplidos;
      $('#pr-cal-t').textContent = 'Calendario de ' + hoy.toLocaleDateString('es', { month: 'long' });
      $('#pr-meta').onchange = () => { App.prog.meta = Number($('#pr-meta').value); App.guardar(); App.pintarObjetivo(); };
    }
  };
})();
