// Ayudas para las pantallas del celular: copiar partes del panel lateral encima o debajo del tablero.
(function () {
  const $ = q => document.querySelector(q);

  // Llama a fn cada vez que cambian los elementos vigilados (texto, hijos o estos atributos)
  App.alCambiar = (selectores, fn, atributos = ['class', 'hidden', 'disabled', 'aria-pressed']) => {
    const obs = new MutationObserver(fn);
    for (const q of selectores) {
      const n = $(q);
      if (n) obs.observe(n, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: atributos });
    }
    fn();
  };

  // Tira de jugadas: copia la lista original y reenvía los toques al botón equivalente
  App.tiraEspejo = (origen, destino) => {
    const o = $(origen), d = $(destino);
    if (!o || !d) return;
    App.alCambiar([origen], () => {
      d.innerHTML = o.innerHTML;
      const act = d.querySelector('.act');
      d.scrollLeft = act ? act.offsetLeft - d.clientWidth / 2 + act.offsetWidth / 2 : 0;
    }, ['class']);
    d.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const sel = b.dataset.k ? `[data-k="${b.dataset.k}"]` : b.dataset.v ? `[data-v="${b.dataset.v}"]` : null;
      const igual = sel && o.querySelector('button' + sel);
      if (igual) igual.click();
    });
  };

  // Barra de botones: cada botón con data-hace="id" pulsa el botón original con ese id
  // y copia de él si está desactivado u oculto; data-salta="selector" lleva a esa parte de la página
  // REGRESIÓN: antes era data-ir, que Inicio usa para cambiar de sección y le pisaba el clic.
  App.barraEspejo = barra => {
    const b = $(barra);
    if (!b) return;
    const ids = [...b.querySelectorAll('[data-hace]')].map(x => '#' + x.dataset.hace);
    App.alCambiar(ids, () => {
      for (const x of b.querySelectorAll('[data-hace]')) {
        const orig = $('#' + x.dataset.hace);
        if (!orig) continue;
        x.disabled = !!orig.disabled;
        if (x.hasAttribute('data-copia-oculto')) x.hidden = orig.hidden;
        if (orig.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', orig.getAttribute('aria-pressed'));
        const txt = x.querySelector('[data-texto]');
        if (txt) txt.textContent = orig.textContent.trim();
      }
    });
    b.addEventListener('click', e => {
      const x = e.target.closest('button');
      if (!x || x.disabled) return;
      if (x.dataset.salta) { $(x.dataset.salta).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
      if (x.dataset.hace) $('#' + x.dataset.hace).click();
    });
  };

  // Copia el texto (y la clase de estado ok/mal) de un elemento en otro
  App.textoEspejo = (origen, destino, conEstado = false) => {
    const o = $(origen), d = $(destino);
    if (!o || !d) return;
    App.alCambiar([origen], () => {
      d.textContent = o.textContent;
      if (conEstado) { d.classList.toggle('ok', o.classList.contains('ok')); d.classList.toggle('mal', o.classList.contains('mal')); }
    });
  };
})();
