# El Universo de Alonso 🪐

App de regalo de Navidad hecha con Expo (SDK 57 + expo-router). Funciona en Android, iPhone/iPad y web.

## Qué trae
- **Inicio**: saludo, mensaje de Navidad, regalo con mensaje secreto (se abre el 25-12), fase de la Luna vista desde Chile y dato del día.
- **Misión a Marte**: juego de naves con vista desde arriba (estilo matamarcianos), dibujado en un canvas (`juego/juego.html`, se empaqueta con `node scripts/construir_juego.mjs`). Disparo automático, 5 tipos de enemigos, mejoras (arma, escudo, vida, bomba), combos, un jefe por mundo y dificultad creciente.
- **Hangar**: diseña tu astronauta (traje, visor, insignia, antena, nombre) y tu nave (forma, alas, colores, fuego, nombre), con credencial de astronauta. La nave es la que vuela en la Misión a Marte.
- **Estrellas**: comparador de tamaños, colores y temperaturas, ciclo de vida (como el Sol o gigante) y estrellas que se ven desde Chile.
- **Laboratorio de mundos**: crea un planeta con deslizadores (tamaño, distancia, aire, agua, lunas, anillos) y ve su temperatura, gravedad y si podría tener vida.
- **Planetas**: sistema solar animado; toca cada planeta para ver su ficha. Hay un planeta secreto ⭐.
- **Mi peso**: peso en cada planeta y edad en "años" de cada planeta (se guarda en el teléfono).
- **Quiz**: 10 preguntas al azar de 20, con medallas y récord.
- **En vivo**: Estación Espacial en tiempo real (wheretheiss.at) y foto del día de la NASA (APOD).

## Sonidos
Los efectos y la música están en `assets/sonidos` (WAV y MP3, para que funcionen también en iPhone). Son grabaciones reales con licencia CC0 (dominio público), mezcladas con `python3 scripts/preparar_sonidos.py RUTA_A_LOS_ORIGINALES`. Se prenden y apagan con los botones 🔊 y 🎵.

## Planetas en 3D
La sección `app/planetas3d.tsx` muestra cada cuerpo del Sistema Solar con three.js dentro de un `iframe` (web) o un `WebView` (celular). El código del visor está en `visor3d/` y se empaqueta con `node scripts/construir_3d.mjs` (genera `constants/visor3dHtml.ts`).

## Créditos
- Sonidos de interfaz, ciencia ficción e impactos: Kenney (kenney.nl), CC0.
- Música "Alien World": Tsorthan Grove (opengameart.org/content/alien-world), CC0.
- Texturas de planetas, Sol y Luna: Solar System Scope (solarsystemscope.com/textures), CC BY 4.0, basadas en datos de la NASA.
- Datos en vivo: NASA APOD y wheretheiss.at.

## Personalizar
Edita `constants/config.ts`: nombre, quién lo regala, mensaje, mensaje secreto y su fecha y la clave de la NASA
(`DEMO_KEY` funciona con límite; una gratis en https://api.nasa.gov).

## Comandos
```bash
npm install
npx expo start            # probar con Expo Go
npx expo start --web      # probar en el navegador
npx expo export -p web    # versión web estática en dist/ (Vercel, Netlify, GitHub Pages)
npx expo prebuild -p android && npx expo run:android   # APK local (Android Studio)
eas build -p android --profile preview                  # APK en la nube
```
