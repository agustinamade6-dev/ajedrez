// Tablero interactivo en SVG: tocar o arrastrar piezas, coronación, flechas y marcas.
(function () {
  const M = window.Motor;
  const GLIFO = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟︎' };
  App.GLIFO = GLIFO;

  // Estilos de tablero (se recuerdan en este navegador)
  App.ESTILOS = [['nogal', 'Nogal'], ['oceano', 'Océano'], ['torneo', 'Torneo'], ['marmol', 'Mármol']];
  App.ponerEstilo = id => {
    id = id || App.ls.get('ajedrez-estilo', 'nogal');
    App.ls.set('ajedrez-estilo', id);
    document.documentElement.dataset.tablero = id;
    App.$$('[data-estilo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.estilo === id)));
  };

  // Dibujo de una pieza: sombra de contacto en la base + la figura (símbolos #pz-wK… de index.html).
  // cx, cy: centro horizontal y 80 % de la casilla, como las coordenadas que usa el tablero.
  const ANCHO_BASE = { p: 19, n: 25, b: 23, r: 25, q: 27, k: 27 };
  function dibujoPieza(p, cx, cy, extra = '') {
    return `<g class="pg" ${extra}><ellipse cx="${cx}" cy="${cy + 5}" rx="${ANCHO_BASE[p.toLowerCase()]}" ry="6.5" class="sombra-pz"/>` +
      `<use href="#pz-${M.color(p)}${p.toUpperCase()}" x="${cx - 50}" y="${cy - 80}" width="100" height="100"/></g>`;
  }

  App.Tablero = function (caja, alMover) {
    caja.innerHTML = '<div class="tablero"><svg viewBox="0 0 800 800" role="img" aria-label="Tablero de ajedrez"></svg><div class="promo"></div></div>' +
      '<div class="estilos" role="group" aria-label="Estilo del tablero">' + App.ESTILOS.map(([id, nombre]) =>
        `<button type="button" data-estilo="${id}" aria-label="Tablero ${nombre}" title="${nombre}"><i class="m-${id}"></i></button>`).join('') + '</div>';
    caja.querySelectorAll('[data-estilo]').forEach(b => b.onclick = () => App.ponerEstilo(b.dataset.estilo));
    App.ponerEstilo();
    const svg = caja.querySelector('svg'), promo = caja.querySelector('.promo');
    const T = { s: null, orient: 'w', activo: false, ultima: null, pista: -1, flechas: [], marca: null,
      premove: null, pre: null, alPremove: null, alTocar: null, sinCoords: false };
    let arrastrada = false;   // la última jugada se hizo arrastrando: no hace falta animarla
    let sel = -1, arr = null, der = null;
    const marcas = { flechas: new Map(), circulos: new Map() };   // dibujadas con clic derecho
    const COLORES = { naranja: '#f2a31b', rojo: '#e5383b', verde: '#2fae5a', azul: '#3a7bf0' };
    const pos = i => { const r = i >> 3, c = i & 7; return T.orient === 'w' ? [c, r] : [7 - c, 7 - r]; };
    const idx = (x, y) => T.orient === 'w' ? y * 8 + x : (7 - y) * 8 + (7 - x);
    const legDe = i => T.s ? M.legales(T.s).filter(m => m.de === i) : [];
    const U = 100;

    function dibujar() {
      if (!T.s) return;
      const cuad = (x, y, extra) => `<rect x="${x * U}" y="${y * U}" width="${U}" height="${U}" ${extra}/>`;
      let h = '';
      const jaque = M.enJaque(T.s) ? T.s.b.indexOf(T.s.turno === 'w' ? 'K' : 'k') : -1;
      const dest = sel >= 0 ? legDe(sel).map(m => m.a) : [];
      for (let i = 0; i < 64; i++) {
        const [x, y] = pos(i), claro = ((i >> 3) + (i & 7)) % 2 === 0;
        h += cuad(x, y, `class="${claro ? 'cl' : 'os'}"`);
        if (T.ultima && T.ultima.includes(i)) h += cuad(x, y, 'class="ult"');
        if (i === sel) h += cuad(x, y, 'class="sel"');
        if (T.pre && T.pre.includes(i)) h += cuad(x, y, 'class="pre"');
        if (i === T.pista) h += `<rect x="${x * U + 5}" y="${y * U + 5}" width="90" height="90" rx="6" class="pista"/>`;
        if (T.marca && T.marca.sq === i) h += cuad(x, y, `class="${T.marca.ok ? 'bien' : 'malm'}"`);
        if (i === jaque) h += `<circle cx="${x * U + 50}" cy="${y * U + 50}" r="48" class="jaque"/>`;
        const tinta = claro ? 'tos' : 'tcl';
        if (!T.sinCoords && y === 7) h += `<text class="coord ${tinta}" x="${x * U + 94}" y="${y * U + 95}" text-anchor="end">${'abcdefgh'[i & 7]}</text>`;
        if (!T.sinCoords && x === 0) h += `<text class="coord ${tinta}" x="${x * U + 5}" y="${y * U + 22}">${8 - (i >> 3)}</text>`;
      }
      h += '<rect width="800" height="800" class="veta"/>';
      // Piezas dibujadas (símbolos #pz-wK… definidos en index.html); cx, cy: centro abajo de la casilla como antes
      const pieza = (p, cx, cy, extra = '') => dibujoPieza(p, cx, cy, extra);
      for (let i = 0; i < 64; i++) {
        const p = T.s.b[i];
        if (!p || (arr && arr.de === i && arr.movido)) continue;
        const [x, y] = pos(i);
        h += pieza(p, x * U + 50, y * U + 80, `data-sq="${i}"`);
      }
      for (const a of dest) {
        const [x, y] = pos(a);
        h += T.s.b[a] ? `<circle cx="${x * U + 50}" cy="${y * U + 50}" r="44" class="anillo"/>` : `<circle cx="${x * U + 50}" cy="${y * U + 50}" r="15" class="punto"/>`;
      }
      if (T.flechas.length) {
        h += '<defs><marker id="pf' + caja.id + '" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" class="pf"/></marker></defs>';
        for (const [a, b] of T.flechas) {
          const [x1, y1] = pos(a), [x2, y2] = pos(b);
          const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
          h += `<line x1="${x1 * U + 50}" y1="${y1 * U + 50}" x2="${x2 * U + 50 - dx / l * 22}" y2="${y2 * U + 50 - dy / l * 22}" class="flecha" marker-end="url(#pf${caja.id})"/>`;
        }
      }
      // Marcas del usuario (clic derecho): círculos y flechas; el caballo va en "L"
      const vistas = [...marcas.flechas.entries()].map(([k, c]) => [...k.split('-').map(Number), c]);
      if (der && der.a >= 0 && der.a !== der.de) vistas.push([der.de, der.a, der.color]);
      for (const [sq, c] of marcas.circulos) {
        const [x, y] = pos(sq);
        h += `<circle cx="${x * U + 50}" cy="${y * U + 50}" r="44" fill="none" stroke="${COLORES[c]}" stroke-width="8" opacity=".85"/>`;
      }
      if (vistas.length) {
        h += '<defs>' + Object.entries(COLORES).map(([n, c]) => `<marker id="mu${caja.id}${n}" markerWidth="3.2" markerHeight="3.2" refX="1.2" refY="1.6" orient="auto"><path d="M0,0 L3.2,1.6 L0,3.2 z" fill="${c}"/></marker>`).join('') + '</defs>';
        for (const [a, b, c] of vistas) {
          const [x1, y1] = pos(a), [x2, y2] = pos(b);
          const dx = x2 - x1, dy = y2 - y1;
          const pts = [[x1, y1]];
          if ((Math.abs(dx) === 1 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 1)) {
            pts.push(Math.abs(dx) > Math.abs(dy) ? [x2, y1] : [x1, y2]);   // primero el tramo largo
          }
          pts.push([x2, y2]);
          // Acortar el final para que la punta quede dentro de la casilla
          const [px, py] = pts[pts.length - 2], ex = x2 - px, ey = y2 - py, l = Math.hypot(ex, ey) || 1;
          pts[pts.length - 1] = [x2 - ex / l * 0.32, y2 - ey / l * 0.32];
          const d = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x * U + 50},${y * U + 50}`).join(' ');
          h += `<path d="${d}" fill="none" stroke="${COLORES[c]}" stroke-width="20" stroke-linejoin="round" opacity=".8" marker-end="url(#mu${caja.id}${c})"/>`;
        }
      }
      if (arr && arr.movido) h += pieza(T.s.b[arr.de], arr.x * U, arr.y * U + 30, 'data-alzada style="cursor:grabbing"');
      svg.innerHTML = h;
    }

    const punto = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 8, (e.clientY - r.top) / r.height * 8]; };
    const casillaDe = e => { const [x, y] = punto(e); return x < 0 || y < 0 || x >= 8 || y >= 8 ? -1 : idx(Math.floor(x), Math.floor(y)); };

    function intentar(de, a) {
      if (!T.activo && T.premove) {   // jugada anticipada: se guarda y se juega cuando sea tu turno
        sel = -1; arrastrada = false; T.pre = [de, a]; dibujar();
        if (T.alPremove) T.alPremove(de, a);
        return true;
      }
      const ops = legDe(de).filter(m => m.a === a);
      if (!ops.length) return false;
      sel = -1;
      if (ops.length > 1) {   // coronación: columna de piezas sobre la casilla, con opción de cancelar
        const blanco = T.s.turno === 'w';
        const [cx, cy] = pos(a);
        const abajo = cy === 0;   // si la casilla está arriba, la columna baja; si está abajo, sube
        const NOMBRE = { q: 'dama', r: 'torre', b: 'alfil', n: 'caballo' };
        const piezas = 'qrbn'.split('').map(l => `<button type="button" data-p="${l}" aria-label="Coronar ${NOMBRE[l]}"><svg viewBox="0 0 45 45" width="100%" height="100%"><use href="#pz-${blanco ? 'w' : 'b'}${l.toUpperCase()}"/></svg></button>`);
        const cancelar = '<button type="button" class="cancelar" aria-label="Cancelar la coronación"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button>';
        promo.innerHTML = `<div class="col ${abajo ? 'baja' : 'sube'}" style="left:${cx * 12.5}%;${abajo ? 'top:0' : 'bottom:0'}">` +
          (abajo ? piezas.join('') + cancelar : cancelar + piezas.reverse().join('')) + '</div>';
        promo.classList.add('si');
        const cerrar = () => { promo.classList.remove('si'); promo.onclick = null; document.removeEventListener('keydown', tecla); dibujar(); };
        const tecla = e => { if (e.key === 'Escape') cerrar(); };
        document.addEventListener('keydown', tecla);
        promo.onclick = e => {
          const b = e.target.closest('button[data-p]');
          if (!b) { cerrar(); return; }   // tocar afuera o la cruz: la jugada no se hace
          cerrar();
          alMover(ops.find(o => o.prom.toLowerCase() === b.dataset.p));
        };
        dibujar();
        promo.querySelector('button[data-p="q"]').focus({ preventScroll: true });
        return true;
      }
      alMover(ops[0]);
      return true;
    }

    const colorDe = e => e.shiftKey ? 'rojo' : (e.ctrlKey || e.metaKey) ? 'verde' : e.altKey ? 'azul' : 'naranja';
    svg.addEventListener('contextmenu', e => e.preventDefault());
    svg.addEventListener('pointerdown', e => {
      if (!T.s) return;
      if (e.button === 2) {   // clic derecho: empezar flecha o círculo (y cancela la jugada anticipada)
        if (T.pre) { T.pre = null; if (T.alPremove) T.alPremove(null); dibujar(); }
        const i = casillaDe(e);
        if (i < 0) return;
        der = { de: i, a: i, color: colorDe(e) };
        try { svg.setPointerCapture(e.pointerId); } catch (_) {}
        e.preventDefault();
        return;
      }
      if (e.button !== 0) return;
      if (marcas.flechas.size || marcas.circulos.size) { marcas.flechas.clear(); marcas.circulos.clear(); dibujar(); }
      if (T.alTocar) { const i = casillaDe(e); if (i >= 0) T.alTocar(i); return; }
      if (!T.activo && !T.premove) return;
      const i = casillaDe(e);
      if (i < 0) return;
      if (sel >= 0 && sel !== i && intentar(sel, i)) return;
      const p = T.s.b[i];
      const mio = T.activo ? T.s.turno : T.premove;
      if (!T.activo && T.pre) { T.pre = null; if (T.alPremove) T.alPremove(null); }
      if (p && M.color(p) === mio) {
        sel = i;
        const [x, y] = punto(e);
        arr = { de: i, x, y, movido: false };
        try { svg.setPointerCapture(e.pointerId); } catch (_) {}
      } else sel = -1;
      dibujar();
    });
    svg.addEventListener('pointermove', e => {
      if (der) { const i = casillaDe(e); if (i !== der.a) { der.a = i; dibujar(); } return; }
      if (!arr) return;
      const [x, y] = punto(e);
      if (!arr.movido && Math.hypot(x - arr.x, y - arr.y) < 0.2) return;
      arr.movido = true; arr.x = x; arr.y = y;
      dibujar();
    });
    svg.addEventListener('pointerup', e => {
      if (der) {
        const d = der; der = null;
        const i = casillaDe(e);
        if (i === d.de) {   // mismo cuadro: círculo (otra vez lo quita)
          if (marcas.circulos.get(i) === d.color) marcas.circulos.delete(i); else marcas.circulos.set(i, d.color);
        } else if (i >= 0) {
          const k = d.de + '-' + i;
          if (marcas.flechas.get(k) === d.color) marcas.flechas.delete(k); else marcas.flechas.set(k, d.color);
        }
        dibujar();
        return;
      }
      if (!arr) return;
      const a = arr; arr = null;
      if (a.movido) { const i = casillaDe(e); arrastrada = true; if (i >= 0 && i !== a.de && intentar(a.de, i)) return; arrastrada = false; }
      dibujar();
    });
    svg.addEventListener('pointercancel', () => { arr = null; der = null; dibujar(); });

    // ---- Animación: las piezas se deslizan de su casilla de origen a la de destino ----
    const reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function recorridos(antes, despues) {
      const salen = [], llegan = [];
      for (let i = 0; i < 64; i++) {
        if (antes.b[i] && antes.b[i] !== despues.b[i]) salen.push(i);
        if (despues.b[i] && antes.b[i] !== despues.b[i]) llegan.push(i);
      }
      const usados = new Set();
      return llegan.map(a => {
        const p = despues.b[a];
        let de = salen.find(i => !usados.has(i) && antes.b[i] === p);
        if (de === undefined) de = salen.find(i => !usados.has(i) && M.color(antes.b[i]) === M.color(p) && antes.b[i].toLowerCase() === 'p');   // coronación
        if (de === undefined) return null;
        usados.add(de);
        return [de, a];
      }).filter(Boolean);
    }
    // La pieza se levanta un poco, viaja (más tiempo cuanto más lejos) y se apoya; la capturada se desvanece
    // justo cuando llega la otra. Devuelve cuántos ms tarda en apoyarse, para sincronizar el sonido.
    function animar(viajes, antes) {
      if (reducir || !svg.animate) return 0;
      let total = 0;
      for (const [de, a] of viajes) {
        const el = svg.querySelector(`[data-sq="${a}"]`);
        if (!el) continue;
        const [x1, y1] = pos(de), [x2, y2] = pos(a);
        const dx = (x1 - x2) * U, dy = (y1 - y2) * U, dist = Math.hypot(x1 - x2, y1 - y2);
        const dura = Math.round(Math.min(330, 150 + dist * 32));
        total = Math.max(total, dura);
        // Pieza capturada (también al paso): queda debajo y se va al llegar la otra
        const comida = antes.b[a] ? a : (antes.b[de] || '').toLowerCase() === 'p' && x1 !== x2 && !antes.b[a] ? idx(x2, y1) : -1;
        if (comida >= 0 && antes.b[comida]) {
          const [cx, cy] = pos(comida);
          el.insertAdjacentHTML('beforebegin', dibujoPieza(antes.b[comida], cx * U + 50, cy * U + 80, 'data-fantasma'));
          const f = el.previousElementSibling;
          if (f && f.animate) f.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1)', offset: .55 }, { opacity: 0, transform: 'scale(.82)' }],
            { duration: dura + 60, easing: 'ease-in', fill: 'forwards' });
          setTimeout(() => f && f.remove(), dura + 120);
        }
        el.animate([
          { transform: `translate(${dx}px,${dy}px) scale(1)` },
          { transform: `translate(${dx * .55}px,${dy * .55 - 6}px) scale(1.07)`, offset: .45 },
          { transform: 'translate(0,0) scale(1.02)', offset: .88 },
          { transform: 'translate(0,0) scale(1)' },
        ], { duration: dura, easing: 'cubic-bezier(.45,.05,.25,1)' });
      }
      return total;
    }

    T.poner = cambios => {
      if (cambios.flecha !== undefined) { cambios.flechas = cambios.flecha ? [cambios.flecha] : []; delete cambios.flecha; }
      if (cambios.s && cambios.s !== T.s) {
        marcas.flechas.clear(); marcas.circulos.clear();
        const son = App.sonidoEntre && App.sonidoEntre(T.s, cambios.s);
        const viajes = son && !arrastrada ? recorridos(T.s, cambios.s) : [];
        T._antes = T.s;
        Object.assign(T, cambios); sel = -1; arr = null; promo.classList.remove('si'); dibujar();
        const antes = T._antes;
        const ms = viajes.length ? animar(viajes, antes) : 0;
        if (ms) setTimeout(() => App.sonar(son), ms * .86);
        else if (son) App.sonar(son);
        arrastrada = false;
        return;
      }
      Object.assign(T, cambios); sel = -1; arr = null; promo.classList.remove('si'); dibujar();
    };
    T.dibujar = dibujar;
    return T;
  };

  // Mueve con jugada y devuelve la nueva posición y las casillas a resaltar
  App.aplicar = (s, m) => ({ s: M.mover(s, m), ultima: [m.de, m.a] });
})();
