# ⚽ FutbolChain AI

Juego web de cadenas de futbolistas donde debes conectar un **Jugador Inicial** con un **Jugador Destino** nombrando compañeros de equipo (Club oficial o Selección Nacional Absoluta).

Utiliza **Google Gemini (`gemini-2.5-flash`) con Google Search Grounding** para:
1. **Corregir fonéticamente los nombres** (ideal cuando dictas los jugadores con el micrófono).
2. **Verificar en internet** temporada por temporada si cada par de futbolistas coincidió realmente.
3. **Buscar y sugerir la Ruta Más Corta posible** al final de la partida.

---

## 🚀 Cómo probarlo ahora mismo en tu ordenador (Sin instalar nada)

La aplicación funciona de forma híbrida:
1. Haz doble clic en **`ABRIR_JUEGO.bat`** (o abre `public/index.html` con un servidor local).
2. En la esquina superior derecha de la web, pulsa **`🔑 API Key`** y pega tu clave gratuita de [Google AI Studio](https://aistudio.google.com/app/apikey).

---

## 🌐 Cómo compartirlo con tus amigos GRATIS (Sin que ellos tengan que poner API Key)

El proyecto ya incluye el backend serverless (`/api/verify.js` y `vercel.json`) para que tu clave quede oculta en el servidor:

1. Sube esta carpeta `futbol-chain` a un repositorio de **GitHub**.
2. Entra en [Vercel.com](https://vercel.com) (gratis) y pulsa **"Add New Project"** seleccionando tu repositorio.
3. En la sección **Environment Variables** de Vercel, añade:
   * **Name:** `GEMINI_API_KEY`
   * **Value:** *(Tu clave gratuita de Google AI Studio)*
4. Pulsa **Deploy**. Vercel te dará una URL (`https://futbol-chain-tu-nombre.vercel.app`) que puedes mandar por WhatsApp a tus amigos. ¡Incluso puedes usar el botón **"🔗 Retar Amigos"** dentro de la app para mandarles un reto concreto!
