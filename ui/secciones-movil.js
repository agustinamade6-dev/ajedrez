// Pantallas del celular de Partidas famosas, Analizar y Coordenadas:
// copian títulos, jugadas y cifras del panel lateral junto al tablero (en PC no se ven).
(function () {
  // Partidas famosas
  App.textoEspejo('#pa-titulo', '#pam-titulo');
  App.textoEspejo('#pa-meta', '#pam-meta');
  App.tiraEspejo('#pa-jug', '#pam-tira');
  App.barraEspejo('#pam-barra');
  App.barraEspejo('#pam-cab');

  // Analizar
  App.textoEspejo('#an-titulo', '#anm-titulo');
  App.textoEspejo('#an-progreso', '#anm-prog');
  App.tiraEspejo('#an-jugadas', '#anm-tira');

  // Coordenadas
  App.textoEspejo('#co-obj', '#com-obj');
  App.textoEspejo('#co-tiempo', '#com-tiempo');
  App.textoEspejo('#co-pts', '#com-pts');
  App.textoEspejo('#co-rec', '#com-rec');
  App.textoEspejo('#co-estado', '#com-estado', true);
  App.barraEspejo('#com-barra');
})();

// Mi progreso: atajos a cada parte
App.barraEspejo('#pr-saltos');

// Libros: atajos por nivel
App.barraEspejo('#li-saltos');
