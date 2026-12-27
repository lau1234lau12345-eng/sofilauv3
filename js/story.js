/* =====================================================================
   HISTORIA — acá podés cambiar textos sin tocar el resto del juego.

   Caras:  'sonrisa' | 'risa' | 'sorpresa' | 'sonrojo'
   Pasos:
     sofi(cara, texto)        diálogo de Sofi
     lau(cara, texto)         diálogo de Lau
     piensaSofi / piensaLau   pensamiento (cursiva y borde punteado)
     dmSofi / dmLau           mensaje privado
     narra(texto)             narración
     cartel(texto)            placa grande en el centro
     accion(botón, veces)     Sofi tiene que tocar un botón
     pausa(quién, cara)       micro-pausa con cambio de cara
   ===================================================================== */

// Si querés dejarle una carta al final, escribila entre las comillas.
// Ejemplo: const CARTA_FINAL = "Sofi:\n\nGracias por este año...\n\nLau";
const CARTA_FINAL = "";

const sofi = (cara, texto) => ({ tipo: 'dice', quien: 'sofi', cara, texto });
const lau = (cara, texto) => ({ tipo: 'dice', quien: 'lau', cara, texto });
const piensaSofi = (cara, texto) => ({ tipo: 'dice', quien: 'sofi', cara, texto, modo: 'piensa' });
const piensaLau = (cara, texto) => ({ tipo: 'dice', quien: 'lau', cara, texto, modo: 'piensa' });
const dmSofi = (cara, texto) => ({ tipo: 'dice', quien: 'sofi', cara, texto, modo: 'dm' });
const dmLau = (cara, texto) => ({ tipo: 'dice', quien: 'lau', cara, texto, modo: 'dm' });
const ambos = (texto) => ({ tipo: 'ambos', texto });
const narra = (texto, caraSofi, caraLau) => ({ tipo: 'narra', texto, caraSofi, caraLau });
const cartel = (texto) => ({ tipo: 'cartel', texto });
const accion = (boton, veces = 1) => ({ tipo: 'accion', boton, veces });
const pausa = (quien, cara) => ({ tipo: 'pausa', quien, cara });

const MESES = [
  { nombre: 'Enero', titulo: 'El primer empujón', pelo: 'rulos', icono: '🎂', escenas: [
    { fondo: '01-cumple', lugar: 'Instagram → chat privado', pasos: [
      piensaLau('sorpresa', 'Che… ¿le mando feliz cumpleaños? Dale, no seas colgado.'),
      accion('Mandar el saludo 📩'),
      dmLau('sonrisa', '¡Feliz cumple, Sofi! Que tengas un gran día.'),
      dmSofi('risa', '¡Gracias, Lau! ❤️❤️'),
    ]},
  ]},

  { nombre: 'Febrero', titulo: 'Silencio de radio', pelo: 'rulos', icono: '🌵', escenas: [
    { fondo: '02-febrero', lugar: 'Cada uno en la suya', soloImagen: true, pasos: [] },
    { desierto: true, lugar: 'Calle vacía', pasos: [] },
  ]},

  { nombre: 'Marzo', titulo: 'Vuelta a la cursada y el 20', pelo: 'rulos', icono: '🌧️', escenas: [
    { fondo: '03-patadita', lugar: '20 de marzo — parada del colectivo', lluvia: true, pasos: [
      narra('Arrancó la cursada y ni se cruzaban… hasta que llegó el 20, bajo la lluvia.'),
      accion('Darle una patadita en joda 🦵'),
      sofi('risa', '¡Eh, dormido! ¿Seguís vivo o ya te descongelaste?'),
      lau('risa', 'Jajaja, pará un poco, que me vas a tirar. Buen día, che.'),
    ]},
    { fondo: '03-bondi', lugar: 'Arriba del bondi', pasos: [
      sofi('sonrisa', 'Para mí no hay con qué darle a las papas fritas, igual el puré también va.'),
      lau('sonrisa', 'Coincido, pero el puré instantáneo no me puede… lo siento.'),
      sofi('risa', 'Bueno, al menos ahí estamos de acuerdo. Lo que sí no me banco es el huevo.'),
      pausa('lau', 'sorpresa'),
      lau('sorpresa', '¿¡Cómo no te va a gustar el huevooo!?'),
      sofi('sonrojo', 'Es que tiene una textura re rara, perdoname.'),
      ambos('[Se ríen juntos.]'),
    ]},
  ]},

  { nombre: 'Abril', titulo: 'Auriculares y perfume', pelo: 'lisa', icono: '🎧', escenas: [
    { fondo: '04-auriculares', lugar: 'Asientos juntos en el colectivo', pasos: [
      sofi('sonrisa', 'Che, ¿no te molesta si me pongo los auriculares?'),
      lau('sonrisa', 'No te preocupes, yo también soy un poco autista.'),
      pausa('sofi', 'sorpresa'),
      piensaSofi('sorpresa', '¡¿ME ACABA DE DECIR AUTISTA?!'),
    ]},
    { fondo: '04-perfume', lugar: 'En el aula', pasos: [
      narra('Lau entra al aula, saluda a Sofi… y se pone colorado.', 'sonrisa', 'sonrojo'),
      sofi('sonrisa', 'Qué rico perfume que tenés.'),
      lau('sonrojo', 'Eh… gracias, posta.'),
    ]},
  ]},

  { nombre: 'Mayo', titulo: 'WhatsApp, panchos y el 18', pelo: 'lisa', icono: '🌭', escenas: [
    { fondo: '05-whatsapp', lugar: 'Cada uno en su pieza', pasos: [
      cartel('“Y después de 84 años… se empezaron a hablar por WhatsApp.”'),
      piensaLau('risa', 'Un pancho… (“Hotdog”)'),
      piensaSofi('sonrojo', 'Me tira la idea y ni me invita.'),
      narra('Igual quedaron en algo: después de rendir, comen juntos.', 'sonrisa', 'sonrisa'),
    ]},
    { fondo: '05-tequenos', lugar: '18 de mayo — Valoración Aduanera', pasos: [
      sofi('sonrisa', 'Dale, salí tranqui que te espero acá.'),
      narra('Dos horas después…'),
      lau('sonrojo', 'Aprobé… perdón por tardar dos horas, pensé que no salía más.'),
      sofi('risa', 'Ya fue, pedí tequeños para bancar la espera.'),
    ]},
  ]},

  { nombre: 'Junio', titulo: 'Parque, Casa Chinchín y el 30', pelo: 'lisa', icono: '💋', escenas: [
    { fondo: '06-brownies', lugar: 'Mate y brownies en el parque', pasos: [
      cartel('“Primera vez que Lau prueba los dotes culinarios de Sofi.”'),
      lau('sonrisa', 'Sabiendo que la semana que viene te ponen los brackets, quiero que vayamos a merendar para que me muestres por qué lo disfrutás tanto.'),
      piensaSofi('risa', 'Por fin me lo dice… ¡SÍIII!'),
    ]},
    { fondo: '06-chinchin', lugar: '20 de junio — Casa Chinchín', pasos: [
      narra('Café frío, medialuna con J&Q y un sándwich. La última merienda antes de los brackets.', 'risa', 'sonrisa'),
    ]},
    { fondo: '06-beso', lugar: '30 de junio', pasos: [
      narra('Lau, nervioso, pensando en darle un beso…', 'sonrisa', 'sonrojo'),
      accion('Sacar 2 Bon o Bon 🍫'),
      pausa('sofi', 'sorpresa'),
      sofi('sorpresa', 'No te voy a comer el culo, Lautaro.'),
      pausa('lau', 'sorpresa'),
      lau('sorpresa', '¡No, no, no, no fue a propósito!'),
      accion('Darse vuelta y acercarse 💕'),
      narra('Sofi se da vuelta, se acerca y le da un beso.', 'sonrojo', 'sonrojo'),
    ]},
  ]},

  { nombre: 'Julio', titulo: 'Arcane y la yerbera', pelo: 'lisa', icono: '🐧', escenas: [
    { fondo: '07-escondete', lugar: 'Living, mirando Arcane', pasos: [
      narra('Estaban mirando Arcane cuando se abre la puerta…', 'sorpresa', 'sorpresa'),
      accion('“¡Escondete en el armario!” 🚪'),
      narra('Lau se mete en el armario… y hace un ruido tremendo.', 'sorpresa', 'sorpresa'),
      sofi('risa', 'Te dije que seas discreto, ¿cómo vas a hacer tanto ruido?'),
    ]},
    { fondo: '07-yerbera', lugar: 'Bajo un árbol grande', pasos: [
      accion('Entregar el regalo 🎁'),
      narra('Sofi le entrega la yerbera hecha a mano, en lata, con un pingüino pintado.', 'risa', 'sorpresa'),
      narra('Lau queda en shock sin poder creerlo. Sofi sonríe de oreja a oreja.', 'risa', 'sorpresa'),
    ]},
  ]},

  { nombre: 'Agosto', titulo: 'Amigos y mudanza', pelo: 'rulos', icono: '📦', escenas: [
    { fondo: '08-amigos', lugar: 'Día de campo', pasos: [
      narra('Sofi le presenta a todos sus amigos.', 'risa', 'sonrisa'),
      accion('Sacar la foto 📸'),
      narra('¡Foto! Todos sonrientes.', 'risa', 'risa'),
    ]},
    { fondo: '08-mudanza', lugar: 'La mudanza de Sofi', pasos: [
      narra('Sofi se muda, y Lau ayuda con las cosas… visiblemente enfermo.', 'sorpresa', 'sonrojo'),
    ]},
  ]},

  { nombre: 'Septiembre', titulo: 'El 17 y la declaración', pelo: 'rulos', icono: '💍', escenas: [
    { fondo: '09-panchos', lugar: '17 de septiembre', pasos: [
      narra('Golosinas, una carta, un pancho y helado…', 'risa', 'sonrisa'),
      narra('…y a Lau se le cae el helado.', 'sorpresa', 'sorpresa'),
      sofi('risa', '¡Pero qué choto que sos!'),
    ]},
    { fondo: '09-novia', lugar: 'El momento', pasos: [
      narra('Lau intenta decirle algo…', 'sonrisa', 'sonrojo'),
      accion('Abrazo 🤗', 4),
      lau('sonrojo', 'Te amo.'),
      pausa('sofi', 'sonrojo'),
      lau('sorpresa', '¿Querés ser mi novia?'),
      accion('Responder 💗'),
      sofi('sonrisa', 'No…'),
      pausa('lau', 'sorpresa'),
      sofi('risa', '…mentira, ¡SÍ!'),
      { tipo: 'corazones' },
    ]},
  ]},

  { nombre: 'Octubre', titulo: 'Disfraces y el primer mes', pelo: 'rulos', icono: '🌻', escenas: [
    { fondo: '10-disfraces', lugar: 'Cumple de disfraces', pasos: [
      narra('Lau de doctor cirujano (bata azul) y Sofi de paciente recién operada.', 'risa', 'risa'),
    ]},
    { fondo: '10-lirios', lugar: '17 de octubre — primer mes', pasos: [
      accion('Recibir los lirios 💐'),
      narra('Lau llega con lirios y Sofi salta de alegría.', 'risa', 'sonrisa'),
      narra('Ella le regala una billetera, una remera, barritas Kinder y un alfajor.', 'sonrisa', 'risa'),
      narra('A la tarde, él le regala una caja de sus alfajores favoritos y una carta.', 'sonrojo', 'sonrisa'),
    ]},
    { fondo: '10-halloween', lugar: '31 de octubre — Halloween', pasos: [
      narra('Disfraz en conjunto de Plants vs. Zombies: zombi con balde y girasol.', 'risa', 'risa'),
    ]},
  ]},

  { nombre: 'Noviembre', titulo: 'Dos meses', pelo: 'rulos', icono: '⚽', escenas: [
    { fondo: '11-river', lugar: '17 de noviembre', pasos: [
      accion('Abrir los regalos 🎁'),
      narra('¡2 meses! Sofi le regala a Lau la camiseta de River y Lau le regala una carta.', 'risa', 'sorpresa'),
      narra('Y a festejar yendo por un café.', 'sonrisa', 'risa'),
    ]},
  ]},

  { nombre: 'Diciembre', titulo: 'Cierre a todo trapo', pelo: 'rulos', icono: '🎄', escenas: [
    { fondo: '12-contrato', lugar: '1 de diciembre', pasos: [
      narra('Festejo doble: Lau firma su contrato laboral…', 'risa', 'risa'),
      narra('…¡y Sofi se recibe de Técnica en Comercio Internacional!', 'risa', 'risa'),
      { tipo: 'corazones' },
    ]},
    { fondo: '12-cookies', lugar: '17 de diciembre — 3 meses', pasos: [
      narra('Sofi le regala un Lego de Sanji (One Piece) y Lau, gomitas y una carta.', 'sonrisa', 'risa'),
      narra('Arranca el emprendimiento de cookies estilo New York (con café y exprimido) y el trabajo de Lau.', 'risa', 'sonrisa'),
    ]},
    { fondo: '12-navidad', lugar: '25 de diciembre — Navidad', pasos: [
      accion('Abrir los regalos 🎄'),
      narra('Un perfume para Lau. Un collar y un osito cocinero para Sofi.', 'risa', 'risa'),
    ]},
    { fondo: '12-final', lugar: '', soloImagen: true, final: true, pasos: [] },
  ]},
];
