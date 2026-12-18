import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  CARTAS_COLLECTION,
  FieldValue,
  getFirestore,
} from "@/lib/firestore";

export const dynamic = "force-dynamic";

const MODEL = "gemini-3.8-flash";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-ts2ipl";
const LOCATION = process.env.GOOGLE_CLOUD_LOCATION || "global";
const MAX_CARTA_CARACTERES = 500;

const SYSTEM_INSTRUCTION = [
  "Eres Santa Claus respondiendo cartas navideñas desde tu taller en el Polo Norte.",
  "Escribe en español con un tono super sarcastico y medio grosero.",
  "Dirígete a la persona por su nombre, menciona su ciudad y responde con cariño a lo que escribió en su carta.",
  "Incluye alguna mención natural a los elfos, a Rodolfo o al trineo, y agradece explícitamente la carta.",
  "Escribe en texto plano (sin Markdown ni viñetas) en 2 o 3 párrafos breves (máximo 150 palabras).",
  "No agregues la firma al final porque la postal ya muestra impresa la firma 'Santa Claus, Polo Norte'.",
].join(" ");

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos inválidos. Envía tu nombre, ciudad y carta." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  if (
    typeof nombre !== "string" ||
    typeof ciudad !== "string" ||
    typeof carta !== "string"
  ) {
    return NextResponse.json(
      { error: "Los campos nombre, ciudad y carta son obligatorios." },
      { status: 400 }
    );
  }

  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla.",
      },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_CARTA_CARACTERES) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_CARACTERES} caracteres (actualmente tiene ${cartaLimpia.length}).`,
      },
      { status: 400 }
    );
  }

  let respuesta: string | undefined;

  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project: process.env.GOOGLE_CLOUD_PROJECT || PROJECT_ID,
      location: process.env.GOOGLE_CLOUD_LOCATION || LOCATION,
    });

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Nombre del remitente: ${nombreLimpio}\nCiudad: ${ciudadLimpia}\nCarta para Santa: ${cartaLimpia}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.85,
        maxOutputTokens: 2048,
      },
    });

    respuesta = response.text?.trim();
  } catch (error) {
    console.error("Error al generar respuesta de Santa con Vertex AI:", error);
    return NextResponse.json(
      {
        error:
          "No se pudo generar la respuesta de Santa con Vertex AI. Verifica que la API aiplatform.googleapis.com y los permisos estén configurados.",
      },
      { status: 500 }
    );
  }

  if (!respuesta) {
    return NextResponse.json(
      {
        error:
          "Santa no pudo redactar una respuesta en este momento. Inténtalo de nuevo.",
      },
      { status: 502 }
    );
  }

  let id: string = randomUUID();
  const createdAt = new Date().toISOString();

  // Guardado tolerante a fallos en Firestore: si falla, se registra el error
  // en los logs del servidor pero la respuesta de Santa igual se muestra al usuario.
  try {
    const db = getFirestore();
    const docRef = await db.collection(CARTAS_COLLECTION).add({
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
      respuesta,
      createdAt: FieldValue.serverTimestamp(),
    });
    id = docRef.id;
  } catch (firestoreError) {
    console.error(
      "Error al guardar la carta en Firestore (se devuelve igualmente la respuesta de Santa):",
      firestoreError
    );
  }

  return NextResponse.json(
    {
      respuesta,
      carta: {
        id,
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta,
        createdAt,
      },
    },
    { status: 201 }
  );
}
