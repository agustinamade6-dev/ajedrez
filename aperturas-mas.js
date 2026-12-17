// Más aperturas del repertorio (mismo formato que aperturas.js). En el navegador se suman a APERTURAS.
(function (raiz) {
  const MAS = [
    // ---------------- Con blancas ----------------
    {
      id: 'gambito-rey', nombre: 'Gambito de rey', lado: 'w', eco: 'C30–C39', nivel: 'Intermedio',
      idea: 'La apertura romántica por excelencia: las blancas entregan el peón de f4 para abrir la columna f y dominar el centro con d4.',
      planes: ['Recuperar el peón de f4 más tarde', 'Enroque corto y torre en la columna f abierta', 'Atacar f7 con el alfil y la torre'],
      lineas: [
        { nombre: 'Gambito aceptado, defensa moderna',
          pgn: 'e4 e5 f4 {Ofrece un peón para desviar el peón de e5 y abrir la columna f.} exf4 {El negro acepta.} Nf3 {Impide Qh4+ y desarrolla.} d5 {La defensa moderna: devuelve un peón para desarrollarse rápido.} exd5 Nf6 Bb5+ c6 dxc6 Nxc6 d4 {Las blancas ocupan el centro.} Bd6 O-O O-O {Juego muy activo para los dos bandos.}' },
        { nombre: 'Gambito declinado',
          pgn: 'e4 e5 f4 Bc5 {El negro no acepta: el alfil impide que el rey blanco enroque corto con comodidad.} Nf3 d6 c3 {Prepara d4 para echar al alfil.} Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 {Las blancas tienen un gran centro con e4 y d4.}' },
      ],
    },
    {
      id: 'evans', nombre: 'Gambito Evans', lado: 'w', eco: 'C51–C52', nivel: 'Intermedio',
      idea: 'Una variante agresiva de la italiana: b4 entrega un peón para ganar tiempo con c3 y d4 y atacar al rey negro antes de que enroque.',
      planes: ['c3 y d4 con tiempo sobre el alfil', 'Enroque y Qb3 contra f7', 'Ba3 para impedir el enroque negro'],
      lineas: [
        { nombre: 'Gambito aceptado',
          pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 {¡El gambito! Desvía al alfil de c5.} Bxb4 c3 {Gana tiempo atacando al alfil y prepara d4.} Ba5 d4 {El centro se abre mientras el negro tiene piezas sin desarrollar.} exd4 O-O {Las blancas ya entregaron dos peones, pero llevan mucha ventaja de desarrollo.} Nge7 Ng5 {Ataca f7 de nuevo.}' },
        { nombre: 'Gambito declinado',
          pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 {El negro no acepta el peón.} a4 {Amenaza a5 para atrapar al alfil.} a6 Nc3 Nf6 Nd5 {El caballo salta al centro y presiona b6.}' },
      ],
    },
    {
      id: 'catalana', nombre: 'Apertura catalana', lado: 'w', eco: 'E01–E09', nivel: 'Avanzado',
      idea: 'Gambito de dama con el alfil en g2: el alfil desde lejos presiona la gran diagonal y el flanco de dama negro durante toda la partida.',
      planes: ['Recuperar el peón de c4 con la dama', 'Alfil en g2 contra b7 y a8', 'Presión lenta en la columna c y en el flanco de dama'],
      lineas: [
        { nombre: 'Catalana abierta',
          pgn: 'd4 Nf6 c4 e6 g3 {El fianchetto: la idea de la catalana.} d5 Bg2 Be7 Nf3 O-O O-O dxc4 {El negro toma el peón de c4.} Qc2 {Lo va a recuperar con la dama.} a6 Qxc4 b5 {Gana espacio con tiempo.} Qc2 Bb7 Bd2 {Las blancas presionan la diagonal y la columna c.}' },
        { nombre: 'Catalana cerrada',
          pgn: 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O c6 {El negro mantiene el peón de d5.} Qc2 Nbd7 Nbd2 b6 e4 {Las blancas rompen en el centro.}' },
      ],
    },
    {
      id: 'alapin', nombre: 'Siciliana Alapin (2.c3)', lado: 'w', eco: 'B22', nivel: 'Inicial',
      idea: 'Una forma sencilla de enfrentar la siciliana: c3 prepara d4 para tener dos peones en el centro, sin entrar en la teoría más larga.',
      planes: ['d4 para formar un centro con dos peones', 'Desarrollo rápido de alfiles', 'Ataque en el flanco de rey si el negro se demora'],
      lineas: [
        { nombre: 'Con 2...Nf6',
          pgn: 'e4 c5 c3 {Prepara d4.} Nf6 {Ataca e4.} e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 {Las blancas tienen un buen centro.} d6 Bc4 Nb6 Bb5 {El alfil se mantiene activo.}' },
        { nombre: 'Con 2...d5',
          pgn: 'e4 c5 c3 d5 {El negro libera su juego en el centro.} exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4 {Las blancas quedan con un peón aislado en d4: actividad a cambio de una debilidad.}' },
      ],
    },
    // ---------------- Con negras contra 1.e4 ----------------
    {
      id: 'petrov', nombre: 'Defensa Petrov', lado: 'b', eco: 'C42–C43', nivel: 'Intermedio',
      idea: 'Una defensa muy sólida: el negro contraataca e4 en vez de defender e5. Ojo con la trampa: después de 3.Nxe5 no tomes enseguida en e4, primero juega ...d6.',
      planes: ['Simetría sólida y desarrollo simple', 'Caballo fuerte en e4', 'Enroque rápido y presión en la columna e'],
      lineas: [
        { nombre: 'Variante clásica',
          pgn: 'e4 e5 Nf3 Nf6 {En vez de defender e5, ataca e4.} Nxe5 d6 {¡Importante! Primero se echa al caballo. Si 3...Nxe4, 4.Qe2 es peligroso.} Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 {Posición sólida y equilibrada.}' },
        { nombre: 'Con 5.Nc3',
          pgn: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 {Ofrece cambiar los caballos.} Nxc3 dxc3 Be7 Be3 Nc6 Qd2 Be6 O-O-O Qd7 {Las blancas enrocaron largo: hay que estar atento a un ataque con peones.}' },
      ],
    },
    {
      id: 'pirc', nombre: 'Defensa Pirc', lado: 'b', eco: 'B07–B09', nivel: 'Intermedio',
      idea: 'El negro deja que las blancas ocupen el centro y lo ataca después con ...c5 o ...e5. El alfil en g7 es la pieza clave.',
      planes: ['Fianchetto del alfil en g7', 'Golpear el centro con ...c5 o ...e5', 'Contraataque en el flanco de dama con ...b5'],
      lineas: [
        { nombre: 'Ataque austriaco',
          pgn: 'e4 d6 d4 Nf6 Nc3 g6 f4 {Las blancas construyen un centro enorme.} Bg7 Nf3 O-O Bd3 Na6 {El caballo va a c7 o b4.} O-O c5 {¡Golpe al centro!}' },
        { nombre: 'Con 4.Be3',
          pgn: 'e4 d6 d4 Nf6 Nc3 g6 Be3 c6 {Prepara ...b5 para ganar espacio.} Qd2 b5 Bd3 Nbd7 Nf3 e5 {El negro desafía el centro.}' },
      ],
    },
    {
      id: 'alekhine', nombre: 'Defensa Alekhine', lado: 'b', eco: 'B02–B05', nivel: 'Avanzado',
      idea: 'Una provocación: el caballo invita a los peones blancos a avanzar para atacarlos después, cuando estén lejos de casa.',
      planes: ['Atacar el centro blanco con ...d6', 'Caballo en b6 presionando c4 y d5', 'Desarrollo cómodo con ...Bg4 y ...e6'],
      lineas: [
        { nombre: 'Variante moderna',
          pgn: 'e4 Nf6 {Ataca e4 desde el primer momento.} e5 Nd5 d4 d6 {Ataca la punta de la cadena de peones.} Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 h3 Bh5 Nc3 O-O Be3 d5 {Ahora el peón de c4 queda presionado.}' },
        { nombre: 'Ataque de los cuatro peones',
          pgn: 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 {¡Cuatro peones en el centro!} dxe5 fxe5 Nc6 Be3 Bf5 Nc3 e6 Nf3 Be7 {El negro ataca d4 y espera que el centro blanco se debilite.}' },
      ],
    },
    {
      id: 'sveshnikov', nombre: 'Siciliana Sveshnikov', lado: 'b', eco: 'B33', nivel: 'Avanzado',
      idea: 'El negro juega ...e5 y acepta un agujero en d5 a cambio de piezas muy activas y la pareja de alfiles.',
      planes: ['...f5 para atacar e4', 'Alfiles activos en la gran diagonal', 'Peones de flanco de dama hacia adelante'],
      lineas: [
        { nombre: 'Línea principal',
          pgn: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 {Echa al caballo del centro, aunque deja d5 débil.} Ndb5 d6 Bg5 a6 Na3 b5 Bxf6 gxf6 {Estructura rara pero dinámica: dos alfiles y la columna g.} Nd5 f5 {Ataca e4 de inmediato.}' },
      ],
    },
    // ---------------- Con negras contra 1.d4 ----------------
    {
      id: 'gdd', nombre: 'Gambito de dama declinado', lado: 'b', eco: 'D30–D69', nivel: 'Intermedio',
      idea: 'La defensa clásica contra 1.d4: el negro mantiene el peón de d5 con ...e6, se desarrolla con calma y busca liberar su juego con ...c5 o ...e5.',
      planes: ['Desarrollo sólido y enroque', 'Liberar el juego con ...c5 o ...e5', 'Cuidar el alfil de c8, que suele quedar encerrado'],
      lineas: [
        { nombre: 'Variante Tartakower',
          pgn: 'd4 d5 c4 e6 {Defiende d5 con un peón.} Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 {El alfil de c8 sale por b7: así resuelve el gran problema de esta defensa.}' },
        { nombre: 'Variante del cambio',
          pgn: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 {Ahora el alfil de c8 tiene la diagonal libre.} Bg5 c6 Qc2 Be7 e3 Nbd7 Bd3 O-O Nge2 Re8 {Plan típico del negro: torre a e8 y caballo a f8 y g6.}' },
      ],
    },
    {
      id: 'grunfeld', nombre: 'Defensa Grünfeld', lado: 'b', eco: 'D70–D99', nivel: 'Avanzado',
      idea: 'El negro deja que las blancas armen un gran centro y lo ataca enseguida con ...c5, el alfil de g7 y a veces ...Nc6.',
      planes: ['Atacar d4 con ...c5, ...Bg7 y ...Nc6', 'Cambiar piezas para debilitar el centro', 'Peón pasado en el flanco de dama'],
      lineas: [
        { nombre: 'Variante del cambio',
          pgn: 'd4 Nf6 c4 g6 Nc3 d5 {La Grünfeld: desafío directo al centro.} cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 {El alfil apunta a d4 y c3.} Nf3 c5 Rb1 O-O Be2 cxd4 cxd4 Qa5+ Bd2 Qxa2 O-O {Las blancas dan un peón a cambio de actividad.}' },
        { nombre: 'Con 4.Bf4',
          pgn: 'd4 Nf6 c4 g6 Nc3 d5 Bf4 Bg7 e3 O-O Rc1 c5 dxc5 Be6 {El negro sacrifica un peón para desarrollarse y presionar c4.}' },
      ],
    },
    {
      id: 'holandesa', nombre: 'Defensa holandesa', lado: 'b', eco: 'A80–A99', nivel: 'Intermedio',
      idea: 'Con ...f5 el negro controla e4 y prepara un ataque en el flanco de rey. Es desequilibrada: ideal si quieres jugar a ganar con negras.',
      planes: ['Controlar e4', 'Dama a e8 y h5 para atacar', 'Estructura Stonewall con peones en c6, d5, e6 y f5'],
      lineas: [
        { nombre: 'Variante clásica',
          pgn: 'd4 f5 {Controla e4 desde el primer momento.} g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8 {La dama irá a h5 para atacar al rey blanco.}' },
        { nombre: 'Stonewall',
          pgn: 'd4 f5 c4 Nf6 g3 e6 Bg2 d5 {El "muro de piedra": peones en d5 y f5.} Nf3 c6 O-O Bd6 b3 Qe7 Ne5 O-O {El negro tiene una posición sólida y la casilla e4 para su caballo.}' },
      ],
    },
    {
      id: 'benko', nombre: 'Gambito Benko', lado: 'b', eco: 'A57–A59', nivel: 'Avanzado',
      idea: 'El negro entrega un peón del flanco de dama para abrir las columnas a y b. Las torres y el alfil de g7 presionan durante todo el medio juego y el final.',
      planes: ['Torres en las columnas a y b', 'Alfil de g7 contra b2', 'Presión constante: muchas veces el final es bueno para el negro aun con un peón menos'],
      lineas: [
        { nombre: 'Gambito aceptado',
          pgn: 'd4 Nf6 c4 c5 d5 b5 {¡El gambito!} cxb5 a6 bxa6 g6 Nc3 Bxa6 {El negro cambia los alfiles de casillas claras: el rey blanco ya no podrá enrocar.} e4 Bxf1 Kxf1 d6 Nf3 Bg7 g3 O-O Kg2 {El rey blanco "enroca a mano". El negro presionará en las columnas a y b.}' },
      ],
    },
    {
      id: 'india-dama', nombre: 'India de dama', lado: 'b', eco: 'E12–E19', nivel: 'Avanzado',
      idea: 'El negro controla e4 con el alfil desde b7 o a6, sin ocupar el centro con peones. Es una defensa elástica y muy sólida.',
      planes: ['Controlar e4 con alfil y caballo', 'Golpes con ...c5 o ...d5 en el momento justo', 'Desarrollo rápido y enroque'],
      lineas: [
        { nombre: 'Con 4...Ba6',
          pgn: 'd4 Nf6 c4 e6 Nf3 b6 {Prepara el fianchetto del alfil de dama.} g3 Ba6 {Ataca c4.} b3 Bb4+ Bd2 Be7 {El alfil vuelve: el de d2 quedó peor colocado.} Bg2 c6 Bc3 d5 Ne5 Nfd7 {El negro cambia el caballo fuerte de e5.}' },
      ],
    },
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = MAS;
  else raiz.APERTURAS.push(...MAS);
})(this);
