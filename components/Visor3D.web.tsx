import React, { useEffect, useRef } from 'react';
import { VISOR_3D_HTML } from '../constants/visor3dHtml';

type Props = { id: string; onEvento: (tipo: string) => void };

// Versión para web: la página 3D va dentro de un iframe
export default function Visor3D({ id, onEvento }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const listo = useRef(false);
  const idRef = useRef(id);
  idRef.current = id;
  const cb = useRef(onEvento);
  cb.current = onEvento;
  useEffect(() => {
    const f = (ev: MessageEvent) => {
      if (ev.source !== ref.current?.contentWindow) return;
      try {
        const m = JSON.parse(ev.data);
        if (m.tipo === 'listo') { listo.current = true; ref.current?.contentWindow?.postMessage(JSON.stringify({ tipo: 'mostrar', id: idRef.current }), '*'); }
        else cb.current(m.tipo);
      } catch {}
    };
    window.addEventListener('message', f);
    return () => window.removeEventListener('message', f);
  }, []);
  useEffect(() => { if (listo.current) ref.current?.contentWindow?.postMessage(JSON.stringify({ tipo: 'mostrar', id }), '*'); }, [id]);
  return (
    <iframe
      ref={ref}
      srcDoc={VISOR_3D_HTML}
      title="Planetas en 3D"
      style={{ border: 0, width: '100%', height: '100%', background: '#050816', display: 'block' }}
      allow="accelerometer; gyroscope"
    />
  );
}
