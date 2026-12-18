import { NextResponse } from "next/server";
import {
  CARTAS_COLLECTION,
  getFirestore,
  serializarTimestamp,
  type CartaReciente,
} from "@/lib/firestore";

export const dynamic = "force-dynamic";

const LIMITE_CARTAS = 20;

export async function GET() {
  try {
    const db = getFirestore();
    const snapshot = await db
      .collection(CARTAS_COLLECTION)
      .orderBy("createdAt", "desc")
      .limit(LIMITE_CARTAS)
      .get();

    const cartas: CartaReciente[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        nombre: typeof data.nombre === "string" ? data.nombre : "",
        ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
        respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
        createdAt: serializarTimestamp(data.createdAt),
      };
    });

    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("Error al consultar cartas recientes en Firestore:", error);
    return NextResponse.json(
      {
        error: "No se pudieron cargar las cartas recientes desde Firestore.",
        cartas: [],
      },
      { status: 500 }
    );
  }
}
