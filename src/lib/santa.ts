export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface RespuestaSanta {
  saludo: string;
  cuerpo: string;
  despedida: string;
  firma: string;
  sello: string;
  mensajeCompleto: string;
}

interface PlantillaSanta {
  sello: string;
  crear: (input: CartaInput) => Omit<RespuestaSanta, "sello" | "mensajeCompleto">;
}

const PLANTILLAS: PlantillaSanta[] = [
  {
    sello: "CORREO AÉREO · POLO NORTE",
    crear: ({ nombre, ciudad }) => ({
      saludo: `Querido/a ${nombre},`,
      cuerpo: `¡Jo, jo, jo! Muchas gracias por enviarme tu carta desde ${ciudad}. Esta mañana, mientras nevaba suavemente sobre el taller, los elfos me la entregaron con una gran sonrisa y la leí junto a la chimenea con una taza de chocolate caliente. Rodolfo ya está lustrando su nariz roja y preparando el trineo para cruzar el cielo rumbo a ${ciudad} en Nochebuena. Me llena de alegría leer tus palabras y saber que mantienes vivo el espíritu de la Navidad.`,
      despedida: `Sigue compartiendo tu bondad en ${ciudad} y no olvides mirar al cielo estrellado el 24 de diciembre. Con todo mi cariño navideño,`,
      firma: "Santa Claus, Polo Norte",
    }),
  },
  {
    sello: "TALLER DE LOS ELFOS · EXPRÉS",
    crear: ({ nombre, ciudad }) => ({
      saludo: `¡Hola, ${nombre}!`,
      cuerpo: `Te agradezco de corazón por tomarte el tiempo de escribirme una carta tan especial desde ${ciudad}. Apenas llegó al buzón mágico del Polo Norte, los elfos la colocaron en mi escritorio principal y comenzaron a revisar cada detalle con mucho entusiasmo. Mientras tanto, yo mismo estoy afinando las riendas del trineo junto a Rodolfo para asegurarnos de que nuestra visita a ${ciudad} esté llena de luz, esperanza y sorpresas.`,
      despedida: `Guarda esta postal como recuerdo de que en el Polo Norte siempre pensamos en ti. Un gran abrazo nevado,`,
      firma: "Santa Claus, Polo Norte",
    }),
  },
  {
    sello: "RUTA DEL TRINEO · POLO NORTE",
    crear: ({ nombre, ciudad }) => ({
      saludo: `Mi estimado/a ${nombre},`,
      cuerpo: `¡Qué alegría recibir tu carta desde ${ciudad}! Muchas gracias por compartir conmigo tus pensamientos y deseos en esta época tan mágica. Los elfos del taller aplaudieron al escuchar tu mensaje y ya marcaron ${ciudad} con una estrella dorada en nuestro mapa de vuelo. Rodolfo y los demás renos están practicando sus mejores giros con el trineo para llevar la magia de la Navidad directo hasta tu hogar.`,
      despedida: `Que la calidez de estas fiestas abrace a tu familia y a cada rincón de ${ciudad}. Siempre tuyo,`,
      firma: "Santa Claus, Polo Norte",
    }),
  },
  {
    sello: "SELLO REAL · POLO NORTE",
    crear: ({ nombre, ciudad }) => ({
      saludo: `¡Saludos mágicos, ${nombre}!`,
      cuerpo: `Muchas gracias por tu hermosa carta; llegó intacta desde ${ciudad} gracias al viento invernal y al trabajo incansable de mis elfos carteros. Leer mensajes tan sinceros hace que las campanas del trineo suenen con más fuerza que nunca. Rodolfo ya preguntó cuándo despegaremos hacia ${ciudad}, porque sabe que allí nos espera un corazón lleno de ilusión navideña.`,
      despedida: `Nunca dejes de creer en la magia de los pequeños momentos y en el poder de un buen deseo. Con cariño desde la nieve,`,
      firma: "Santa Claus, Polo Norte",
    }),
  },
  {
    sello: "POSTAL OFICIAL · TALLER DE SANTA",
    crear: ({ nombre, ciudad }) => ({
      saludo: `Apreciado/a ${nombre},`,
      cuerpo: `¡Jo, jo, jo! Gracias por escribirme esta carta tan cálida desde ${ciudad}. Aquí en el Polo Norte los elfos trabajan entre villancicos, papel de regalo y galletas recién horneadas, y tu carta iluminó toda la jornada en el taller. Esta noche volveré a revisar la ruta del trineo junto a Rodolfo para confirmar nuestra parada especial en ${ciudad}.`,
      despedida: `Te deseo unas fiestas llenas de paz, risas y recuerdos inolvidables junto a quienes más quieres. Tu amigo de siempre,`,
      firma: "Santa Claus, Polo Norte",
    }),
  },
];

/**
 * Genera la respuesta festiva de Santa a partir de los datos de la carta.
 *
 * Diseñada como función asíncrona con entrada/salida tipada para que en el futuro
 * pueda reemplazarse fácilmente por una llamada a un modelo de IA (p. ej. Gemini)
 * sin modificar el endpoint ni los componentes del frontend.
 */
export async function generarRespuesta(
  input: CartaInput
): Promise<RespuestaSanta> {
  const nombre = input.nombre.trim();
  const ciudad = input.ciudad.trim();
  const carta = input.carta.trim();

  const indice = Math.floor(Math.random() * PLANTILLAS.length);
  const plantilla = PLANTILLAS[indice];
  const contenido = plantilla.crear({ nombre, ciudad, carta });

  const mensajeCompleto = [
    contenido.saludo,
    contenido.cuerpo,
    contenido.despedida,
    contenido.firma,
  ].join("\n\n");

  return {
    ...contenido,
    sello: plantilla.sello,
    mensajeCompleto,
  };
}
