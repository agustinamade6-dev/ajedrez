// Dice a qué sección de la app lleva el texto "En esta app" de un libro (función pura).
(function (raiz) {
  function seccionDeLibro(texto) {
    const t = String(texto || '').toLowerCase();
    if (t.startsWith('lecci')) return 'lecciones';
    if (t.startsWith('partidas')) return 'partidas';
    if (t.startsWith('puzzles')) return 'puzzles';
    if (t.startsWith('apertura')) return 'aperturas';
    return null;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { seccionDeLibro };
  else raiz.App.seccionDeLibro = seccionDeLibro;
})(typeof window !== 'undefined' ? window : globalThis);
