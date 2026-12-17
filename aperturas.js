// Repertorio de aperturas. Cada línea va en SAN; el texto entre { } es la explicación
// que aparece después de esa jugada. "lado" es el color con el que entrenas la apertura.
(function (raiz) {
  const APERTURAS = [
    // ---------------- Con blancas ----------------
    {
      id: 'italiana', nombre: 'Apertura italiana', lado: 'w', eco: 'C50–C54', nivel: 'Inicial',
      idea: 'Desarrollo rápido con el alfil apuntando a f7. Las blancas preparan d4 con c3, o juegan d3 para una partida más lenta y maniobrera.',
      planes: ['Enroque corto rápido', 'c3 y d4 para ganar el centro', 'Torre a e1 y caballo de b1 por d2–f1–g3'],
      lineas: [
        { nombre: 'Giuoco Pianissimo',
          pgn: 'e4 {Ocupa el centro y abre camino a la dama y al alfil.} e5 Nf3 {Desarrolla atacando el peón de e5.} Nc6 {Defiende e5 desarrollando una pieza.} Bc4 {El alfil apunta a f7, el punto más débil del negro al principio.} Bc5 {El negro copia la idea y apunta a f2.} c3 {Prepara d4 para quitarle el alfil del centro.} Nf6 {Ataca e4.} d3 {Defiende e4 con calma. Es la línea más jugada hoy en día.} d6 O-O {Rey a salvo antes de abrir el juego.} O-O Re1 {La torre refuerza e4 y prepara Nbd2–f1–g3.} a6 {Deja una casilla al alfil para que no lo cambien con Na4.}' },
        { nombre: 'Variante principal con d4',
          pgn: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 {Golpe central inmediato.} exd4 cxd4 {Las blancas tienen dos peones centrales.} Bb4+ {El negro gana tiempo con jaque.} Bd2 Bxd2+ Nbxd2 d5 {¡Clave! El negro rompe el centro blanco antes de que avance.} exd5 Nxd5 Qb3 {Presiona d5 y b7 a la vez.} Na5 {Ataca a la dama y al alfil.}' },
      ],
    },
    {
      id: 'espanola', nombre: 'Apertura española (Ruy López)', lado: 'w', eco: 'C60–C99', nivel: 'Intermedio',
      idea: 'El alfil presiona al caballo que defiende e5. No gana un peón enseguida, pero crea una presión que dura toda la partida.',
      planes: ['Enroque, Re1 y c3 para d4', 'Mantener el alfil en la diagonal a2–g8', 'h3 para que el negro no clave con Bg4'],
      lineas: [
        { nombre: 'Española cerrada',
          pgn: 'e4 e5 Nf3 Nc6 Bb5 {Presiona al caballo que defiende e5.} a6 {Pregunta al alfil qué va a hacer.} Ba4 {Mantiene la presión. Bxc6 sería la variante del cambio.} Nf6 O-O {Ojo: e4 no está perdido; si Nxe4, Re1 lo recupera.} Be7 Re1 {Defiende e4 y ahora sí amenaza Bxc6 y Nxe5.} b5 {Saca al alfil de la diagonal molesta.} Bb3 d6 c3 {Prepara d4 y deja casilla c2 al alfil.} O-O h3 {Evita Bg4, que clavaría al caballo de f3.}' },
        { nombre: 'Defensa Berlinesa',
          pgn: 'e4 e5 Nf3 Nc6 Bb5 Nf6 {La Berlinesa: muy sólida, la usan los grandes maestros para hacer tablas.} O-O Nxe4 {El negro toma el peón, pero se lo van a recuperar.} d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 {Final sin damas: el negro tiene la pareja de alfiles, el blanco mejor estructura.}' },
      ],
    },
    {
      id: 'escocesa', nombre: 'Apertura escocesa', lado: 'w', eco: 'C44–C45', nivel: 'Inicial',
      idea: 'Las blancas abren el centro enseguida con d4. Juego directo y fácil de entender.',
      planes: ['Caballo fuerte en d4', 'Desarrollo rápido y enroque', 'Presión en la columna e'],
      lineas: [
        { nombre: 'Variante clásica',
          pgn: 'e4 e5 Nf3 Nc6 d4 {Abre el centro de inmediato.} exd4 Nxd4 {El caballo queda centralizado.} Bc5 {Ataca al caballo de d4.} Be3 {Lo defiende desarrollando.} Qf6 {Doble presión sobre d4.} c3 {Refuerza d4 con un peón.} Nge7 Bc4 {Desarrollo con ojo en f7.} O-O O-O' },
      ],
    },
    {
      id: 'londres', nombre: 'Sistema Londres', lado: 'w', eco: 'D02', nivel: 'Inicial',
      idea: 'Un sistema: casi siempre la misma estructura (d4, Bf4, e3, c3, Nd2, Ngf3, Bd3). Muy poca teoría que memorizar.',
      planes: ['Pirámide de peones c3–d4–e3', 'Ataque en el flanco de rey con Ne5, f4 o Qf3', 'Alfil de f4 fuera antes de e3'],
      lineas: [
        { nombre: 'Contra ...d5 y ...c5',
          pgn: 'd4 d5 Bf4 {El alfil sale antes de e3 para no quedar encerrado.} Nf6 e3 c5 {El negro ataca el centro.} c3 {La pirámide: d4 queda firme.} Nc6 Nd2 e6 Ngf3 Bd6 {El negro quiere cambiar el alfil bueno del blanco.} Bg3 {Mantiene el alfil; si ...Bxg3, hxg3 abre la columna h.} O-O Bd3 {El alfil apunta al rey enrocado.}' },
      ],
    },
    {
      id: 'gambito-dama', nombre: 'Gambito de dama', lado: 'w', eco: 'D06–D69', nivel: 'Intermedio',
      idea: 'c4 ataca d5 para quitarle el centro al negro. No es un gambito real: si el negro toma, el peón se recupera.',
      planes: ['Presión sobre d5 con Nc3, Bg5 y cxd5', 'Ataque de minorías con b4–b5', 'Torre a c1 en la columna abierta'],
      lineas: [
        { nombre: 'Gambito de dama declinado',
          pgn: 'd4 d5 c4 {Ataca el centro negro desde el lado.} e6 {Declina: defiende d5 y abre camino al alfil de f8.} Nc3 Nf6 Bg5 {Clava el caballo que defiende d5.} Be7 e3 O-O Nf3 h6 Bh4 b6 {Variante Tartakower: el alfil de c8 saldrá por b7.}' },
        { nombre: 'Gambito de dama aceptado',
          pgn: 'd4 d5 c4 dxc4 {El negro toma, pero no conviene aferrarse al peón.} Nf3 Nf6 e3 {Abre al alfil de f1 para recuperar c4.} e6 Bxc4 {Peón recuperado con buen desarrollo.} c5 O-O a6 {El negro prepara ...b5 para ganar espacio.}' },
      ],
    },
    {
      id: 'inglesa', nombre: 'Apertura inglesa', lado: 'w', eco: 'A20–A29', nivel: 'Intermedio',
      idea: 'Es como una Siciliana con un tiempo más para las blancas. Se controla d5 desde el flanco.',
      planes: ['Alfil en g2 sobre la gran diagonal', 'Control de d5', 'Expansión en el flanco de dama con a3 y b4'],
      lineas: [
        { nombre: 'Siciliana invertida',
          pgn: 'c4 {Controla d5 desde el flanco.} e5 Nc3 Nf6 g3 {Prepara el fianchetto.} d5 {El negro juega una Siciliana con colores cambiados.} cxd5 Nxd5 Bg2 {El alfil presiona el caballo de d5 y la diagonal larga.} Nb6 Nf3 Nc6 O-O' },
      ],
    },
    // ---------------- Con negras contra 1.e4 ----------------
    {
      id: 'siciliana-najdorf', nombre: 'Siciliana Najdorf', lado: 'b', eco: 'B90–B99', nivel: 'Avanzado',
      idea: 'Respuesta de combate a 1.e4. ...a6 controla b5 y prepara ...e5 o ...b5. Juego desequilibrado para jugar a ganar.',
      planes: ['...e5 para ganar el centro', '...b5 y ...Bb7 en el flanco de dama', 'Presión en la columna c'],
      lineas: [
        { nombre: 'Ataque inglés',
          pgn: 'e4 c5 {Lucha por d4 sin copiar al blanco.} Nf3 d6 d4 cxd4 {Cambia un peón de flanco por uno central.} Nxd4 Nf6 Nc3 a6 {La Najdorf: controla b5 y deja todas las opciones abiertas.} Be3 e5 {Gana espacio y echa al caballo del centro.} Nb3 Be6 f3 {El blanco prepara Qd2, O-O-O y g4.} Be7 Qd2 O-O O-O-O Nbd7 {Enroques opuestos: quien ataque más rápido, gana.}' },
      ],
    },
    {
      id: 'siciliana-dragon', nombre: 'Siciliana Dragón', lado: 'b', eco: 'B70–B79', nivel: 'Avanzado',
      idea: 'El alfil en g7 es el "dragón": escupe fuego por la gran diagonal. Partidas muy tácticas.',
      planes: ['Alfil de g7 contra el flanco de dama blanco', 'Torre a c8 y sacrificio de calidad en c3', '...Nc6–e5–c4'],
      lineas: [
        { nombre: 'Ataque yugoslavo',
          pgn: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 {El fianchetto del Dragón.} Be3 Bg7 f3 {Prepara Qd2, Bh6 y g4–h5.} O-O Qd2 Nc6 Bc4 {El alfil frena ...d5.} Bd7 O-O-O Rc8 {La torre a la columna c, contra el rey blanco.} Bb3 Ne5' },
      ],
    },
    {
      id: 'francesa', nombre: 'Defensa francesa', lado: 'b', eco: 'C00–C19', nivel: 'Intermedio',
      idea: 'Sólida: ...e6 y ...d5 desafían e4. El negro acepta algo de espacio menos a cambio de una posición firme y del contragolpe ...c5.',
      planes: ['Atacar la base de la cadena (d4) con ...c5', '...Qb6 y ...Nc6 contra d4', 'Cuidado con el alfil de c8 encerrado'],
      lineas: [
        { nombre: 'Variante del avance',
          pgn: 'e4 e6 d4 d5 {Ataca e4 con apoyo de e6.} e5 {El blanco gana espacio y cierra el centro.} c5 {¡Siempre! Golpea la base de la cadena blanca.} c3 Nc6 Nf3 Qb6 {Tres piezas atacan d4.} a3 {Prepara b4 para ganar espacio.} c4 {Cierra el flanco de dama y frena b4.}' },
        { nombre: 'Variante del cambio',
          pgn: 'e4 e6 d4 d5 exd5 exd5 {Posición simétrica: el negro iguala con facilidad.} Nf3 Nf6 Bd3 Bd6 O-O O-O Bg5 Bg4' },
      ],
    },
    {
      id: 'caro-kann', nombre: 'Defensa Caro-Kann', lado: 'b', eco: 'B10–B19', nivel: 'Intermedio',
      idea: 'Como la Francesa pero el alfil de c8 sale antes de ...e6. Muy sólida y con pocos riesgos.',
      planes: ['Alfil a f5 antes de ...e6', '...Nd7 y ...Ngf6 para cambiar piezas', '...c5 o ...e5 cuando todo esté desarrollado'],
      lineas: [
        { nombre: 'Variante clásica',
          pgn: 'e4 c6 {Prepara ...d5 sin encerrar al alfil de c8.} d4 d5 Nc3 dxe4 Nxe4 Bf5 {El alfil sale antes de ...e6.} Ng3 Bg6 {Retrocede pero sigue en la diagonal.} h4 h6 {Evita h5 atrapando al alfil.} Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6' },
        { nombre: 'Variante del avance',
          pgn: 'e4 c6 d4 d5 e5 Bf5 {El alfil sale antes de cerrar con ...e6.} Nf3 e6 Be2 c5 {Golpe en la base, igual que en la Francesa.} O-O Nc6' },
      ],
    },
    {
      id: 'escandinava', nombre: 'Defensa escandinava', lado: 'b', eco: 'B01', nivel: 'Inicial',
      idea: 'Golpe inmediato con ...d5. Poca teoría y una estructura parecida a la Caro-Kann.',
      planes: ['Dama a a5 o d6, fuera del alcance', 'Alfil a f5 o g4', 'Estructura c6–e6 sólida'],
      lineas: [
        { nombre: 'Con ...Qa5',
          pgn: 'e4 d5 {Ataca e4 de inmediato.} exd5 Qxd5 Nc3 {Gana tiempo atacando a la dama.} Qa5 {La dama se coloca a salvo y clava al caballo.} d4 Nf6 Nf3 c6 {Deja casilla de escape a la dama y refuerza el centro.} Bc4 Bf5 Bd2 e6' },
      ],
    },
    {
      id: 'italiana-negras', nombre: 'Dos caballos (vs italiana)', lado: 'b', eco: 'C55–C59', nivel: 'Intermedio',
      idea: 'Contra 3.Bc4, el negro ataca e4 enseguida con ...Nf6. Si el blanco va a f7 con Ng5, el negro responde con ...d5.',
      planes: ['Contraataque central con ...d5', 'Desarrollo rápido', 'Conocer la trampa de Ng5'],
      lineas: [
        { nombre: 'Contra Ng5',
          pgn: 'e4 e5 Nf3 Nc6 Bc4 Nf6 {Ataca e4 de inmediato.} Ng5 {Ataca f7 con dos piezas.} d5 {¡Única! Tapa la diagonal del alfil.} exd5 Na5 {No retomes en d5: Nxf7 o Qf3 serían peligrosos. El caballo ataca al alfil.} Bb5+ c6 dxc6 bxc6 Be2 h6 {El negro sacrifica un peón por desarrollo rápido.} Nf3 e4' },
      ],
    },
    // ---------------- Con negras contra 1.d4 ----------------
    {
      id: 'india-rey', nombre: 'India de rey', lado: 'b', eco: 'E60–E99', nivel: 'Avanzado',
      idea: 'El negro deja que el blanco ocupe el centro y luego lo ataca con ...e5. Con el centro cerrado, se ataca al rey con ...f5.',
      planes: ['...e5 para golpear el centro', 'Con el centro cerrado, ...Ne8 y ...f5', 'Avalancha de peones en el flanco de rey'],
      lineas: [
        { nombre: 'Variante clásica',
          pgn: 'd4 Nf6 c4 g6 Nc3 Bg7 {El alfil apuntará al centro desde lejos.} e4 d6 Nf3 O-O Be2 e5 {Golpe al centro.} O-O Nc6 d5 {El blanco cierra el centro.} Ne7 {El caballo va hacia el flanco de rey para apoyar ...f5.} Ne1 Nd7 {Prepara ...f5.}' },
      ],
    },
    {
      id: 'nimzoindia', nombre: 'Defensa nimzoindia', lado: 'b', eco: 'E20–E59', nivel: 'Avanzado',
      idea: 'El alfil clava al caballo de c3 para controlar e4. El negro a menudo cambia el alfil por el caballo y deja peones doblados.',
      planes: ['Controlar e4', '...Bxc3 para doblar peones', '...c5 y ...d5 contra el centro'],
      lineas: [
        { nombre: 'Variante Rubinstein',
          pgn: 'd4 Nf6 c4 e6 Nc3 Bb4 {Clava el caballo para que no controle e4.} e3 {Solidez: prepara Bd3 y Nge2 o Nf3.} O-O Bd3 d5 Nf3 c5 O-O Nc6 {Presión sobre d4.} a3 Bxc3 bxc3 dxc4 Bxc4 Qc7' },
      ],
    },
    {
      id: 'eslava', nombre: 'Defensa eslava', lado: 'b', eco: 'D10–D19', nivel: 'Intermedio',
      idea: 'Defiende d5 con ...c6 para no encerrar al alfil de c8. Muy sólida contra el gambito de dama.',
      planes: ['Alfil de c8 fuera antes de ...e6', '...dxc4 y recuperar el peón con desarrollo', 'Estructura firme c6–d5–e6'],
      lineas: [
        { nombre: 'Variante principal',
          pgn: 'd4 d5 c4 c6 {Defiende d5 sin encerrar al alfil de c8.} Nf3 Nf6 Nc3 dxc4 {Toma el peón: el blanco tendrá que esforzarse para recuperarlo.} a4 {Impide ...b5.} Bf5 {El alfil sale antes de ...e6.} e3 e6 Bxc4 Bb4 O-O O-O' },
      ],
    },
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = APERTURAS.concat(require('./aperturas-mas.js'));
  else raiz.APERTURAS = APERTURAS;
})(this);
