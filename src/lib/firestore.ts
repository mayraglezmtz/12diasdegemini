import { FieldValue, Firestore, type Timestamp } from "@google-cloud/firestore";

export const CARTAS_COLLECTION = "cartas";

export interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
}

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-ts2ipl";

const globalFirestore = globalThis as unknown as {
  __firestoreClient?: Firestore;
};

/**
 * Cliente de Cloud Firestore exclusivo del servidor autenticado con ADC
 * (Application Default Credentials), sin API keys ni archivos JSON.
 */
export function getFirestore(): Firestore {
  if (!globalFirestore.__firestoreClient) {
    globalFirestore.__firestoreClient = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT || PROJECT_ID,
    });
  }
  return globalFirestore.__firestoreClient;
}

export function serializarTimestamp(valor: unknown): string | null {
  if (!valor) return null;
  if (typeof valor === "string") return valor;
  if (valor instanceof Date) return valor.toISOString();
  if (
    typeof valor === "object" &&
    "toDate" in valor &&
    typeof (valor as Timestamp).toDate === "function"
  ) {
    return (valor as Timestamp).toDate().toISOString();
  }
  return null;
}

export { FieldValue };
