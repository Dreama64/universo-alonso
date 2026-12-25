import React, { useEffect, useRef } from 'react';

type Props = { html: string; inicio: object; onMensaje: (m: any) => void };

// Página HTML dentro de la app (web): va en un iframe
export default function PuenteHtml({ html, inicio, onMensaje }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const listo = useRef(false);
  const ini = useRef(inicio);
  ini.current = inicio;
  const cb = useRef(onMensaje);
  cb.current = onMensaje;
  const envia = () => ref.current?.contentWindow?.postMessage(JSON.stringify(ini.current), '*');
  useEffect(() => {
    const f = (ev: MessageEvent) => {
      if (ev.source !== ref.current?.contentWindow) return;
      try {
        const m = JSON.parse(ev.data);
        if (m.tipo === 'listo') { listo.current = true; envia(); }
        else cb.current(m);
      } catch {}
    };
    window.addEventListener('message', f);
    return () => window.removeEventListener('message', f);
  }, []);
  const clave = JSON.stringify(inicio);
  useEffect(() => { if (listo.current) envia(); }, [clave]);
  return <iframe ref={ref} srcDoc={html} title="Juego" style={{ border: 0, width: '100%', height: '100%', background: '#02030A', display: 'block' }} />;
}
