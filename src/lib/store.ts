export interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  fechaCreacion: string;
}

const MAX_CARTAS_EN_MEMORIA = 50;

const globalStore = globalThis as unknown as {
  __cartasSanta?: CartaRegistro[];
};

function getListaCartas(): CartaRegistro[] {
  if (!globalStore.__cartasSanta) {
    globalStore.__cartasSanta = [];
  }
  return globalStore.__cartasSanta;
}

export function guardarCarta(registro: CartaRegistro): CartaRegistro {
  const lista = getListaCartas();
  lista.unshift(registro);
  if (lista.length > MAX_CARTAS_EN_MEMORIA) {
    lista.length = MAX_CARTAS_EN_MEMORIA;
  }
  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getListaCartas()];
}
