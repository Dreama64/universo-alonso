import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// Solo se usa en la versión web.
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="es-CL">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>El Universo de Alonso 🪐</title>
        <meta name="description" content="Planetas, quiz espacial, tu peso en otros mundos, la foto del día de la NASA y la Estación Espacial en vivo." />
        <meta name="theme-color" content="#050816" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: 'html,body{background-color:#02030A;}' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
