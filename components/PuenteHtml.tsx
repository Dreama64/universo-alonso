import React, { useEffect, useRef } from 'react';
import { WebView } from 'react-native-webview';

type Props = { html: string; inicio: object; onMensaje: (m: any) => void };

// Página HTML dentro de la app (celular). Cuando la página avisa "listo" le mandamos los datos de inicio.
export default function PuenteHtml({ html, inicio, onMensaje }: Props) {
  const ref = useRef<WebView>(null);
  const listo = useRef(false);
  const ini = useRef(inicio);
  ini.current = inicio;
  const enviar = (m: object) => ref.current?.injectJavaScript(`window.dispatchEvent(new MessageEvent('message',{data:${JSON.stringify(JSON.stringify(m))}}));true;`);
  const clave = JSON.stringify(inicio);
  useEffect(() => { if (listo.current) enviar(ini.current); }, [clave]);
  return (
    <WebView
      ref={ref}
      originWhitelist={['*']}
      source={{ html }}
      style={{ flex: 1, backgroundColor: '#02030A' }}
      javaScriptEnabled
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      setSupportMultipleWindows={false}
      onMessage={(e) => {
        try {
          const m = JSON.parse(e.nativeEvent.data);
          if (m.tipo === 'listo') { listo.current = true; enviar(ini.current); }
          else onMensaje(m);
        } catch {}
      }}
    />
  );
}
