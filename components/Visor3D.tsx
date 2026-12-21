import React, { useEffect, useRef } from 'react';
import { WebView } from 'react-native-webview';
import { VISOR_3D_HTML } from '../constants/visor3dHtml';

type Props = { id: string; onEvento: (tipo: string) => void };

// Versión para celular (Android / iPhone): la página 3D va dentro de un WebView
export default function Visor3D({ id, onEvento }: Props) {
  const ref = useRef<WebView>(null);
  const listo = useRef(false);
  const idRef = useRef(id);
  idRef.current = id;
  const enviar = (m: object) => ref.current?.injectJavaScript(`window.dispatchEvent(new MessageEvent('message',{data:${JSON.stringify(JSON.stringify(m))}}));true;`);
  useEffect(() => { if (listo.current) enviar({ tipo: 'mostrar', id }); }, [id]);
  return (
    <WebView
      ref={ref}
      originWhitelist={['*']}
      source={{ html: VISOR_3D_HTML }}
      style={{ flex: 1, backgroundColor: '#050816' }}
      javaScriptEnabled
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      onMessage={(e) => {
        try {
          const m = JSON.parse(e.nativeEvent.data);
          if (m.tipo === 'listo') { listo.current = true; enviar({ tipo: 'mostrar', id: idRef.current }); }
          else onEvento(m.tipo);
        } catch {}
      }}
    />
  );
}
