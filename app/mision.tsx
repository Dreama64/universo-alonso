import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, LayoutChangeEvent, GestureResponderEvent } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/config';
import Nave from '../components/Nave';
import { useHangar } from '../context/Hangar';
import { useSonido } from '../context/Sonido';
import BotonesSonido from '../components/BotonesSonido';

// Paradas del viaje: al pasar cada puntaje se "desbloquea" ese destino
const PARADAS = [
  { pts: 0, nombre: 'Tierra', emoji: '🌍' },
  { pts: 100, nombre: 'la Luna', emoji: '🌕' },
  { pts: 300, nombre: 'Marte', emoji: '🔴' },
  { pts: 600, nombre: 'Júpiter', emoji: '🟠' },
  { pts: 1000, nombre: 'Saturno', emoji: '🪐' },
  { pts: 1500, nombre: 'Urano', emoji: '🔵' },
  { pts: 2100, nombre: 'Neptuno', emoji: '🔷' },
  { pts: 2800, nombre: 'Plutón', emoji: '🤍' },
  { pts: 3600, nombre: 'el espacio interestelar', emoji: '✨' },
];
const RECORD = 'mision-record-v1';

type Asteroide = { id: number; x: number; y: number; r: number; v: number; giro: number; ang: number };
type Estrella = { x: number; y: number; v: number; t: number };
type Estado = 'menu' | 'jugando' | 'fin';

function paradaDe(pts: number) {
  let i = 0;
  while (i + 1 < PARADAS.length && pts >= PARADAS[i + 1].pts) i++;
  return i;
}

export default function Mision() {
  const insets = useSafeAreaInsets();
  const { astronauta, nave } = useHangar();
  const { sonar } = useSonido();
  const [, setFrame] = useState(0);
  const [estado, setEstado] = useState<Estado>('menu');
  const [record, setRecord] = useState(0);
  const [nuevoRecord, setNuevoRecord] = useState(false);

  const tam = useRef({ w: 0, h: 0 });
  const g = useRef({
    x: 0, objetivoX: 0, dir: 0,
    asteroides: [] as Asteroide[], estrellas: [] as Estrella[],
    pts: 0, tiempo: 0, spawn: 0, id: 0,
    parada: 0, aviso: '', avisoHasta: 0,
  });
  const raf = useRef<number | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(RECORD).then((v) => v && setRecord(parseInt(v) || 0)).catch(() => {});
  }, []);

  const crearEstrellas = () => {
    const { w, h } = tam.current;
    g.current.estrellas = Array.from({ length: 40 }, () => ({ x: Math.random() * w, y: Math.random() * h, v: 30 + Math.random() * 90, t: Math.random() * 1.8 + 0.6 }));
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    tam.current = { w: width, h: height };
    if (estado !== 'jugando') {
      g.current.x = g.current.objetivoX = width / 2;
    }
    if (g.current.estrellas.length === 0) crearEstrellas();
    setFrame((f) => f + 1);
  };

  const terminar = useCallback(() => {
    const pts = Math.floor(g.current.pts);
    sonar('choque');
    setEstado('fin');
    setRecord((r) => {
      if (pts > r) {
        setNuevoRecord(true);
        AsyncStorage.setItem(RECORD, String(pts)).catch(() => {});
        return pts;
      }
      setNuevoRecord(false);
      return r;
    });
  }, [sonar]);

  // Bucle del juego
  useEffect(() => {
    let ultimo = Date.now();
    let acum = 0;
    const paso = () => {
      const ahora = Date.now();
      const dt = Math.min(0.05, (ahora - ultimo) / 1000);
      ultimo = ahora;
      const s = g.current;
      const { w, h } = tam.current;

      // estrellas siempre se mueven (efecto de velocidad)
      const turbo = estado === 'jugando' ? 1 + s.pts / 800 : 0.4;
      s.estrellas.forEach((e) => {
        e.y += e.v * turbo * dt;
        if (e.y > h) { e.y = -2; e.x = Math.random() * w; }
      });

      if (estado === 'jugando' && w > 0) {
        s.tiempo += dt;
        s.pts += (12 + s.tiempo * 1.2) * dt;

        // mover cohete: teclado o hacia el dedo
        if (s.dir !== 0) s.objetivoX += s.dir * 420 * dt;
        s.objetivoX = Math.max(24, Math.min(w - 24, s.objetivoX));
        s.x += (s.objetivoX - s.x) * Math.min(1, dt * 14);

        // crear asteroides
        s.spawn -= dt;
        if (s.spawn <= 0) {
          s.spawn = Math.max(0.22, 0.85 - s.pts / 4500) * (0.6 + Math.random() * 0.8);
          const r = 13 + Math.random() * 17;
          s.asteroides.push({
            id: s.id++, x: r + Math.random() * (w - 2 * r), y: -r * 2, r,
            v: 150 + s.pts * 0.09 + Math.random() * 80, giro: (Math.random() - 0.5) * 200, ang: 0,
          });
        }

        // mover asteroides y revisar choques
        const cy = h - 100;
        for (const a of s.asteroides) {
          a.y += a.v * dt;
          a.ang += a.giro * dt;
          const dx = a.x - s.x, dy = a.y - cy;
          if (dx * dx + dy * dy < (a.r * 0.8 + 15) ** 2) { terminar(); break; }
        }
        s.asteroides = s.asteroides.filter((a) => a.y < h + 40);

        // ¿llegamos a una parada nueva?
        const p = paradaDe(s.pts);
        if (p > s.parada) {
          s.parada = p;
          s.aviso = `${PARADAS[p].emoji} ¡Llegaste a ${PARADAS[p].nombre}!`;
          s.avisoHasta = s.tiempo + 2.2;
          sonar('parada');
        }
      }

      acum += dt;
      if (acum >= 1 / 40) { acum = 0; setFrame((f) => (f + 1) % 100000); }
      raf.current = requestAnimationFrame(paso);
    };
    raf.current = requestAnimationFrame(paso);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [estado, terminar, sonar]);

  // Flechas del teclado en el computador
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const abajo = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') g.current.dir = -1;
      if (e.key === 'ArrowRight' || e.key === 'd') g.current.dir = 1;
      if ((e.key === ' ' || e.key === 'Enter') && estado !== 'jugando') empezar();
    };
    const arriba = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key)) g.current.dir = 0;
    };
    window.addEventListener('keydown', abajo);
    window.addEventListener('keyup', arriba);
    return () => { window.removeEventListener('keydown', abajo); window.removeEventListener('keyup', arriba); };
  }, [estado]);

  const empezar = () => {
    const s = g.current;
    s.asteroides = []; s.pts = 0; s.tiempo = 0; s.spawn = 1; s.parada = 0; s.aviso = ''; s.dir = 0;
    s.x = s.objetivoX = tam.current.w / 2;
    sonar('despegue');
    setEstado('jugando');
  };

  const tocar = (e: GestureResponderEvent) => {
    if (estado === 'jugando') g.current.objetivoX = e.nativeEvent.locationX;
  };

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const s = g.current;
  const { h } = tam.current;
  const pts = Math.floor(s.pts);
  const iParada = paradaDe(s.pts);
  const siguiente = PARADAS[iParada + 1];
  const progreso = siguiente ? (s.pts - PARADAS[iParada].pts) / (siguiente.pts - PARADAS[iParada].pts) : 1;
  const llamita = 0.7 + Math.random() * 0.5;

  return (
    <View style={{ flex: 1, backgroundColor: '#03040D' }}>
      <View
        style={StyleSheet.absoluteFill}
        onLayout={onLayout}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={tocar}
        onResponderMove={tocar}
      >
        {s.estrellas.map((e, i) => (
          <View key={i} pointerEvents="none" style={{ position: 'absolute', left: e.x, top: e.y, width: e.t, height: e.t * (estado === 'jugando' ? 3 : 1), backgroundColor: '#fff', opacity: 0.6, borderRadius: 2 }} />
        ))}

        {s.asteroides.map((a) => (
          <View key={a.id} pointerEvents="none" style={[s2.asteroide, { left: a.x - a.r, top: a.y - a.r, width: a.r * 2, height: a.r * 2, borderRadius: a.r, transform: [{ rotate: `${a.ang}deg` }] }]}>
            <View style={[s2.crater, { width: a.r * 0.5, height: a.r * 0.5, borderRadius: a.r, left: a.r * 0.3, top: a.r * 0.35 }]} />
            <View style={[s2.crater, { width: a.r * 0.35, height: a.r * 0.35, borderRadius: a.r, left: a.r * 1.1, top: a.r * 1.0 }]} />
          </View>
        ))}

        {estado !== 'menu' && h > 0 && (
          <View pointerEvents="none" style={{ position: 'absolute', left: s.x - 22, top: h - 132, width: 44 }}>
            <Nave config={nave} ancho={44} llama={estado === 'jugando' ? llamita : 0} />
          </View>
        )}
      </View>

      {/* Barra superior */}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 8, left: 14, right: 14 }}>
        <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={volver} style={s2.btnVolver}><Text style={{ color: colors.text, fontWeight: '800' }}>‹ Salir</Text></Pressable>
          {estado === 'jugando' ? <Text style={s2.puntos}>⭐ {pts}</Text> : <BotonesSonido />}
        </View>
        {estado === 'jugando' && siguiente && (
          <View style={{ marginTop: 10 }}>
            <Text style={s2.destino}>Próxima parada: {siguiente.emoji} {siguiente.nombre}</Text>
            <View style={s2.barraFondo}><View style={[s2.barra, { width: `${Math.min(100, progreso * 100)}%` }]} /></View>
          </View>
        )}
        {estado === 'jugando' && s.aviso !== '' && s.tiempo < s.avisoHasta && (
          <Text style={s2.aviso}>{s.aviso}</Text>
        )}
      </View>

      {estado === 'menu' && (
        <View style={s2.panel} pointerEvents="box-none">
          <Nave config={nave} ancho={70} llama={llamita} />
          <Text style={s2.titulo}>Misión a Marte</Text>
          <Text style={s2.texto}>{astronauta.nombre}: sube a la nave {nave.nombre}, esquiva los asteroides y llega lo más lejos posible del sistema solar.</Text>
          <Pressable onPress={() => router.push('/hangar')}><Text style={[s2.ayuda, { color: colors.blue }]}>🛠️ Cambiar mi nave en el Hangar</Text></Pressable>
          <Text style={s2.ayuda}>{Platform.OS === 'web' ? '👆 Arrastra el dedo o usa las flechas ◀ ▶' : '👆 Arrastra el dedo para mover el cohete'}</Text>
          {record > 0 && <Text style={s2.ayuda}>🏆 Tu récord: {record} · llegaste a {PARADAS[paradaDe(record)].emoji} {PARADAS[paradaDe(record)].nombre}</Text>}
          <Pressable onPress={empezar} style={s2.boton}><Text style={s2.botonTxt}>¡Despegar! 🔥</Text></Pressable>
        </View>
      )}

      {estado === 'fin' && (
        <View style={s2.panel} pointerEvents="box-none">
          <Text style={{ fontSize: 64 }}>💥</Text>
          <Text style={s2.titulo}>¡Choque!</Text>
          <Text style={s2.grande}>⭐ {pts}</Text>
          <Text style={s2.texto}>Llegaste hasta {PARADAS[iParada].emoji} {PARADAS[iParada].nombre}</Text>
          {nuevoRecord ? <Text style={[s2.ayuda, { color: colors.green }]}>🏆 ¡Nuevo récord!</Text> : <Text style={s2.ayuda}>🏆 Récord: {record}</Text>}
          <Pressable onPress={empezar} style={s2.boton}><Text style={s2.botonTxt}>Intentar otra vez 🔄</Text></Pressable>
        </View>
      )}
    </View>
  );
}

const s2 = StyleSheet.create({
  asteroide: { position: 'absolute', backgroundColor: '#7D7468', borderWidth: 2, borderColor: '#5C544A' },
  crater: { position: 'absolute', backgroundColor: '#5C544A' },
  btnVolver: { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  puntos: { color: colors.accent, fontSize: 24, fontWeight: '900' },
  destino: { color: colors.text, fontWeight: '700', fontSize: 13, marginBottom: 5 },
  barraFondo: { height: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, overflow: 'hidden' },
  barra: { height: 6, backgroundColor: colors.accent },
  aviso: { color: colors.accent, fontSize: 22, fontWeight: '900', textAlign: 'center', marginTop: 40 },
  panel: { position: 'absolute', left: 24, right: 24, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  titulo: { color: colors.text, fontSize: 32, fontWeight: '900', marginTop: 8 },
  grande: { color: colors.accent, fontSize: 44, fontWeight: '900', marginTop: 4 },
  texto: { color: colors.text, fontSize: 16, textAlign: 'center', marginTop: 8, lineHeight: 23, maxWidth: 420 },
  ayuda: { color: colors.muted, fontSize: 14, textAlign: 'center', marginTop: 10 },
  boton: { backgroundColor: colors.primary, paddingHorizontal: 30, paddingVertical: 15, borderRadius: 999, marginTop: 22 },
  botonTxt: { color: '#fff', fontWeight: '900', fontSize: 18 },
});
