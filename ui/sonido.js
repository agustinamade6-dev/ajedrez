// Sonido de las jugadas, generado en el momento (sin archivos): una pieza de madera apoyándose en el tablero.
(function () {
  let ctx = null;
  App.sonidoActivo = App.ls.get('ajedrez-sonido', true);

  function audio() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Una pieza de madera apoyándose en el tablero (síntesis modal, sin archivos):
  // un golpe muy corto excita las resonancias de la madera, más un "toc" grave del cuerpo de la pieza
  // y un clic suave del contacto. Cada golpe varía un poco, como en la vida real.
  // Una pieza que se apoya en un tablero de madera suena como un "clac" seco: casi toda la energía
  // entre 1 y 4 kHz, con resonancias muy amortiguadas, y apenas un golpe grave debajo.
  const MODOS = [[1, 20, 1], [1.53, 17, 0.8], [2.31, 15, 0.6], [3.37, 13, 0.45], [4.6, 11, 0.3]];   // [relación, Q, volumen]
  App.AJUSTE_SONIDO = { modos: 7, cuerpo: 4, clic: 1.4, general: 1.6 };

  function apoyar(c, salida, t, { fuerza = 1, tono = 1 } = {}) {
    const A = App.AJUSTE_SONIDO;
    const azar = (a, b) => a + Math.random() * (b - a);
    const base = 1150 * tono * azar(0.94, 1.06);
    // Golpe: un pulso de 1,5 ms (siempre igual, para que el volumen sea parejo) con un poco de ruido de textura
    const n = Math.max(4, Math.floor(c.sampleRate * 0.0003)), buf = c.createBuffer(1, n * 3, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n * 3; i++) d[i] = (i < n ? Math.sin(Math.PI * i / n) : 0) + (Math.random() * 2 - 1) * 0.35 * Math.max(0, 1 - i / (n * 3));
    const golpe = c.createBufferSource(); golpe.buffer = buf;
    // Envolvente general y un compresor suave para que nunca sature
    const env = c.createGain();
    env.gain.setValueAtTime(A.general * fuerza, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -12; comp.ratio.value = 4; comp.attack.value = 0.001; comp.release.value = 0.05;
    env.connect(comp).connect(salida);
    // Resonancias de la madera
    for (const [rel, q, vol] of MODOS) {
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = base * rel * azar(0.98, 1.02); f.Q.value = q;
      const g = c.createGain(); g.gain.value = A.modos * vol;
      golpe.connect(f).connect(g).connect(env);
    }
    // Cuerpo de la pieza: el "toc" grave
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 190 * tono; lp.Q.value = 1;
    const gc = c.createGain(); gc.gain.value = A.cuerpo;
    golpe.connect(lp).connect(gc).connect(env);
    // Contacto: un clic suave y agudo
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
    const gk = c.createGain(); gk.gain.value = A.clic;
    golpe.connect(hp).connect(gk).connect(env);
    golpe.start(t);
  }

  // Programa el sonido de un tipo de jugada en un contexto de audio (también sirve para medirlo sin reproducir)
  App.programarSonido = (c, salida, tipo, t) => {
    if (tipo === 'captura') {
      apoyar(c, salida, t, { fuerza: 0.1, tono: 1.18 });          // la pieza capturada choca al salir
      apoyar(c, salida, t + 0.075, { fuerza: 0.21, tono: 0.97 });   // la pieza propia se apoya
    } else if (tipo === 'jaque' || tipo === 'fin') {
      apoyar(c, salida, t, { fuerza: 1.2, tono: 0.95 });             // se apoya con más firmeza
    } else apoyar(c, salida, t, { fuerza: 0.95 });
  };

  // tipo: 'mover' | 'captura' | 'jaque' | 'fin'
  App.sonar = tipo => {
    if (!App.sonidoActivo) return;
    const c = audio(); if (!c) return;
    App.programarSonido(c, c.destination, tipo, c.currentTime + 0.005);
  };

  // Elige el sonido comparando dos posiciones seguidas; devuelve null si no es una sola jugada
  App.sonidoEntre = (antes, despues) => {
    if (!antes || !despues || antes === despues) return null;
    let cambios = 0, piezasA = 0, piezasD = 0;
    for (let i = 0; i < 64; i++) {
      if (antes.b[i] !== despues.b[i]) cambios++;
      if (antes.b[i]) piezasA++;
      if (despues.b[i]) piezasD++;
    }
    if (cambios < 2 || cambios > 4 || Math.abs(piezasA - piezasD) > 1) return null;
    const e = window.Motor.estado(despues);
    if (e === 'mate' || e === 'ahogado') return 'fin';
    if (e === 'jaque') return 'jaque';
    return piezasD !== piezasA ? 'captura' : 'mover';
  };

  App.ponerSonido = activo => {
    App.sonidoActivo = activo;
    App.ls.set('ajedrez-sonido', activo);
    const b = document.getElementById('sonido');
    if (b) { b.setAttribute('aria-pressed', String(activo)); b.querySelector('span').textContent = activo ? 'Sonido' : 'Sin sonido'; }
    if (activo) App.sonar('mover');
  };
})();

// Botón de la cabecera para activar o silenciar
(function () {
  const b = document.getElementById('sonido');
  if (!b) return;
  b.setAttribute('aria-pressed', String(App.sonidoActivo));
  b.querySelector('span').textContent = App.sonidoActivo ? 'Sonido' : 'Sin sonido';
  b.onclick = () => App.ponerSonido(!App.sonidoActivo);
})();
