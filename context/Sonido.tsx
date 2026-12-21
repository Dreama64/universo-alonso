import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';

// Todos los sonidos están en assets/sonidos y son grabaciones reales CC0 preparadas con scripts/preparar_sonidos.py
const ARCHIVOS = {
  toque: require('../assets/sonidos/toque.wav'),
  boton: require('../assets/sonidos/boton.wav'),
  planeta: require('../assets/sonidos/planeta.wav'),
  correcto: require('../assets/sonidos/correcto.wav'),
  incorrecto: require('../assets/sonidos/incorrecto.wav'),
  victoria: require('../assets/sonidos/victoria.wav'),
  despegue: require('../assets/sonidos/despegue.wav'),
  choque: require('../assets/sonidos/choque.wav'),
  parada: require('../assets/sonidos/parada.wav'),
  sacudir: require('../assets/sonidos/sacudir.wav'),
  regalo: require('../assets/sonidos/regalo.wav'),
  zoom: require('../assets/sonidos/zoom.wav'),
  viaje: require('../assets/sonidos/viaje.wav'),
};
export type NombreSonido = keyof typeof ARCHIVOS;

const VOLUMEN: Partial<Record<NombreSonido, number>> = { toque: 0.5, boton: 0.6, despegue: 0.8 };
const VOL_MUSICA = 0.35;
const CLAVE = 'sonido-v1';

type Sonido = {
  efectos: boolean;
  musica: boolean;
  sonar: (s: NombreSonido) => void;
  setEfectos: (v: boolean) => void;
  setMusica: (v: boolean) => void;
};

const Ctx = createContext<Sonido | null>(null);

export function SonidoProvider({ children }: { children: React.ReactNode }) {
  const [efectos, setEfectos] = useState(true);
  const [musica, setMusica] = useState(false);
  const [cargado, setCargado] = useState(false);
  const players = useRef<Partial<Record<NombreSonido, AudioPlayer>>>({});
  const fondo = useRef<AudioPlayer | null>(null);

  // Crear los reproductores una sola vez
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
    (Object.keys(ARCHIVOS) as NombreSonido[]).forEach((k) => {
      try {
        const p = createAudioPlayer(ARCHIVOS[k]);
        p.volume = VOLUMEN[k] ?? 0.9;
        players.current[k] = p;
      } catch {}
    });
    try {
      const m = createAudioPlayer(require('../assets/sonidos/musica.mp3'));
      m.loop = true;
      m.volume = VOL_MUSICA;
      fondo.current = m;
    } catch {}
    AsyncStorage.getItem(CLAVE)
      .then((v) => {
        if (!v) return;
        const d = JSON.parse(v);
        if (typeof d.efectos === 'boolean') setEfectos(d.efectos);
        if (typeof d.musica === 'boolean') setMusica(d.musica);
      })
      .catch(() => {})
      .finally(() => setCargado(true));
    return () => {
      Object.values(players.current).forEach((p) => p?.remove());
      fondo.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (cargado) AsyncStorage.setItem(CLAVE, JSON.stringify({ efectos, musica })).catch(() => {});
  }, [efectos, musica, cargado]);

  // Música de fondo: prender / apagar
  useEffect(() => {
    const m = fondo.current;
    if (!m || !cargado) return;
    if (musica) m.play();
    else m.pause();
  }, [musica, cargado]);

  // En el navegador la música solo puede empezar después de un toque del usuario
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined' || !musica) return;
    const reanudar = () => fondo.current?.play();
    document.addEventListener('pointerdown', reanudar, { once: true });
    return () => document.removeEventListener('pointerdown', reanudar);
  }, [musica]);

  // Pausar la música si la app se va al fondo
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active') fondo.current?.pause();
      else if (musica) fondo.current?.play();
    });
    return () => sub.remove();
  }, [musica]);

  const efectosRef = useRef(efectos);
  efectosRef.current = efectos;
  const sonar = useCallback((s: NombreSonido) => {
    if (!efectosRef.current) return;
    const p = players.current[s];
    if (!p) return;
    try {
      p.seekTo(0).catch(() => {});
      p.play();
    } catch {}
  }, []);

  return <Ctx.Provider value={{ efectos, musica, sonar, setEfectos, setMusica }}>{children}</Ctx.Provider>;
}

export function useSonido() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSonido fuera de SonidoProvider');
  return c;
}
