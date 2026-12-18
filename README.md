# El Universo de Alonso 🪐

App de regalo de Navidad hecha con Expo (SDK 57 + expo-router). Funciona en Android, iPhone/iPad y web.

## Qué trae
- **Inicio**: saludo, mensaje de Navidad, regalo con mensaje secreto (se abre el 25-12), fase de la Luna vista desde Chile y dato del día.
- **Misión a Marte**: minijuego de esquivar asteroides con paradas por el sistema solar y récord.
- **Hangar**: diseña tu astronauta (traje, visor, insignia, antena, nombre) y tu nave (forma, alas, colores, fuego, nombre), con credencial de astronauta. La nave es la que vuela en la Misión a Marte.
- **Estrellas**: comparador de tamaños, colores y temperaturas, ciclo de vida (como el Sol o gigante) y estrellas que se ven desde Chile.
- **Laboratorio de mundos**: crea un planeta con deslizadores (tamaño, distancia, aire, agua, lunas, anillos) y ve su temperatura, gravedad y si podría tener vida.
- **Planetas**: sistema solar animado; toca cada planeta para ver su ficha. Hay un planeta secreto ⭐.
- **Mi peso**: peso en cada planeta y edad en "años" de cada planeta (se guarda en el teléfono).
- **Quiz**: 10 preguntas al azar de 20, con medallas y récord.
- **En vivo**: Estación Espacial en tiempo real (wheretheiss.at) y foto del día de la NASA (APOD).

## Sonidos
Todos los sonidos y la música están en `assets/sonidos` y se generan con `python3 scripts/generar_sonidos.py` (numpy + ffmpeg). Se prenden y apagan con los botones 🔊 y 🎵 del inicio y de la Misión a Marte.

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
