// Jugar contra el bot: 10 niveles, deshacer, pista, partida guardada.
(function () {
  const M = window.Motor, $ = App.$;
  const NOMBRES = ['', 'Principiante', 'Novato', 'Aprendiz', 'Aficionado', 'Intermedio', 'Club', 'Club fuerte', 'Experto', 'Muy fuerte', 'Máximo'];
  // Fuerza aproximada de cada nivel (estimada, no medida contra jugadores reales)
  const ELO = [0, 400, 600, 800, 1000, 1200, 1400, 1550, 1700, 1850, 2000];
  App.NIVELES_BOT = NOMBRES; App.ELO_BOT = ELO;
  // Ritmos: minutos + segundos que se suman en cada jugada
  const RITMOS = [['Libre', ['0']], ['Bala', ['1+0', '2+1']], ['Blitz', ['3+0', '3+2', '5+0', '5+3']], ['Rápida', ['10+0', '10+5', '15+10', '30+0']]];
  const TIEMPOS = Object.fromEntries(RITMOS.flatMap(([, l]) => l).map(k => [k, k.split('+').map(Number)]));
  const textoRitmo = k => { const [m, i] = TIEMPOS[k] || [0, 0]; return !m ? 'Sin reloj' : i ? `${m} + ${i}` : `${m} min`; };
  function explicarRitmo(k) {
    const [m, i] = TIEMPOS[k] || [0, 0];
    if (!m) return 'Sin reloj: piensa todo lo que quieras.';
    return `${m} minuto${m === 1 ? '' : 's'} para cada uno${i ? ` y ${i} segundo${i === 1 ? '' : 's'} más por jugada` : ''}. El bot también juega más rápido.`;
  }
  const G = { s: null, hist: [], yo: 'w', nivel: 3, fin: null, pensando: false, color: 'w', fenInicial: null, tiempo: '10+0', pre: null };
  let tab, reloj, peticion = 0;

  // ---- Motor del bot en un Worker (o en la página si el navegador no deja) ----
  let worker = null, esperas = {};
  function bot(msg) {
    const id = ++peticion;
    return new Promise(res => {
      if (worker) { esperas[id] = res; worker.postMessage({ ...msg, id }); return; }
      const correr = () => setTimeout(() => res(msg.pista ? window.Bot.mejorJugada(msg.fen, 6, 2000) : window.Bot.pensar(msg.fen, msg.nivel, msg.tope)), 30);
      if (window.Bot) return correr();
      const sc = document.createElement('script');
      sc.src = 'bot.js'; sc.onload = correr; document.body.appendChild(sc);
    }).then(r => ({ ...r, id }));
  }
  try {
    worker = new Worker('bot.js');
    worker.onmessage = e => { const f = esperas[e.data.id]; delete esperas[e.data.id]; if (f) f(e.data); };
    worker.onerror = () => { worker = null; for (const [k, f] of Object.entries(esperas)) { delete esperas[k]; f({}); } };
  } catch (e) { worker = null; }

  const claveRep = s => M.aFen(s).split(' ').slice(0, 4).join(' ');
  function materialInsuficiente(s) {
    const p = s.b.filter(x => x && x.toLowerCase() !== 'k').map(x => x.toLowerCase());
    return p.length === 0 || (p.length === 1 && (p[0] === 'b' || p[0] === 'n'));
  }
  function revisarFin() {
    const e = M.estado(G.s);
    if (e === 'mate') return G.s.turno === G.yo ? 'perdida' : 'ganada';
    if (e === 'ahogado') return 'tablas:ahogado';
    if (G.s.medio >= 100) return 'tablas:50 jugadas';
    if (materialInsuficiente(G.s)) return 'tablas:material insuficiente';
    const k = claveRep(G.s);
    if ([G.inicial, ...G.hist.map(h => h.s)].filter(s => claveRep(s) === k).length >= 3) return 'tablas:triple repetición';
    return null;
  }

  function estado(txt, tipo = '') { const e = $('#j-estado'); e.textContent = txt; e.className = 'estado ' + tipo; }
  function guardarPartida() {
    App.ls.set('ajedrez-partida', { yo: G.yo, nivel: G.nivel, ucis: G.hist.map(h => M.aUci(h.m)), fin: G.fin, fen: G.fenInicial,
      tiempo: G.tiempo, reloj: reloj && reloj.estado() });
  }

  function pintar() {
    const ult = G.hist.length ? G.hist[G.hist.length - 1].m : null;
    const miTurno = !G.fin && !G.pensando && G.s.turno === G.yo;
    tab.poner({ s: G.s, orient: G.yo, ultima: ult ? [ult.de, ult.a] : null, flecha: null,
      activo: miTurno, premove: !G.fin && G.pensando ? G.yo : null, pre: G.pre });
    // Tabla de jugadas: número, blancas, negras (si empiezan las negras, la primera casilla queda vacía)
    const off = G.inicial && G.inicial.turno === 'b' ? 1 : 0;
    $('#j-jugadas').innerHTML = G.hist.length ? (off ? '<span class="n">1.</span><span class="vacia">…</span>' : '') +
      G.hist.map((h, k) => ((k + off) % 2 === 0 ? `<span class="n">${(k + off) / 2 + 1}.</span>` : '') +
        `<span class="${k === G.hist.length - 1 ? 'act' : ''}">${App.esc(h.san)}</span>`).join('') : '<span class="sub">Todavía no hay jugadas.</span>';
    resumenAjustes();
    const caja = $('#j-jugadas'); caja.scrollTop = caja.scrollHeight;
    // Tira de jugadas del celular (encima del tablero)
    const tira = $('#j-tira');
    tira.innerHTML = G.hist.length ? (off ? '<li class="n">1.</li><li class="vacio">…</li>' : '') +
      G.hist.map((h, k) => ((k + off) % 2 === 0 ? `<li class="n">${(k + off) / 2 + 1}.</li>` : '') +
        `<li class="${k === G.hist.length - 1 ? 'act' : ''}">${App.esc(h.san)}</li>`).join('') : '<li class="vacio">Mueve una pieza para empezar</li>';
    tira.scrollLeft = tira.scrollWidth;
    // Material
    const V = { p: 1, n: 3, b: 3, r: 5, q: 9 }, ini = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    const cuenta = c => { const o = {}; for (const p of G.s.b) if (p && M.color(p) === c && p.toLowerCase() !== 'k') o[p.toLowerCase()] = (o[p.toLowerCase()] || 0) + 1; return o; };
    // REGRESIÓN: en posiciones de práctica las "capturas" se contaban contra el juego completo y salía una fila de piezas que nunca estuvieron
    const enInicio = c => { const o = {}; for (const p of (G.inicial || G.s).b) if (p && M.color(p) === c && p.toLowerCase() !== 'k') o[p.toLowerCase()] = (o[p.toLowerCase()] || 0) + 1; return o; };
    const comidas = c => { const o = cuenta(c), base = G.inicial ? enInicio(c) : ini; return 'qrbnp'.split('').map(t => App.GLIFO[t].repeat(Math.max(0, (base[t] || 0) - (o[t] || 0)))).join(''); };
    const valor = c => Object.entries(cuenta(c)).reduce((n, [t, k]) => n + V[t] * k, 0);
    const dif = valor(G.yo) - valor(G.yo === 'w' ? 'b' : 'w');
    $('#j-mat-yo').textContent = comidas(G.yo === 'w' ? 'b' : 'w') + (dif > 0 ? ` +${dif}` : '');
    $('#j-mat-bot').textContent = comidas(G.yo) + (dif < 0 ? ` +${-dif}` : '');
    const bot = G.yo === 'w' ? 'b' : 'w';
    $('#j-nom-bot').textContent = `Bot, nivel ${G.nivel} (~${ELO[G.nivel]})`;
    $('#j-nom-yo').textContent = 'Tú';
    $('#j-av-bot').setAttribute('href', `#pz-${bot}K`);
    $('#j-av-yo').setAttribute('href', `#pz-${G.yo}K`);
    $('#j-deshacer').disabled = G.pensando || G.hist.length === 0;
    $('#j-pista').disabled = $('#j-rendir').disabled = !!G.fin || G.pensando;
    $('#j-revisar').hidden = !G.fin || !G.hist.length;
    // Botones de la barra del celular: copian el estado de los del panel
    for (const b of App.$$('#j-barra [data-hace^="j-"]')) b.disabled = $('#' + b.dataset.hace).disabled;
    const fin = $('#j-b-fin');
    fin.dataset.hace = G.fin ? 'j-nueva' : 'j-rendir';
    fin.disabled = G.fin ? false : $('#j-rendir').disabled || !G.hist.length;
    fin.classList.toggle('destaca', !!G.fin);
    fin.querySelector('span').textContent = G.fin ? 'Nueva' : 'Rendirse';
    pintarRecord();
  }

  function pintarRecord() {
    const r = App.prog.bot[G.nivel] || { g: 0, e: 0, p: 0 };
    $('#j-record').textContent = `Contra el nivel ${G.nivel}: ${r.g} ganadas, ${r.e} tablas, ${r.p} perdidas`;
  }

  function terminar(res) {
    G.fin = res;
    const r = App.prog.bot[G.nivel] || { g: 0, e: 0, p: 0 };
    G.pre = null;
    if (reloj) reloj.parar();
    $('#j-ajustes').open = true;
    const gano = res.startsWith('ganada'), perdio = res.startsWith('perdida') || res === 'abandono';
    if (!G.fenInicial) {   // las partidas desde una posición de práctica no cuentan para el récord
      if (gano) r.g++; else if (perdio) r.p++; else r.e++;
      App.prog.bot[G.nivel] = r;
    }
    if (App.anotar) App.anotar('par'); else App.guardar();
    const txt = { ganada: '¡Ganaste! Jaque mate.', perdida: 'Jaque mate. Ganó el bot.', abandono: 'Te rendiste.',
      'ganada:tiempo': '¡Ganaste! Al bot se le acabó el tiempo.', 'perdida:tiempo': 'Se te acabó el tiempo. Ganó el bot.' }[res] || `Tablas por ${res.split(':')[1]}.`;
    estado(txt + (gano && G.nivel < 10 && !G.fenInicial ? ' Prueba el nivel ' + (G.nivel + 1) + '.' : '') + ' Pulsa «Revisar la partida» para ver tus errores.',
      gano ? 'ok' : res.startsWith('tablas') ? '' : 'mal');
    guardarPartida(); pintar();
  }

  function jugar(m) {
    if (reloj) reloj.cambiar(G.s.turno);
    if (!G.hist.length) $('#j-ajustes').open = false;   // al empezar, la configuración se pliega
    G.hist.push({ s: G.s, m, san: M.san(G.s, m) });
    G.s = M.mover(G.s, m);
    const f = revisarFin();
    guardarPartida();
    if (f) return terminar(f);
    if (G.s.turno !== G.yo) turnoBot(); else { estado('Tu turno.'); pintar(); }
  }

  async function turnoBot() {
    G.pensando = true;
    estado(`El bot (${NOMBRES[G.nivel]}) está pensando…`);
    pintar();
    const antes = G.hist.length;
    // Con reloj, el bot no piensa más de una fracción de lo que le queda
    const ms = reloj.estado(), [, inc] = TIEMPOS[G.tiempo] || [0, 0];
    const tope = ms ? Math.max(150, ms[G.s.turno] / 35 + inc * 600) : undefined;
    const r = await bot({ fen: M.aFen(G.s), nivel: G.nivel, tope });
    if (r.id !== peticion || G.hist.length !== antes || G.fin) return;   // se deshizo o empezó otra partida
    G.pensando = false;
    const m = r.uci && M.deUci(G.s, r.uci);
    if (!m) { estado('El bot no pudo jugar. Empieza otra partida.', 'mal'); pintar(); return; }
    jugar(m);
    if (G.pre && !G.fin && G.s.turno === G.yo) {   // jugada anticipada: se hace ya si es legal
      const [de, a] = G.pre; G.pre = null;
      const ops = M.legales(G.s).filter(x => x.de === de && x.a === a);
      const elegida = ops.find(x => !x.prom || x.prom.toLowerCase() === 'q') || ops[0];
      if (elegida) setTimeout(() => { if (!G.fin && G.s.turno === G.yo && !G.pensando) jugar(elegida); }, 60);
      else pintar();
    }
  }

  function nueva(fen, titulo) {
    peticion++;
    G.fenInicial = typeof fen === 'string' ? fen : null;
    G.s = G.inicial = M.desdeFen(G.fenInicial || M.INICIAL); G.hist = []; G.fin = null; G.pensando = false; G.pre = null;
    G.yo = G.fenInicial ? G.s.turno : G.color === 'azar' ? (Math.random() < 0.5 ? 'w' : 'b') : G.color;
    const [min, inc] = TIEMPOS[G.tiempo] || [0, 0];
    reloj.configurar(G.fenInicial ? 0 : min, inc);
    $('#j-practica').hidden = !G.fenInicial;
    $('#j-practica').textContent = G.fenInicial ? `Práctica: ${titulo || 'posición de una lección'}. Juegas con ${G.yo === 'w' ? 'blancas' : 'negras'}.` : '';
    guardarPartida();
    if (G.s.turno !== G.yo) turnoBot(); else { estado(`Juegas con ${G.yo === 'w' ? 'blancas' : 'negras'}. Tu turno.`); pintar(); }
  }
  // Practicar una posición (por ejemplo, un final de las lecciones) contra el nivel máximo
  App.jugarDesde = (fen, titulo) => { App.ir('jugar'); G.nivel = 10; $('#j-nivel').value = 10; $('#j-nivel').oninput(); nueva(fen, titulo); };

  function resumenAjustes() {
    $('#j-resumen').textContent = `Nivel ${G.nivel}, ${textoRitmo(G.tiempo).toLowerCase()}, ${{ w: 'blancas', b: 'negras', azar: 'color al azar' }[G.color]}`;
  }
  function elegirColor(c) {
    G.color = c;
    for (const [id, v] of [['#j-blancas', 'w'], ['#j-negras', 'b'], ['#j-azar', 'azar']]) $(id).setAttribute('aria-pressed', String(v === c));
    App.ls.set('ajedrez-color', c);
    resumenAjustes();
  }

  App.seccion('jugar', {
    iniciar() {
      tab = App.Tablero($('#j-tab'), jugar);
      tab.alPremove = (de, a) => { G.pre = de === null ? null : [de, a]; };
      reloj = App.Reloj({
        pintar(ms, corre) {
          const base = (TIEMPOS[G.tiempo] || [0])[0] * 60000 || 1;
          for (const [id, c] of [['#j-r-yo', G.yo], ['#j-r-bot', G.yo === 'w' ? 'b' : 'w']]) {
            const e = $(id);
            e.hidden = !reloj || !reloj.activo;
            e.querySelector('b').textContent = App.formatoReloj(ms[c]);
            e.querySelector('.resto i').style.width = Math.max(0, Math.min(100, ms[c] / base * 100)) + '%';
            e.classList.toggle('corre', corre === c);
            e.classList.toggle('poco', ms[c] < Math.min(20000, base * 0.1));
            e.classList.toggle('caido', ms[c] <= 0);
          }
        },
        alCaer(c) { if (!G.fin) { peticion++; G.pensando = false; terminar(c === G.yo ? 'perdida:tiempo' : 'ganada:tiempo'); } },
      });
      // Si nunca eligió ritmo, arranca con reloj de 10 minutos para que el reloj se vea
      G.tiempo = App.ls.get('ajedrez-tiempo', '10+0');
      if (!TIEMPOS[G.tiempo]) G.tiempo = '10+0';
      $('#j-tiempos').innerHTML = RITMOS.map(([nombre, l]) => `<div class="ritmo"><span>${nombre}</span><div>` +
        l.map(k => `<button type="button" data-t="${k}" aria-pressed="false">${k === '0' ? 'Sin reloj' : textoRitmo(k).replace(' min', '<small>min</small>')}</button>`).join('') + '</div></div>').join('');
      const marcarRitmo = () => {
        App.$$('#j-tiempos button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === G.tiempo)));
        const ya = G.hist.length && !G.fin;
        $('#j-ritmo-txt').textContent = explicarRitmo(G.tiempo) + (ya ? ' Se aplica en la próxima partida.' : '');
      };
      $('#j-tiempos').onclick = e => {
        const b = e.target.closest('button[data-t]');
        if (!b) return;
        G.tiempo = b.dataset.t; App.ls.set('ajedrez-tiempo', G.tiempo);
        // Si la partida todavía no empezó, el reloj nuevo vale ya
        if (!G.hist.length && !G.fin && !G.fenInicial && G.s.turno === G.yo) { const [m, i] = TIEMPOS[G.tiempo]; reloj.configurar(m, i); }
        marcarRitmo(); resumenAjustes();
      };
      $('#j-tiempos').querySelector('[data-t="0"]').parentElement.style.gridTemplateColumns = '1fr';
      marcarRitmo();
      $('#j-barra').onclick = e => {
        const b = e.target.closest('button[data-hace]');
        if (!b || b.disabled) return;
        if (b.dataset.hace === 'ajustes') { const d = $('#j-ajustes'); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        $('#' + b.dataset.hace).click();
      };
      $('#j-revisar').onclick = () => App.abrirAnalisis({ fen: G.fenInicial || M.INICIAL, jugadas: G.hist.map(h => M.aUci(h.m)), yo: G.yo,
        titulo: `Tu partida contra el bot (nivel ${G.nivel})`, revisar: true });
      G.nivel = App.ls.get('ajedrez-nivel', 3);
      $('#j-nivel').value = G.nivel;
      const nivelTxt = () => { $('#j-nivel-n').textContent = `${G.nivel} · ${NOMBRES[G.nivel]} · ~${ELO[G.nivel]}`; };
      nivelTxt();
      $('#j-nivel').oninput = () => { G.nivel = Number($('#j-nivel').value); nivelTxt(); App.ls.set('ajedrez-nivel', G.nivel); pintarRecord(); resumenAjustes(); };
      elegirColor(App.ls.get('ajedrez-color', 'w'));
      $('#j-blancas').onclick = () => elegirColor('w');
      $('#j-negras').onclick = () => elegirColor('b');
      $('#j-azar').onclick = () => elegirColor('azar');
      $('#j-nueva').onclick = () => nueva();
      $('#j-girar').onclick = () => { tab.poner({ orient: tab.orient === 'w' ? 'b' : 'w' }); };
      $('#j-rendir').onclick = () => { if (!G.fin && G.hist.length) terminar('abandono'); };
      $('#j-deshacer').onclick = () => {
        if (!G.hist.length) return;
        peticion++; G.pensando = false; G.fin = null; G.pre = null;
        // Deshace hasta quitar tu última jugada (y la respuesta del bot, si ya la hizo)
        let quiteMia = false;
        while (G.hist.length && !(quiteMia && G.s.turno === G.yo)) {
          const h = G.hist.pop();
          G.s = h.s;
          if (h.s.turno === G.yo) quiteMia = true;
        }
        if (G.s.turno !== G.yo) { guardarPartida(); turnoBot(); return; }
        guardarPartida(); estado('Jugada deshecha. Tu turno.'); pintar();
      };
      $('#j-pista').onclick = async () => {
        if (G.fin || G.pensando || G.s.turno !== G.yo) return;
        estado('Buscando una buena jugada…');
        const antes = G.hist.length;
        // La pista la da Stockfish si está disponible; si no, el motor propio
        const r = App.analizar ? await App.analizar(M.aFen(G.s), 1200) : await bot({ fen: M.aFen(G.s), pista: true });
        if (G.hist.length !== antes || !r || !r.uci) return;
        const m = M.deUci(G.s, r.uci);
        tab.poner({ flecha: [m.de, m.a] });
        estado(`Sugerencia: ${M.san(G.s, m)}.`);
      };
      // Retomar la partida guardada
      const g = App.ls.get('ajedrez-partida', null);
      G.s = G.inicial = M.desdeFen(M.INICIAL);
      reloj.configurar(0, 0);
      if (g && g.ucis) {
        G.fenInicial = g.fen || null;
        try { G.s = G.inicial = M.desdeFen(G.fenInicial || M.INICIAL); } catch (e) { G.fenInicial = null; G.s = G.inicial = M.desdeFen(M.INICIAL); }
        $('#j-practica').hidden = !G.fenInicial;
        $('#j-practica').textContent = G.fenInicial ? 'Práctica desde una posición de las lecciones.' : '';
        G.yo = g.yo || 'w'; G.nivel = g.nivel || G.nivel; $('#j-nivel').value = G.nivel; nivelTxt();
        G.tiempo = g.tiempo || '0';
        const [min, inc] = TIEMPOS[G.tiempo] || [0, 0];
        if (min && g.reloj && !g.fin) reloj.configurar(min, inc, g.reloj);
        for (const u of g.ucis) { const m = M.deUci(G.s, u); if (!m) break; G.hist.push({ s: G.s, m, san: M.san(G.s, m) }); G.s = M.mover(G.s, m); }
        G.fin = g.fin || null;
        $('#j-ajustes').open = !G.hist.length || !!G.fin;
      }
      // REGRESIÓN: al abrir la app sin partida empezada el reloj quedaba apagado hasta tocar "Nueva partida"
      if (!reloj.activo && !G.fin && !G.fenInicial && !G.hist.length) {
        const [min, inc] = TIEMPOS[G.tiempo] || [0, 0];
        reloj.configurar(min, inc);
      }
    },
    mostrar() {
      if (G.fin) { pintar(); return; }
      if (G.s.turno !== G.yo && !G.pensando) { turnoBot(); return; }
      if (!G.pensando) estado(G.hist.length ? 'Partida en curso. Tu turno.' : `Juegas con ${G.yo === 'w' ? 'blancas' : 'negras'}. Tu turno.`);
      pintar();
    },
  });
})();
