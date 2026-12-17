// Lecciones del curso. Textos propios.
// Cada paso tiene una posición (fen) y un texto. Opcional:
//   jugadas: línea en SAN desde esa posición, con {comentarios}, para ver paso a paso
//   tarea:   ejercicio. sol = jugadas en UCI alternando tú/rival; otras = primeras jugadas que también valen
(function (raiz) {
  const INI = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const LECCIONES = [
    // ================= FUNDAMENTOS =================
    { id: 'valor', cat: 'Fundamentos', titulo: 'Cuánto vale cada pieza', nivel: 'Inicial', pasos: [
      { fen: INI, texto: 'Para decidir un cambio necesitas una escala. La clásica es: peón 1, caballo 3, alfil 3, torre 5, dama 9. El rey no tiene precio: si lo pierdes, pierdes la partida.' },
      { fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', texto: 'Los peones valen poco, pero cada uno puede convertirse en dama al llegar a la última fila. En los finales, un peón de ventaja suele bastar para ganar.' },
      { fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 1', texto: 'Caballo y alfil valen casi lo mismo. El alfil es mejor en posiciones abiertas y con peones en los dos flancos; el caballo, en posiciones cerradas y con casillas fijas donde apoyarse. Tener los dos alfiles (la "pareja de alfiles") vale como medio peón extra.' },
      { fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', texto: 'La torre vale 5: más que una pieza menor pero menos que dos. Cambiar una torre por un alfil o caballo es "perder la calidad". Dos piezas menores suelen ser mejores que una torre en el medio juego.' },
      { fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1', texto: 'La dama vale 9: casi como dos torres. Por eso no conviene sacarla pronto: las piezas rivales la atacan ganando tiempo.' },
    ]},
    { id: 'principios', cat: 'Fundamentos', titulo: 'Los principios de la apertura', nivel: 'Inicial', pasos: [
      { fen: INI, texto: 'Las tres metas de la apertura son: controlar el centro (e4, d4, e5, d5), desarrollar las piezas y poner al rey a salvo con el enroque.' , jugadas: 'e4 {Ocupa el centro y libera al alfil y a la dama.} e5 Nf3 {Caballos antes que alfiles: ya sabes dónde van.} Nc6 Bc4 {Desarrollo hacia el centro.} Bc5 O-O {Rey a salvo y torre hacia el centro.}' },
      { fen: INI, texto: 'Sacar la dama demasiado pronto suele costar tiempo: las piezas rivales la atacan mientras se desarrollan.', jugadas: 'e4 e5 Qh5 {La dama sale pronto, con amenazas fáciles de parar.} Nc6 Bc4 g6 {Tapa la amenaza a f7 y ataca a la dama.} Qf3 Nf6 {El negro se desarrolla con tiempo y bloquea la diagonal de la dama.} Qb3 Nd4 {Otra vez atacando a la dama. El negro va adelante en desarrollo.}' },
      { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', texto: 'Regla práctica: no muevas dos veces la misma pieza en la apertura sin un motivo, no muevas peones de los flancos sin necesidad y no te comas peones si a cambio te quedas sin desarrollo.' },
      { fen: 'r2q1rk1/ppp2ppp/2np1n2/2b1p1B1/2B1P1b1/2NP1N2/PPP2PPP/R2Q1RK1 w - - 0 1', texto: 'La apertura termina cuando tus piezas menores están fuera, el rey enrocado y las torres conectadas (nada entre ellas en la primera fila). Entonces empieza el medio juego: hay que hacer un plan.' },
    ]},
    { id: 'mate-ahogado', cat: 'Fundamentos', titulo: 'Jaque, jaque mate y ahogado', nivel: 'Inicial', pasos: [
      { fen: '7k/8/6K1/8/8/8/Q7/8 w - - 0 1', texto: 'Jaque mate: el rey está atacado y no tiene ninguna forma de escapar, tapar el jaque o capturar a la pieza que lo da. Busca un mate en una jugada.', tarea: { sol: ['a2a8'] } },
      { fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', texto: 'Ahogado: le toca jugar al negro, su rey no está en jaque, pero no tiene ninguna jugada legal. Es tablas. Cuidado con esto cuando vas ganando: con mucha ventaja es fácil ahogar al rival sin querer.' },
      { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', texto: 'Un rey con sus propios peones delante puede quedar sin casillas. Encuentra el mate.', tarea: { sol: ['a1a8'] } },
    ]},
    { id: 'mate-dama', cat: 'Fundamentos', titulo: 'Mate con dama y rey', nivel: 'Inicial', pasos: [
      { fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', texto: 'Técnica: con la dama encierras al rey rival en un rectángulo cada vez más chico, moviéndote a un salto de caballo de él. Cuando esté en el borde, acercas tu rey y das mate. Nunca dejes al rival sin jugadas si no está en jaque: eso es ahogado.' },
      { fen: 'k7/8/1Q6/8/8/8/8/2K5 b - - 0 1', texto: 'Cuidado con esto: juega el negro, su rey no está en jaque y no tiene ninguna casilla libre. Es ahogado y la partida termina en tablas, aunque las blancas tengan una dama de más. Mientras encierras al rey, comprueba siempre que le quede al menos una casilla.' },
      { fen: '1k6/8/1K6/8/8/8/8/7Q w - - 0 1', texto: 'El rey negro está en el borde y tu rey lo vigila. Da mate en una jugada.', tarea: { sol: ['h1h8'], otras: ['h1b7'] } },
    ]},
    { id: 'mate-torre', cat: 'Fundamentos', titulo: 'Mate con torre y rey', nivel: 'Inicial', pasos: [
      { fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', texto: 'Con una torre se empuja al rey rival hacia el borde: la torre corta una fila o columna y tu rey se coloca enfrente del suyo (en "oposición"). Cuando los reyes están frente a frente, el jaque de la torre lo hace retroceder.' },
      { fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', texto: 'Los reyes están en oposición y el negro está en el borde. Mate en una.', tarea: { sol: ['a1a8'] } },
    ]},

    { id: 'reglas-especiales', cat: 'Fundamentos', titulo: 'Enroque, captura al paso y coronación', nivel: 'Inicial', pasos: [
      { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', texto: 'El enroque mueve el rey dos casillas hacia una torre, y la torre salta al otro lado del rey. Solo se puede si ni el rey ni esa torre se movieron antes, no hay piezas entre ellos, el rey no está en jaque y no pasa por una casilla atacada. Enroque corto: O-O. Enroque largo: O-O-O.', jugadas: 'O-O {Enroque corto: el rey va a g1 y la torre a f1.} O-O-O {Enroque largo: el rey va a c8 y la torre a d8.}' },
      { fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', texto: 'Captura al paso: si un peón avanza dos casillas y queda al lado de un peón rival, ese peón puede capturarlo como si hubiera avanzado una sola. Solo vale en la jugada inmediatamente siguiente.', jugadas: 'd5 {El peón negro salta dos casillas y queda al lado del peón de e5.} exd6 {Captura al paso: el peón blanco va a d6 y el peón de d5 desaparece.}' },
      { fen: '8/4P1k1/8/8/8/8/8/4K3 w - - 0 1', texto: 'Coronación: cuando un peón llega a la última fila se convierte en dama, torre, alfil o caballo. Casi siempre se elige dama. Corona el peón.', tarea: { sol: ['e7e8q'] } },
    ]},
    { id: 'notacion', cat: 'Fundamentos', titulo: 'Cómo leer y anotar las jugadas', nivel: 'Inicial', pasos: [
      { fen: INI, texto: 'Cada casilla tiene un nombre: una letra (columna, de a a h) y un número (fila, de 1 a 8). Las piezas se escriben con la inicial en inglés, como en casi todas las apps: K rey, Q dama, R torre, B alfil, N caballo. Los peones no llevan letra. "x" significa captura, "+" jaque y "#" mate.', jugadas: 'e4 {El peón va a e4.} e5 Nf3 {Caballo a f3.} Nc6 Bb5 {Alfil a b5: la apertura Española.} a6 Bxc6 {El alfil captura en c6.} dxc6 {El peón de d7 captura en c6.}' },
    ]},

    // ================= TÁCTICA =================
    { id: 'horquilla', cat: 'Táctica', titulo: 'Ataque doble (horquilla)', nivel: 'Inicial', pasos: [
      { fen: '2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1', texto: 'Una pieza que ataca dos cosas a la vez es un ataque doble. El caballo es el rey de las horquillas porque ataca casillas que las demás piezas no ven. Busca una horquilla al rey y a la dama.', tarea: { sol: ['d5e7', 'g8f8', 'e7c8'] } },
      { fen: 'r5k1/6pp/8/8/8/8/6PP/3Q2K1 w - - 0 1', texto: 'La dama también es buena para dobles ataques porque se mueve en todas direcciones. Busca un jaque que ataque también a la torre suelta.', tarea: { sol: ['d1d5', 'g8h8', 'd5a8'] } },
      { fen: 'r3k3/8/8/8/2p1p3/8/3P4/4K3 w - - 0 1', texto: 'Hasta un peón puede hacer horquilla: al avanzar ataca dos casillas en diagonal. Aquí d3 ataca los peones de c4 y e4, aunque lo más importante es la idea: las piezas en casillas vecinas son blanco fácil.' },
    ]},
    { id: 'clavada', cat: 'Táctica', titulo: 'La clavada', nivel: 'Inicial', pasos: [
      { fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3', texto: 'Una pieza está clavada cuando no puede moverse sin dejar expuesta otra más valiosa detrás. Si lo que hay detrás es el rey, la clavada es absoluta: mover la pieza es ilegal. Aquí el alfil de b5 todavía no clava al caballo de c6 (detrás está el peón de d7), pero si el negro juega ...d6, el caballo quedará clavado al rey.' },
      { fen: '6k1/6pp/8/3q4/8/1P6/6PP/5BK1 w - - 0 1', texto: 'La dama negra está en la misma diagonal que su rey. Clávala y gánala.', tarea: { sol: ['f1c4', 'd5c4', 'b3c4'] } },
    ]},
    { id: 'enfilada', cat: 'Táctica', titulo: 'La enfilada (ensarte)', nivel: 'Inicial', pasos: [
      { fen: '7q/8/8/8/3k4/8/1P6/4B1K1 w - - 0 1', texto: 'La enfilada es una clavada al revés: atacas una pieza valiosa que, al apartarse, deja otra al descubierto detrás. Busca el jaque que gana la dama.', tarea: { sol: ['e1c3', 'd4e4', 'c3h8'] } },
    ]},
    { id: 'descubierta', cat: 'Táctica', titulo: 'Ataque y jaque a la descubierta', nivel: 'Intermedio', pasos: [
      { fen: '3qk3/8/8/4N3/8/8/8/4R1K1 w - - 0 1', texto: 'Cuando una pieza se aparta y destapa el ataque de otra que estaba detrás, es un ataque a la descubierta. Si lo que se destapa es un jaque, el rival tiene que atender al rey y la pieza que se movió queda libre para atacar. Aquí el caballo tapa la torre: muévelo dando jaque a la descubierta y atacando a la dama.', tarea: { sol: ['e5c6', 'd8e7', 'c6e7'], otras: ['e5f7'] } },
    ]},
    { id: 'desviacion', cat: 'Táctica', titulo: 'Eliminar al defensor', nivel: 'Intermedio', pasos: [
      { fen: '4r1k1/3q1ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1', texto: 'La torre de e8 protege la última fila y solo la defiende la dama de d7. Si eliminas a ese defensor (o lo desvías), la última fila queda indefensa. Dama y torre en la misma columna forman una batería. Busca el mate en dos.', tarea: { sol: ['e2e8', 'd7e8', 'e1e8'] } },
    ]},
    { id: 'atraccion', cat: 'Táctica', titulo: 'Atracción y sacrificio', nivel: 'Intermedio', pasos: [
      { fen: 'r6k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1', texto: 'Atraer es obligar a una pieza a ir a una casilla mala, casi siempre con un sacrificio. Aquí la idea es entregar la dama en g8: la torre de a8 está obligada a comerla (el rey no puede, porque el caballo defiende g8) y queda encerrando a su propio rey. Busca el mate en dos.', tarea: { sol: ['b3g8', 'a8g8', 'h6f7'] } },
    ]},
    { id: 'calculo', cat: 'Táctica', titulo: 'Cómo pensar una jugada', nivel: 'Intermedio', pasos: [
      { fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5', texto: 'Antes de cada jugada, en este orden: 1) ¿Qué amenaza la última jugada del rival? 2) Mis jaques, capturas y amenazas. 3) Si no hay táctica, ¿qué pieza está peor y cómo la mejoro? 4) Antes de soltar la pieza: ¿dejo algo colgado?' },
      { fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5', texto: 'Las "jugadas candidatas" son las 2 o 3 que vale la pena calcular. Calcula cada una hasta una posición tranquila y compara. Es la idea central de un libro clásico sobre cálculo: no saltes de una variante a otra, termina cada rama antes de empezar la siguiente.' },
    ]},

    { id: 'jaque-doble', cat: 'Táctica', titulo: 'El jaque doble', nivel: 'Intermedio', pasos: [
      { fen: '3qkb2/3p1p2/8/8/4N3/8/8/4R1K1 w - - 0 1', texto: 'En un jaque doble dos piezas dan jaque a la vez. No se puede tapar ni capturar a las dos: el rey está obligado a moverse. Si no tiene adónde ir, es mate. Aquí el caballo de e4 tapa a la torre. Muévelo para dar jaque doble.', tarea: { sol: ['e4d6'], otras: ['e4f6'] } },
    ]},
    { id: 'sobrecarga', cat: 'Táctica', titulo: 'La pieza sobrecargada', nivel: 'Intermedio', pasos: [
      { fen: '3r2k1/5ppp/8/3q4/8/5Q2/5PPP/4R1K1 w - - 0 1', texto: 'Una pieza está sobrecargada cuando tiene dos tareas a la vez. La torre de d8 defiende a la dama y también la última fila. No puede hacer las dos cosas. Aprovéchalo.', tarea: { sol: ['f3d5', 'd8d5', 'e1e8'] } },
    ]},

    // ================= PATRONES DE MATE =================
    { id: 'mate-pasillo', cat: 'Patrones de mate', titulo: 'Mate del pasillo', nivel: 'Inicial', pasos: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', texto: 'El rey enrocado con los tres peones sin mover no tiene casillas de escape. Un jaque en la última fila es mate. Para evitarlo, en algún momento conviene hacer "luft": mover h3 o g3 para dar aire al rey.', tarea: { sol: ['e1e8'] } },
    ]},
    { id: 'mate-coz', cat: 'Patrones de mate', titulo: 'Mate de la coz', nivel: 'Intermedio', pasos: [
      { fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', texto: 'El rey está rodeado por sus propias piezas. Un caballo da el mate porque nadie puede tapar el jaque de un caballo.', tarea: { sol: ['g5f7'] } },
    ]},
    { id: 'mate-anastasia', cat: 'Patrones de mate', titulo: 'Mate de Anastasia', nivel: 'Intermedio', pasos: [
      { fen: '8/4N1pk/8/8/8/3R4/8/6K1 w - - 0 1', texto: 'Caballo en e7 y torre en la columna h: el caballo quita g6 y g8, y la torre da mate por la columna. El nombre viene de una novela del siglo XIX.', tarea: { sol: ['d3h3'] } },
    ]},
    { id: 'mate-arabe', cat: 'Patrones de mate', titulo: 'Mate árabe', nivel: 'Intermedio', pasos: [
      { fen: '7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1', texto: 'Torre y caballo contra el rey en la esquina: el caballo defiende a la torre y controla g8. Es uno de los patrones de mate más antiguos que se conocen.', tarea: { sol: ['b7h7'] } },
    ]},
    { id: 'mate-boden', cat: 'Patrones de mate', titulo: 'Mate de Boden', nivel: 'Avanzado', pasos: [
      { fen: '2kr4/p2n4/2p5/8/5B2/8/4B3/6K1 w - - 0 1', texto: 'Dos alfiles en diagonales cruzadas contra el rey enrocado largo. Uno da el jaque y el otro corta las casillas de escape.', tarea: { sol: ['e2a6'] } },
    ]},
    { id: 'mates-cortos', cat: 'Patrones de mate', titulo: 'Mates rápidos que debes conocer', nivel: 'Inicial', pasos: [
      { fen: INI, texto: 'El mate del loco es el más rápido posible: las blancas debilitan la diagonal de su rey.', jugadas: 'f3 {Debilita la diagonal e1–h4.} e5 g4 {Otro error: el rey queda sin defensa.} Qh4# {Mate en dos jugadas.}' },
      { fen: INI, texto: 'El mate del pastor ataca f7, defendido solo por el rey. Se evita desarrollando con ...Nf6 o con ...g6 a tiempo.', jugadas: 'e4 e5 Qh5 Nc6 Bc4 Nf6 {Error: no tapa la amenaza a f7.} Qxf7# {La dama, defendida por el alfil, da mate.}' },
    ]},

    { id: 'mate-escalera', cat: 'Patrones de mate', titulo: 'Mate de la escalera', nivel: 'Inicial', pasos: [
      { fen: '6k1/R7/8/8/8/8/8/1R4K1 w - - 0 1', texto: 'Dos torres (o torre y dama) dan mate sin ayuda del rey: una corta una fila y la otra da jaque en la siguiente, como subiendo una escalera. Aquí la torre de a7 ya corta la séptima fila. Termina.', tarea: { sol: ['b1b8'] } },
    ]},
    { id: 'mate-beso', cat: 'Patrones de mate', titulo: 'El mate del beso', nivel: 'Inicial', pasos: [
      { fen: '6k1/8/7K/8/8/8/8/Q7 w - - 0 1', texto: 'La dama se pone pegada al rey rival, protegida por su propio rey. El rey rival no puede capturarla ni escapar. Es el final de casi todos los mates con dama y rey.', tarea: { sol: ['a1g7'] } },
    ]},
    { id: 'mate-damiano', cat: 'Patrones de mate', titulo: 'Mate de Damiano', nivel: 'Intermedio', pasos: [
      { fen: '5rk1/5p2/6P1/8/8/8/8/6KQ w - - 0 1', texto: 'Un peón en g6 (o g7) sostiene a la dama al lado del rey. Es un patrón muy común cuando un peón avanza contra el enroque. Encuentra el mate.', tarea: { sol: ['h1h7'] } },
    ]},
    { id: 'mate-epaulette', cat: 'Patrones de mate', titulo: 'Mate de las charreteras', nivel: 'Intermedio', pasos: [
      { fen: '3rkr2/8/8/8/8/1Q6/8/6K1 w - - 0 1', texto: 'Las torres a los lados del rey parecen charreteras de un uniforme, pero en realidad le quitan las casillas de escape. Un jaque de frente basta.', tarea: { sol: ['b3e6'] } },
    ]},

    // ================= FINALES =================
    { id: 'cuadrado', cat: 'Finales', titulo: 'La regla del cuadrado', nivel: 'Inicial', pasos: [
      { fen: '8/8/8/P7/8/8/5k2/K7 w - - 0 1', texto: 'Para saber si un rey alcanza a un peón pasado sin calcular, imagina un cuadrado desde el peón hasta la fila de coronación. Si el rey puede entrar en ese cuadrado en su turno, lo alcanza. Aquí el cuadrado del peón de a5 va de a5 a d8; el rey de f2 está muy lejos: el peón corona.', jugadas: 'a6 Ke3 a7 Kd4 a8=Q {El rey no llegó a tiempo.}' },
      { fen: '8/8/8/P7/3k4/8/8/K7 b - - 0 1', texto: 'Ahora el rey negro está en d4 y le toca jugar. El cuadrado va de a5 a d8: con ...Kc5 el rey entra en él, así que alcanza al peón.', jugadas: 'Kc5 {Dentro del cuadrado.} a6 Kb6 a7 Kxa7 {Peón capturado: tablas.}' },
    ]},
    { id: 'oposicion', cat: 'Finales', titulo: 'Rey y peón contra rey: la oposición', nivel: 'Intermedio', pasos: [
      { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', texto: 'Dos reyes están en oposición cuando están frente a frente con una casilla de por medio. Quien NO tiene que mover, "tiene la oposición". Con el rey en la sexta fila delante de su peón, las blancas ganan siempre.', jugadas: 'Kd6 {El rey va a un lado para dejar pasar al peón.} Kd8 e6 Ke8 e7 Kf7 Kd7 {Controla e8: el peón corona.}' },
      { fen: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1', texto: 'Aquí juegan las blancas y los reyes están en oposición con las blancas al turno: el negro tiene la oposición. Si el defensor mantiene la oposición y se pone delante del peón, consigue tablas. Regla útil: el atacante debe llevar su rey DELANTE del peón, no empujar el peón primero.' },
    ]},
    { id: 'lucena', cat: 'Finales', titulo: 'Posición de Lucena: construir el puente', nivel: 'Avanzado', pasos: [
      { fen: '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1', texto: 'El final de torre más importante. El peón está en séptima y el rey blanco está encerrado delante de él. La técnica: cortar al rey rival, poner la torre en la cuarta fila y usarla de "puente" para tapar los jaques.', jugadas: 'Rd1+ {Primero se aleja al rey negro.} Ke7 Rd4 {¡El puente! La torre irá a b4 para tapar.} Ra1 Kc7 Rc1+ Kb6 Rb1+ Kc6 Rc1+ Kb5 Rb1+ Rb4 {Se acabaron los jaques: el peón corona.}' },
    ]},
    { id: 'philidor', cat: 'Finales', titulo: 'Posición de Philidor: la defensa', nivel: 'Avanzado', pasos: [
      { fen: '3k4/R7/7r/3KP3/8/8/8/8 w - - 0 1', texto: 'El defensor coloca su torre en la tercera fila (aquí la sexta, vista desde el negro) para que el rey blanco no pueda avanzar. Cuando el peón avanza, la torre se va atrás y da jaques desde lejos: el rey blanco ya no tiene dónde esconderse.', jugadas: 'e6 {Al avanzar el peón, el rey blanco pierde su refugio.} Rh1 {La torre se va al fondo.} Kd6 Rd1+ Ke5 Re1+ {Jaques infinitos: tablas.}' },
    ]},
    { id: 'rey-activo', cat: 'Finales', titulo: 'En el final, el rey ataca', nivel: 'Intermedio', pasos: [
      { fen: '8/5ppk/8/8/8/8/5PPK/8 w - - 0 1', texto: 'En el medio juego el rey se esconde, pero cuando salen las damas se vuelve una pieza fuerte. Llévalo al centro: el que centraliza primero su rey suele ganar los finales de peones.' },
    ]},

    { id: 'ruptura', cat: 'Finales', titulo: 'Crear un peón pasado: la ruptura', nivel: 'Intermedio', pasos: [
      { fen: '7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1', texto: 'Tres peones contra tres, frente a frente y con los reyes lejos. Parece igualado, pero las blancas crean un peón pasado sacrificando dos peones. Es un truco clásico que conviene conocer.', jugadas: 'b6 {¡Sacrificio!} axb6 c6 {¡Otro!} bxc6 a6 {Ya nadie puede frenar este peón.} Kg7 a7 Kf7 a8=Q' },
      { fen: '7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1', texto: 'Si el negro captura con el otro peón, la idea es la misma con el peón del otro lado.', jugadas: 'b6 cxb6 a6 {Ahora la ruptura es por la columna a.} bxa6 c6 {Y corona el peón de c.}' },
    ]},
    { id: 'peon-septima', cat: 'Finales', titulo: 'Cuidado con el ahogado', nivel: 'Inicial', pasos: [
      { fen: '4k3/4P3/4K3/8/8/8/8/8 b - - 0 1', texto: 'Le toca mover al negro, pero el rey no tiene casillas: d7 y f7 las controla el rey blanco, y d8 y f8 el peón. No está en jaque, así que es ahogado: tablas. Por eso, con rey y peón, a veces hay que pensar en qué orden se mueve.' },
      { fen: '4k3/8/4KP2/8/8/8/8/8 w - - 0 1', texto: 'Otra trampa típica, con un peón de alfil. Empujar el peón con jaque parece natural, pero mira lo que pasa. Para ganar estos finales, el rey del bando fuerte tiene que llegar a la séptima fila al lado de su peón antes de empujarlo.', jugadas: 'f7+ {Jaque: el rey negro tiene que moverse.} Kf8 Kf6 {Parece que el negro está perdido, pero no tiene jugadas y no está en jaque: es ahogado. Tablas.}' },
    ]},
    { id: 'tarrasch', cat: 'Finales', titulo: 'Torre detrás del peón pasado', nivel: 'Intermedio', pasos: [
      { fen: '8/r7/8/P5k1/8/8/8/R5K1 w - - 0 1', texto: 'Regla de Tarrasch: las torres van detrás de los peones pasados, tanto los propios como los del rival. La torre blanca empuja al peón desde atrás y gana fuerza a cada paso. La torre negra, delante, está pasiva: solo puede bloquear.' },
    ]},

    // ================= ESTRATEGIA =================
    { id: 'estructura', cat: 'Estrategia', titulo: 'Estructura de peones', nivel: 'Intermedio', pasos: [
      { fen: 'r4rk1/pp3ppp/2n1b3/8/3P4/2N1B3/PP3PPP/R4RK1 w - - 0 1', texto: 'Peón aislado: el de d4 no tiene peones propios en las columnas c ni e, así que ningún peón puede defenderlo. Da espacio y juego activo a las piezas, pero en el final suele ser una debilidad. La casilla de delante (d5) es ideal para una pieza rival, porque ningún peón la puede echar.' },
      { fen: '4k3/pp3ppp/8/8/8/2P5/P1P2PPP/4K3 w - - 0 1', texto: 'Peones doblados (c2 y c3): son menos flexibles y uno no puede defender al otro. No siempre son malos: a veces abren una columna para la torre.' },
      { fen: '4k3/5ppp/8/3P4/8/8/5PPP/4K3 w - - 0 1', texto: 'Peón pasado: no tiene peones rivales delante ni en columnas vecinas. Es una ventaja enorme: los peones pasados deben empujarse, y el rival tiene que usar piezas para frenarlos.' },
    ]},
    { id: 'puestos', cat: 'Estrategia', titulo: 'Puestos avanzados para caballos', nivel: 'Intermedio', pasos: [
      { fen: 'r2q1rk1/pp3ppp/3p1n2/2pNp3/2P1P3/3P4/PP3PPP/R2Q1RK1 w - - 0 1', texto: 'Un puesto avanzado es una casilla en campo rival que ningún peón enemigo puede atacar. El caballo de d5 está defendido por peones y nadie puede echarlo con un peón: es una pieza dominante.' },
    ]},
    { id: 'torres', cat: 'Estrategia', titulo: 'Torres: columnas abiertas y séptima fila', nivel: 'Intermedio', pasos: [
      { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1', texto: 'Las torres necesitan columnas abiertas (sin peones). Ocupa la columna abierta, dobla las torres si puedes, y busca entrar en la séptima fila, donde atacan a los peones que aún no se movieron y encierran al rey.' },
    ]},
    { id: 'alfiles', cat: 'Estrategia', titulo: 'Alfil bueno, alfil malo', nivel: 'Intermedio', pasos: [
      { fen: '4k3/8/4p3/3pPp2/3P1P2/8/4B3/4K3 w - - 0 1', texto: 'Un alfil es "malo" cuando sus propios peones están en casillas de su color y le tapan el camino. Aquí el alfil blanco es de casillas claras y los peones blancos están en casillas oscuras: es un alfil bueno, libre. Regla: pon tus peones en casillas del color contrario a tu alfil.' },
    ]},
    { id: 'plan', cat: 'Estrategia', titulo: 'Cómo hacer un plan', nivel: 'Avanzado', pasos: [
      { fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N1PN2/PP1B1PPP/R2QKB1R w KQ - 0 8', texto: 'Para encontrar un plan, compara: 1) Seguridad de los reyes. 2) Estructura de peones: ¿dónde hay debilidades? 3) Qué piezas están mal colocadas. 4) Dónde tienes más espacio. Juega en el flanco donde eres más fuerte, y mejora tu peor pieza antes de atacar.' },
    ]},
    { id: 'ataque-enroque', cat: 'Estrategia', titulo: 'Ataque al rey: el sacrificio griego', nivel: 'Avanzado', pasos: [
      { fen: 'rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 7', texto: 'El sacrificio de alfil en h7 es el ataque más famoso contra el enroque. Funciona cuando el alfil apunta a h7, un caballo puede saltar a g5 y la dama llega a h5, y el defensor no tiene un caballo en f6.', jugadas: 'Bxh7+ {¡El alfil se entrega!} Kxh7 Ng5+ {El caballo da jaque y controla h7.} Kg8 Qh5 {Amenaza Qh7 mate. El negro tiene que dar material para defenderse.}' },
    ]},
    { id: 'cambios', cat: 'Estrategia', titulo: 'Cuándo cambiar piezas', nivel: 'Intermedio', pasos: [
      { fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N1PN2/PP1B1PPP/R2QKB1R w KQ - 0 8', texto: 'Antes de cambiar, pregúntate a quién le sirve. Conviene cambiar: si tienes ventaja material (simplifica y gana el final), si el rival tiene menos espacio (se ahoga menos con menos piezas, pero sus piezas malas quedan), o si cambias una pieza tuya mala por una buena de tu rival. No conviene cambiar: si estás atacando al rey o si vas perdiendo material.' },
    ]},
    { id: 'espacio', cat: 'Estrategia', titulo: 'La ventaja de espacio', nivel: 'Intermedio', pasos: [
      { fen: 'rnbqkbnr/pp3ppp/4p3/2ppP3/3P4/5N2/PPP2PPP/RNBQKB1R b KQkq - 1 4', texto: 'El peón de e5 quita casillas al negro: su caballo no puede ir a f6 ni d6. Quien tiene más espacio maniobra con comodidad. El que tiene menos espacio no debe quedarse quieto: tiene que atacar la cadena de peones rival por la base, como hace aquí el negro con ...c5 contra d4.' },
    ]},
    { id: 'profilaxis', cat: 'Estrategia', titulo: 'Profilaxis: pensar en el plan del rival', nivel: 'Avanzado', pasos: [
      { fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N1PN2/PP1B1PPP/R2QKB1R w KQ - 0 8', texto: 'Antes de jugar tu plan, pregúntate: ¿qué quiere hacer mi rival si fuera su turno? Muchas veces la mejor jugada es la que le impide su mejor idea. Nimzowitsch y Kárpov fueron maestros de este estilo: quitarle al rival sus planes antes de que los empiece.' },
    ]},
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = LECCIONES;
  else raiz.LECCIONES = LECCIONES;
})(this);
