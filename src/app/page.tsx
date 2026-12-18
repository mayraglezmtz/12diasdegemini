"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Clock,
  Mail,
  MapPin,
  RefreshCw,
  Send,
  Snowflake,
  Sparkles,
  Stamp,
  User,
} from "lucide-react";

interface CartaPostal {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
  carta?: string;
}

const MAX_CARTA_CARACTERES = 500;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "Salud y paz",
    texto:
      "Querido Santa, este año deseo salud, paz y muchos momentos felices junto a mi familia y amigos.",
  },
  {
    etiqueta: "Me porté muy bien",
    texto:
      "Hola Santa, este año me esforcé muchísimo, ayudé en casa y compartí alegría con quienes me rodean.",
  },
  {
    etiqueta: "Regalo sorpresa",
    texto:
      "Me encantaría recibir una sorpresa especial bajo el árbol y enviarles galletas calientitas a ti y a Rodolfo.",
  },
  {
    etiqueta: "Gracias por la magia",
    texto:
      "Solo quería darte las gracias por llenar de ilusión y magia cada diciembre junto a tus elfos.",
  },
];

type TabActiva = "postal" | "recientes";

function formatearFecha(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("es-MX", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);

  const [postalActiva, setPostalActiva] = useState<CartaPostal | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaPostal[]>([]);

  const cargarCartasRecientes = useCallback(async () => {
    setCargandoRecientes(true);
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaPostal[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial para no bloquear el formulario
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  const aplicarSugerencia = (textoSugerencia: string) => {
    setErrorFormulario(null);
    setCarta((prev) => {
      const actual = prev.trim();
      if (!actual) return textoSugerencia.slice(0, MAX_CARTA_CARACTERES);
      if (actual.includes(textoSugerencia)) return prev;
      const combinado = `${actual} ${textoSugerencia}`;
      if (combinado.length <= MAX_CARTA_CARACTERES) {
        return combinado;
      }
      return textoSugerencia.slice(0, MAX_CARTA_CARACTERES);
    });
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorFormulario(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setErrorFormulario(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_CARACTERES) {
      setErrorFormulario(
        `Tu carta no puede superar los ${MAX_CARTA_CARACTERES} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const inicio = Date.now();
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaPostal;
        error?: string;
      };

      // Pausa breve para mostrar el estado de entrega de los elfos con fluidez
      const transcurrido = Date.now() - inicio;
      if (transcurrido < 650) {
        await new Promise((resolve) => setTimeout(resolve, 650 - transcurrido));
      }

      if (!res.ok || !data.respuesta) {
        setErrorFormulario(
          data.error ?? "No pudimos enviar tu carta. Inténtalo de nuevo."
        );
        return;
      }

      const registroRecibido: CartaPostal = data.carta ?? {
        id: `${Date.now()}`,
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta: data.respuesta,
        createdAt: new Date().toISOString(),
      };

      setPostalActiva(registroRecibido);
      setCartasRecientes((prev) => [
        registroRecibido,
        ...prev.filter((item) => item.id !== registroRecibido.id),
      ]);
      setCarta("");
      void cargarCartasRecientes();
    } catch {
      setErrorFormulario(
        "Hubo un problema de conexión con el Polo Norte. Inténtalo nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  };

  const caracteresRestantes = MAX_CARTA_CARACTERES - carta.length;

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Encabezado festivo */}
        <header className="mb-8 text-center sm:mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#b88a30]/60 bg-[#fbf4e4]/90 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#6e1118] uppercase shadow-xs">
            <Snowflake className="h-3.5 w-3.5 text-[#123b2b]" aria-hidden="true" />
            <span>Servicio Postal del Polo Norte</span>
            <Sparkles className="h-3.5 w-3.5 text-[#b88a30]" aria-hidden="true" />
          </div>

          <h1 className="font-serif-festiva text-3xl font-bold tracking-tight text-[#241710] sm:text-5xl">
            La Correspondencia de Santa
          </h1>

          <div
            className="mx-auto mt-3 flex items-center justify-center gap-3"
            aria-hidden="true"
          >
            <span className="h-px w-14 bg-[#b88a30]/70" />
            <span className="h-2 w-2 rotate-45 bg-[#6e1118]" />
            <span className="h-px w-14 bg-[#b88a30]/70" />
          </div>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#4f3d2f] sm:text-base">
            Escribe tu carta navideña y envíala directamente al taller del Polo
            Norte. Los elfos se encargarán de entregarla y traerte una postal
            especial firmada por Santa Claus.
          </p>
        </header>

        {/* Contenido principal en dos paneles */}
        <main className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* PANEL IZQUIERDO: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="superficie-pergamino overflow-hidden rounded-2xl border border-[#cbb382] lg:col-span-5"
          >
            <div className="borde-postal h-2.5 w-full" aria-hidden="true" />

            <div className="p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#b88a30]/50 bg-[#6e1118] text-[#fbf4e4] shadow-xs">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="titulo-formulario"
                    className="font-serif-festiva text-xl font-bold text-[#241710] sm:text-2xl"
                  >
                    Escribe tu carta
                  </h2>
                  <p className="text-xs text-[#4f3d2f] sm:text-sm">
                    Completa tus datos para recibir tu postal personalizada.
                  </p>
                </div>
              </div>

              <form onSubmit={manejarEnvio} className="space-y-4" noValidate>
                {/* Campo: Tu nombre */}
                <div>
                  <label
                    htmlFor="nombre"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#241710]"
                  >
                    <User className="h-4 w-4 text-[#6e1118]" aria-hidden="true" />
                    Tu nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    maxLength={80}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Sofía Martínez"
                    disabled={enviando}
                    className="w-full rounded-xl border border-[#cbb382] bg-[#fffaf0] px-4 py-2.5 text-base text-[#241710] placeholder:text-[#7c6957] transition focus:border-[#6e1118] focus:ring-2 focus:ring-[#6e1118]/20 focus:outline-none disabled:opacity-60 sm:text-sm"
                  />
                </div>

                {/* Campo: Tu ciudad */}
                <div>
                  <label
                    htmlFor="ciudad"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#241710]"
                  >
                    <MapPin
                      className="h-4 w-4 text-[#123b2b]"
                      aria-hidden="true"
                    />
                    Tu ciudad
                  </label>
                  <input
                    id="ciudad"
                    name="ciudad"
                    type="text"
                    required
                    maxLength={80}
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    placeholder="Ej. Guadalajara"
                    disabled={enviando}
                    className="w-full rounded-xl border border-[#cbb382] bg-[#fffaf0] px-4 py-2.5 text-base text-[#241710] placeholder:text-[#7c6957] transition focus:border-[#123b2b] focus:ring-2 focus:ring-[#123b2b]/20 focus:outline-none disabled:opacity-60 sm:text-sm"
                  />
                </div>

                {/* Chips de sugerencias rápidas */}
                <div>
                  <p className="mb-2 text-xs font-semibold tracking-wide text-[#7a5612] uppercase">
                    Sugerencias rápidas para tu carta
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                      <button
                        key={sugerencia.etiqueta}
                        type="button"
                        disabled={enviando}
                        onClick={() => aplicarSugerencia(sugerencia.texto)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#b88a30]/60 bg-[#f4e8cd] px-3 py-1.5 text-xs font-medium text-[#241710] transition hover:border-[#6e1118] hover:bg-[#6e1118] hover:text-[#fbf4e4] focus:ring-2 focus:ring-[#6e1118]/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Sparkles
                          className="h-3 w-3 text-[#b88a30]"
                          aria-hidden="true"
                        />
                        {sugerencia.etiqueta}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Campo: Tu carta para Santa */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="carta"
                      className="text-sm font-semibold text-[#241710]"
                    >
                      Tu carta para Santa
                    </label>
                    <span
                      className={`text-xs font-semibold ${
                        caracteresRestantes <= 50
                          ? "text-[#6e1118]"
                          : "text-[#4f3d2f]"
                      }`}
                    >
                      {carta.length} / {MAX_CARTA_CARACTERES}
                    </span>
                  </div>
                  <textarea
                    id="carta"
                    name="carta"
                    rows={5}
                    required
                    maxLength={MAX_CARTA_CARACTERES}
                    value={carta}
                    onChange={(e) => setCarta(e.target.value)}
                    placeholder="Cuéntale a Santa cómo te fue este año, tus deseos para estas fiestas o un saludo para Rodolfo y los elfos..."
                    disabled={enviando}
                    className="w-full resize-none rounded-xl border border-[#cbb382] bg-[#fffaf0] px-4 py-3 text-base leading-relaxed text-[#241710] placeholder:text-[#7c6957] transition focus:border-[#6e1118] focus:ring-2 focus:ring-[#6e1118]/20 focus:outline-none disabled:opacity-60 sm:text-sm"
                  />
                </div>

                {/* Mensaje de error */}
                {errorFormulario && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#6e1118]/40 bg-[#6e1118]/10 px-4 py-3 text-sm font-medium text-[#510b11]"
                  >
                    {errorFormulario}
                  </div>
                )}

                {/* Botón de envío */}
                <button
                  type="submit"
                  disabled={enviando}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#b88a30]/70 bg-[#6e1118] px-5 py-3.5 text-sm font-semibold text-[#fbf4e4] shadow-sm transition hover:bg-[#510b11] focus:ring-2 focus:ring-[#6e1118] focus:ring-offset-2 focus:ring-offset-[#fbf4e4] focus:outline-none disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                >
                  <Send className="h-4 w-4 text-[#e3be68]" aria-hidden="true" />
                  <span>
                    {enviando
                      ? "Enviando al Polo Norte..."
                      : "Enviar carta al Polo Norte"}
                  </span>
                </button>
              </form>
            </div>
          </section>

          {/* PANEL DERECHO: Buzón postal navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="superficie-pergamino overflow-hidden rounded-2xl border border-[#cbb382] lg:col-span-7"
          >
            {/* Cabecera del buzón con pestañas */}
            <div className="border-b border-[#cbb382] bg-[#123b2b] px-4 pt-4 text-[#fbf4e4] sm:px-6">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Stamp
                    className="h-5 w-5 text-[#e3be68]"
                    aria-hidden="true"
                  />
                  <h2 className="font-serif-festiva text-lg font-bold text-[#fbf4e4] sm:text-xl">
                    Buzón Postal Navideño
                  </h2>
                </div>
                <span className="rounded-full border border-[#e3be68]/50 bg-[#0c291e] px-2.5 py-1 text-xs font-semibold text-[#f3d997]">
                  Polo Norte · 90° N
                </span>
              </div>

              <div role="tablist" className="flex gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`cursor-pointer rounded-t-xl border-x border-t px-4 py-2.5 text-sm font-semibold transition ${
                    tabActiva === "postal"
                      ? "border-[#cbb382] bg-[#fbf4e4] text-[#6e1118]"
                      : "border-transparent bg-[#0c291e]/55 text-[#e9dec4] hover:bg-[#0c291e] hover:text-white"
                  }`}
                >
                  Postal de Santa
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-t-xl border-x border-t px-4 py-2.5 text-sm font-semibold transition ${
                    tabActiva === "recientes"
                      ? "border-[#cbb382] bg-[#fbf4e4] text-[#123b2b]"
                      : "border-transparent bg-[#0c291e]/55 text-[#e9dec4] hover:bg-[#0c291e] hover:text-white"
                  }`}
                >
                  <span>Cartas recientes</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      tabActiva === "recientes"
                        ? "bg-[#123b2b] text-[#fbf4e4]"
                        : "bg-[#e3be68]/25 text-[#f3d997]"
                    }`}
                  >
                    {cartasRecientes.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Contenido de las pestañas */}
            <div className="p-5 sm:p-7">
              {tabActiva === "postal" ? (
                enviando ? (
                  /* Estado de carga festivo */
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#b88a30]/70 bg-[#f4e8cd]/70 px-6 py-12 text-center"
                  >
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#b88a30]/50 bg-[#6e1118]/12 text-[#6e1118]">
                      <Snowflake
                        className="h-8 w-8 animate-spin"
                        style={{ animationDuration: "3s" }}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="font-serif-festiva text-xl font-bold text-[#241710] sm:text-2xl">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-md text-sm text-[#4f3d2f]">
                      Tu sobre está cruzando el cielo nevado rumbo al taller del
                      Polo Norte. En unos instantes llegará la respuesta de
                      Santa.
                    </p>
                    <div className="mt-6 h-2 w-48 overflow-hidden rounded-full bg-[#dfd0ae]">
                      <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#6e1118] via-[#b88a30] to-[#123b2b]" />
                    </div>
                  </div>
                ) : postalActiva ? (
                  /* Postal real de respuesta de Santa con borde tipo sello postal */
                  <article className="borde-sello-postal">
                    <div className="border-2 border-[#b88a30]/75 bg-[#fcf6e8] p-5 sm:p-7">
                      {/* Encabezado de la postal con matasellos y estampilla */}
                      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#b88a30]/75 pb-4">
                        <div>
                          <p className="text-[11px] font-bold tracking-[0.2em] text-[#123b2b] uppercase">
                            POSTAL OFICIAL · CORREO AÉREO DEL POLO NORTE
                          </p>
                          <p className="mt-1.5 text-sm font-semibold text-[#241710]">
                            Para:{" "}
                            <span className="text-[#6e1118]">
                              {postalActiva.nombre}
                            </span>
                          </p>
                          <p className="text-xs text-[#4f3d2f]">
                            Destino: {postalActiva.ciudad}
                            {postalActiva.createdAt
                              ? ` · ${formatearFecha(postalActiva.createdAt)}`
                              : ""}
                          </p>
                        </div>

                        {/* Matasellos circular + Estampilla navideña */}
                        <div className="flex items-center gap-3">
                          <div
                            aria-hidden="true"
                            className="hidden h-14 w-14 -rotate-12 flex-col items-center justify-center rounded-full border-2 border-[#6e1118]/45 text-center text-[8px] font-bold leading-tight tracking-wider text-[#6e1118]/75 uppercase sm:flex"
                          >
                            <span>Polo</span>
                            <span className="my-0.5 h-px w-8 bg-[#6e1118]/45" />
                            <span>Norte</span>
                          </div>

                          <div className="estampilla-perforada flex flex-col items-center justify-center bg-[#6e1118] px-3 py-2 text-center text-[#fbf4e4]">
                            <Snowflake
                              className="h-5 w-5 text-[#e3be68]"
                              aria-hidden="true"
                            />
                            <span className="mt-1 text-[10px] font-bold tracking-wider text-[#fbf4e4] uppercase">
                              Polo Norte
                            </span>
                            <span className="text-[9px] tracking-wide text-[#f3d997]">
                              Correo Real
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Cuerpo de la postal con tipografía manuscrita y renglones */}
                      <div className="papel-renglones py-1 text-[#241710]">
                        <p className="font-manuscrita whitespace-pre-line text-xl font-medium leading-8 text-[#241710] sm:text-2xl sm:leading-8">
                          {postalActiva.respuesta}
                        </p>
                      </div>

                      {/* Firma caligráfica de Santa */}
                      <div className="mt-6 flex flex-col items-end border-t border-[#cbb382] pt-4 text-right">
                        <p className="font-firma text-3xl font-bold text-[#123b2b] sm:text-4xl">
                          Santa Claus, Polo Norte
                        </p>
                        <span className="mt-1 text-[11px] font-semibold tracking-widest text-[#7a5612] uppercase">
                          Taller Oficial · 90° N
                        </span>
                      </div>

                      {/* Resumen de la carta enviada (cuando está disponible) */}
                      {postalActiva.carta && (
                        <div className="mt-5 rounded-lg border border-[#cbb382] bg-[#f4e8cd]/80 p-4">
                          <p className="mb-1 text-xs font-semibold tracking-wide text-[#7a5612] uppercase">
                            Tu carta recibida en el taller
                          </p>
                          <p className="text-sm leading-relaxed text-[#241710]">
                            “{postalActiva.carta}”
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                ) : (
                  /* Estado vacío inicial */
                  <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#b88a30]/75 bg-[#f4e8cd]/65 px-6 py-12 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#b88a30]/60 bg-[#123b2b] text-[#e3be68]">
                      <Mail className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif-festiva text-xl font-bold text-[#241710]">
                      Tu postal de Santa aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4f3d2f]">
                      Completa el formulario de la izquierda y presiona{" "}
                      <strong className="font-semibold text-[#6e1118]">
                        “Enviar carta al Polo Norte”
                      </strong>{" "}
                      para recibir una postal navideña personalizada.
                    </p>
                  </div>
                )
              ) : (
                /* Pestaña: Cartas recientes */
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <p className="text-sm text-[#4f3d2f]">
                      Últimas 20 postales respondidas por Santa en el Polo Norte.
                    </p>
                    <button
                      type="button"
                      onClick={() => void cargarCartasRecientes()}
                      disabled={cargandoRecientes}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#b88a30]/70 bg-[#f4e8cd] px-3 py-1.5 text-xs font-semibold text-[#241710] transition hover:border-[#123b2b] hover:bg-[#123b2b] hover:text-[#fbf4e4] disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${
                          cargandoRecientes ? "animate-spin" : ""
                        }`}
                        aria-hidden="true"
                      />
                      Actualizar
                    </button>
                  </div>

                  {cargandoRecientes && cartasRecientes.length === 0 ? (
                    <div className="flex min-h-[280px] items-center justify-center text-sm text-[#4f3d2f]">
                      Cargando correspondencia reciente...
                    </div>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#b88a30]/75 bg-[#f4e8cd]/65 px-6 py-10 text-center">
                      <p className="font-serif-festiva text-lg font-bold text-[#241710]">
                        Aún no hay cartas en el buzón
                      </p>
                      <p className="mt-1.5 max-w-sm text-sm text-[#4f3d2f]">
                        ¡Sé la primera persona en enviar su carta navideña al
                        Polo Norte!
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {cartasRecientes.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#cbb382] bg-[#f4e8cd]/70 p-4 transition hover:border-[#b88a30] hover:bg-[#f4e8cd]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[#241710]">
                                {item.nombre}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#123b2b] px-2.5 py-0.5 text-xs font-medium text-[#fbf4e4]">
                                <MapPin
                                  className="h-3 w-3 text-[#e3be68]"
                                  aria-hidden="true"
                                />
                                {item.ciudad}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs text-[#4f3d2f]">
                              <Clock
                                className="h-3 w-3 text-[#7a5612]"
                                aria-hidden="true"
                              />
                              {formatearFecha(item.createdAt)}
                            </span>
                          </div>

                          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#241710]">
                            “{item.respuesta}”
                          </p>

                          <div className="mt-3 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                setPostalActiva(item);
                                setTabActiva("postal");
                              }}
                              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#6e1118] transition hover:text-[#510b11] hover:underline"
                            >
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                              Ver postal de Santa
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        </main>

        {/* Pie de página */}
        <footer className="mt-10 text-center text-xs font-medium text-[#4f3d2f]">
          <p>
            Hecho con espíritu navideño para el Servicio Postal del Polo Norte ·
            Listo para Google Cloud Run
          </p>
        </footer>
      </div>
    </div>
  );
}
