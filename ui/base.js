// Base de la app: utilidades, progreso guardado y navegación entre secciones.
(function () {
  const App = window.App = {};
  App.$ = q => document.querySelector(q);
  App.$$ = q => [...document.querySelectorAll(q)];
  App.esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  App.hoy = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  App.ls = {
    get(k, def) { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  // Partir una línea en SAN con {comentarios}
  App.partir = pgn => {
    const out = [], re = /\{([^}]*)\}|(\S+)/g; let m;
    while ((m = re.exec(pgn))) { if (m[1] !== undefined) { if (out.length) out[out.length - 1].nota = m[1].trim(); } else out.push({ san: m[2] }); }
    return out;
  };

  // ---------------- Progreso ----------------
  const VACIO = { rating: 1200, jugados: 0, resueltos: 0, racha: 0, mejorRacha: 0, historial: [], vistos: [], temas: {},
    aps: {}, dias: {}, lecciones: {}, bot: {}, partidasVistas: {}, actualizado: 0 };
  const LS = 'ajedrez-progreso-v1';
  App.prog = { ...VACIO, ...App.ls.get(LS, {}) };
  App.dondeGuarda = 'este navegador';
  let docRef = null, guardando = false, pendiente = false;

  App.guardar = () => {
    App.prog.actualizado = Date.now();
    App.ls.set(LS, App.prog);
    if (!docRef) return;
    if (guardando) { pendiente = true; return; }
    guardando = true;
    docRef.set(JSON.parse(JSON.stringify(App.prog))).catch(() => {}).finally(() => {
      guardando = false;
      if (pendiente) { pendiente = false; App.guardar(); }
    });
  };

  // Guarda en la cuenta de Claude si está disponible (si no, queda en el navegador)
  async function conectar() {
    try {
      if (!window.claude?.use) return;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      const ref = db.doc('data/users/' + id + '/progreso');
      const snap = await ref.get();
      const remoto = snap.exists ? snap.data() : null;
      if (remoto && (remoto.actualizado || 0) > (App.prog.actualizado || 0)) {
        App.prog = { ...VACIO, ...JSON.parse(JSON.stringify(remoto)) };
        App.ls.set(LS, App.prog);
      }
      docRef = ref;
      App.dondeGuarda = 'tu cuenta de Claude';
      if (!remoto || (remoto.actualizado || 0) < App.prog.actualizado) App.guardar();
      App.refrescar();
    } catch (e) {}
  }

  // ---------------- Navegación ----------------
  App.secciones = {};
  App.seccion = (nombre, obj) => { App.secciones[nombre] = obj; };
  App.vista = 'inicio';
  App.refrescar = () => { const s = App.secciones[App.vista]; if (s && s.mostrar) s.mostrar(); };
  function mostrar() {
    const v = location.hash.slice(1);
    App.vista = App.secciones[v] ? v : 'inicio';
    for (const n of Object.keys(App.secciones)) {
      App.$('#v-' + n).hidden = n !== App.vista;
      const a = App.$('#n-' + n);
      if (a) { if (n === App.vista) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
    }
    App.refrescar();
    const act = App.$('#n-' + App.vista);
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  App.ir = nombre => { if (location.hash === '#' + nombre) mostrar(); else location.hash = nombre; window.scrollTo(0, 0); };

  App.iniciar = () => {
    for (const s of Object.values(App.secciones)) if (s.iniciar) s.iniciar();
    window.addEventListener('hashchange', mostrar);
    mostrar();
    conectar();
  };
})();
