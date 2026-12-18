# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir una carta dirigida a Santa Claus, enviarla al "Polo Norte" y recibir de inmediato una respuesta cálida y personalizada en formato de postal, además de consultar las cartas enviadas recientemente en la sesión del servidor.

El proyecto está diseñado desde el inicio con una arquitectura limpia y modular, listo para ejecutarse en contenedores y desplegarse en **Google Cloud Run**, y preparado para evolucionar fácilmente hacia respuestas generadas por IA y persistencia permanente.

---

## 2. Stack técnico

- **Framework:** Next.js 15 (App Router) con salida `standalone`
- **Lenguaje:** TypeScript (modo estricto)
- **Interfaz y estilos:** React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), `lucide-react` y Google Fonts (`Playfair Display`, `Plus Jakarta Sans`, `Caveat` y `Dancing Script`)
- **Runtime:** Node.js 22
- **Contenedorización y despliegue:** Docker (imagen multi-etapa basada en `node:22-alpine`) configurado para Google Cloud Run en `0.0.0.0:8080`

---

## 3. Funcionalidades

### Diseño visual y ambientación
- **Paleta navideña clásica de alto contraste:** rojo oscuro (`#6E1118` / `#510B11`), verde pino (`#123B2B` / `#0C291E`) y dorado antiguo (`#B88A30` / `#7A5612` para texto accesible), con tinta sepia oscura (`#241710` y `#4F3D2F`) sobre un fondo que emula **papel de carta antiguo** (`.fondo-papel-antiguo`) y tarjetas tipo pergamino (`.superficie-pergamino`).
- **Nieve sutil en el fondo (`src/components/NieveFondo.tsx`):** animación en CSS puro acelerada por GPU (`transform: translate3d`), ubicada detrás del contenido (`z-0` frente a `z-10` con `pointer-events-none`) para no afectar la legibilidad ni la interacción; renderiza 12 copos en celular y 24 en escritorio, y se desactiva automáticamente con `prefers-reduced-motion: reduce`.

### Formulario de envío (Panel izquierdo)
- Incluye tres campos obligatorios con validación en cliente y servidor:
  - **Tu nombre**
  - **Tu ciudad**
  - **Tu carta para Santa** (con contador dinámico y límite máximo de **500 caracteres**)
- **Chips de sugerencias rápidas** para insertar o complementar ideas navideñas con un solo clic (*Salud y paz*, *Me porté muy bien*, *Regalo sorpresa*, *Gracias por la magia*).
- Botón **"Enviar carta al Polo Norte"** que deshabilita envíos duplicados y muestra mensajes de error claros en caso de datos incompletos o fallos de red.

### Postal de Santa (Panel derecho — pestaña *"Postal de Santa"*)
- Durante el envío muestra el estado de carga animado: **"Los elfos están entregando tu carta..."**.
- Al completarse la solicitud `POST /api/carta`, despliega la respuesta de Santa con apariencia de **postal real**:
  - **Borde tipo sello postal** con perforaciones semicirculares en los cuatro lados (`.borde-sello-postal`) combinando rojo oscuro, verde pino y dorado.
  - Encabezado con sello oficial, destinatario, ciudad, fecha, **matasellos circular** (*Polo Norte*) y **estampilla perforada** (`.estampilla-perforada`).
  - Mensaje cálido que menciona a los elfos, a Rodolfo y al trineo, escrito con **tipografía manuscrita** (`Caveat`) sobre renglones sutiles de carta antigua (`.papel-renglones`).
  - Firma caligráfica (`Dancing Script`): **"Santa Claus, Polo Norte"**.
  - Resumen de la carta enviada por el usuario.

### Cartas recientes (Panel derecho — pestaña *"Cartas recientes"*)
- Consulta el endpoint `GET /api/carta` al cargar la página y ofrece un botón manual de **Actualizar**.
- Muestra el contador de cartas almacenadas en la pestaña y lista cada envío con nombre, ciudad, fecha/hora y extracto de la carta.
- Permite abrir cualquier carta reciente con el botón **"Ver postal de Santa"** para visualizar su respuesta en la pestaña de postal.

---

## 4. Estructura de archivos

```text
proy1/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts        # Endpoints GET y POST /api/carta con validaciones
│   │   ├── globals.css             # Paleta rojo/verde/dorado, papel antiguo, borde sello y nieve
│   │   ├── layout.tsx              # Layout raíz, metadatos, Google Fonts y capa NieveFondo
│   │   └── page.tsx                # Interfaz principal de dos paneles
│   ├── components/
│   │   └── NieveFondo.tsx          # Animación ligera de nieve en el fondo (12 móvil / 24 escritorio)
│   └── lib/
│       ├── santa.ts                # generarRespuesta({ nombre, ciudad, carta }) y plantillas
│       └── store.ts                # Almacén en memoria del servidor (hasta 50 cartas)
├── public/
│   └── .gitkeep                    # Directorio de estáticos incluido en el build Docker
├── next.config.ts                  # Configurado con output: "standalone"
├── Dockerfile                      # Multi-etapa de producción (0.0.0.0:8080)
├── .dockerignore                   # Exclusiones de contexto Docker
├── .gcloudignore                   # Exclusiones de subida para Cloud Run
├── .gitignore                      # Estándar Next.js + exclusión de .env*
├── postcss.config.mjs              # Configuración de Tailwind CSS v4
├── tsconfig.json                   # Configuración de TypeScript
├── package.json                    # Dependencias y scripts
└── SPEC.md                         # Documentación técnica del proyecto
```

---

## 5. Cómo correr en local

### Requisitos previos
- Node.js 20 o superior (recomendado Node.js 22)
- npm 10 o superior

### Modo desarrollo
```bash
npm install
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

### Modo producción (similar a Cloud Run)
```bash
npm run build
npm run start
```
El servidor escuchará en `http://0.0.0.0:8080` (accesible localmente en `http://localhost:8080`).

### Probar con Docker en local
```bash
docker build -t la-correspondencia-de-santa .
docker run --rm -p 8080:8080 la-correspondencia-de-santa
```

---

## 6. Cómo desplegar en Cloud Run

### Requisitos previos
- Cuenta de Google Cloud con facturación activa.
- [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs/install) autenticada y con un proyecto configurado:
  ```bash
  gcloud auth login
  gcloud config set project TU_PROJECT_ID
  ```
- APIs habilitadas: Cloud Run (`run.googleapis.com`) y Cloud Build (`cloudbuild.googleapis.com`).

### Despliegue directo desde el código fuente
Desde la raíz del proyecto:
```bash
gcloud run deploy la-correspondencia-de-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

Cloud Build detectará automáticamente el `Dockerfile` multi-etapa, respetará `.gcloudignore` / `.dockerignore` (omitiendo `node_modules`, `.next`, `.git` y `.env*`) y publicará el servicio escuchando en el puerto `8080`.

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas desacopladas (`src/lib/santa.ts`):** En esta primera versión no se utiliza ningún modelo de IA. La función `generarRespuesta({ nombre, ciudad, carta })` selecciona entre 5 plantillas en español con tono cálido y festivo. Se definió como función `async` con tipos estrictos (`CartaInput` → `Promise<RespuestaSanta>`) para poder sustituir su implementación interna por una llamada a IA sin cambiar la API ni el frontend.
- **Almacenamiento en memoria (`src/lib/store.ts`):** Las cartas recientes se guardan en un arreglo en memoria del servidor (con tope de 50 registros y respaldo en `globalThis` para tolerar recargas en desarrollo). Es ideal para prototipado rápido y despliegues sin dependencias externas, aunque los datos se reinician cuando la instancia de Cloud Run se recicla o escala a cero.
- **Validación en ambos extremos:** El formulario valida en el navegador para dar retroalimentación inmediata y `POST /api/carta` vuelve a validar en el servidor que los 3 campos no estén vacíos y que la carta no exceda los 500 caracteres.
- **Salida `standalone` de Next.js y `Dockerfile` multi-etapa:** Reduce drásticamente el tamaño de la imagen final, mejora los tiempos de arranque en frío (*cold start*) en Cloud Run y ejecuta el proceso con un usuario no-root (`nextjs`).
- **Estética de postal clásica con rendimiento móvil:** Se eligió una paleta de rojo oscuro, verde pino, dorado y papel de carta antiguo con contrastes accesibles, una postal con borde perforado tipo sello, tipografía manuscrita (`Caveat`) y firma `"Santa Claus, Polo Norte"` (`Dancing Script`), más nieve animada únicamente con `transform` en CSS puro (sin `canvas` ni bucles JS) respetando `prefers-reduced-motion`.
- **Seguridad de archivos ignorados:** `.gitignore`, `.dockerignore` y `.gcloudignore` excluyen explícitamente cualquier archivo `.env*` para evitar fugas de secretos cuando se agreguen claves de API o credenciales en futuras iteraciones.

---

## 8. Pendientes

- **Conectar un modelo de IA para las respuestas de Santa:** Reemplazar la lógica de plantillas dentro de `generarRespuesta()` en `src/lib/santa.ts` por una integración con un LLM (por ejemplo, Gemini API o Vertex AI) usando variables de entorno seguras y manejo de fallback a plantillas si la llamada falla.
- **Persistir las cartas de forma permanente:** Migrar `src/lib/store.ts` de memoria local a una base de datos administrada (como Cloud Firestore o Cloud SQL / PostgreSQL) para conservar las cartas entre reinicios y múltiples instancias de Cloud Run.
- **Moderación y límites de uso (rate limiting):** Incorporar filtros de contenido seguro y límites de solicitudes por IP para proteger el buzón público y controlar costos al conectar la IA.
- **Compartir o descargar la postal:** Agregar una opción para descargar la postal como imagen o copiar un enlace compartible.
- **Pruebas automatizadas:** Añadir pruebas unitarias para `src/lib/santa.ts` y pruebas de integración para `/api/carta` dentro de un flujo de CI/CD.
