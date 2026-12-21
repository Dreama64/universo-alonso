import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, LayoutChangeEvent, GestureResponderEvent, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/config';
import Nave from '../components/Nave';
import { useHangar } from '../context/Hangar';
import { useSonido } from '../context/Sonido';
import BotonesSonido from '../components/BotonesSonido';

// Un nivel por mundo. Al final de cada uno hay un jefe.
const NIVELES = [
  { nombre: 'la Luna', emoji: '🌕', jefe: '👹' },
  { nombre: 'Marte', emoji: '🔴', jefe: '🦑' },
  { nombre: 'Júpiter', emoji: '🟠', jefe: '👽' },
  { nombre: 'Saturno', emoji: '🪐', jefe: '🐙' },
  { nombre: 'Urano', emoji: '🔵', jefe: '🤖' },
  { nombre: 'Neptuno', emoji: '🔷', jefe: '🦖' },
  { nombre: 'Plutón', emoji: '🤍', jefe: '💀' },
  { nombre: 'el espacio interestelar', emoji: '✨', jefe: '🌀' },
];
const RECORD = 'mision-record-v2';
const RECORD_VIEJO = 'mision-record-v1'; // el Hangar lo usa para el rango
const DURACION_NIVEL = 38; // segundos de oleadas antes del jefe

type Tipo = 'dron' | 'cazador' | 'tanque' | 'roca';
type Enemigo = { id: number; tipo: Tipo; x: number; y: number; vida: number; max: number; t: number; y0: number; r: number; disparo: number; ang: number };
type Bala = { x: number; y: number; vx: number; vy: number; r: number };
type Item = { x: number; y: number; k: 'arma' | 'escudo' | 'vida' | 'bomba' };
type Boom = { x: number; y: number; t: number; r: number };
type Jefe = { x: number; y: number; vida: number; max: number; t: number; disparo: number; anillo: number; ira: boolean; entra: boolean };
type Estado = 'menu' | 'jugando' | 'fin';

const EMOJI: Record<Tipo, string> = { dron: '👾', cazador: '🛸', tanque: '🛰️', roca: '☄️' };
const ITEM_EMOJI = { arma: '🔫', escudo: '🛡️', vida: '❤️', bomba: '💣' };

const NaveFija = React.memo(function NaveFija({ config, llama }: { config: any; llama: boolean }) {
  return <Nave config={config} ancho={36} llama={llama ? 1 : 0} />;
});

const nuevo = () => ({
  x: 80, y: 200, ox: 80, oy: 200, dir: { x: 0, y: 0 },
  vidas: 3, escudo: 0, arma: 1, bombas: 1, invul: 0,
  balas: [] as Bala[], malas: [] as Bala[], enemigos: [] as Enemigo[], items: [] as Item[], booms: [] as Boom[],
  estrellas: [] as { x: number; y: number; v: number; t: number }[],
  pts: 0, tiempo: 0, nivelT: 0, nivel: 0, spawn: 1, id: 0, disparo: 0, jefe: null as Jefe | null,
  aviso: '', avisoHasta: 0, combo: 0, vibra: 0,
});

export default function Mision() {
  const insets = useSafeAreaInsets();
  const bajo = useWindowDimensions().height < 520;
  const { astronauta, nave } = useHangar();
  const { sonar } = useSonido();
  const [, setFrame] = useState(0);
  const [estado, setEstado] = useState<Estado>('menu');
  const [record, setRecord] = useState(0);
  const [nuevoRecord, setNuevoRecord] = useState(false);

  const tam = useRef({ w: 0, h: 0 });
  const g = useRef(nuevo());
  const raf = useRef<number | null>(null);
  if (Platform.OS === 'web' && typeof window !== 'undefined') (window as any).__mision = g;
  const toque = useRef({ x: 0, y: 0 });
  const estadoRef = useRef<Estado>('menu');
  estadoRef.current = estado;

  useEffect(() => {
    AsyncStorage.getItem(RECORD).then((v) => v && setRecord(parseInt(v) || 0)).catch(() => {});
  }, []);

  const crearEstrellas = () => {
    const { w, h } = tam.current;
    g.current.estrellas = Array.from({ length: 28 }, () => ({ x: Math.random() * w, y: Math.random() * h, v: 40 + Math.random() * 160, t: Math.random() * 1.8 + 0.6 }));
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    tam.current = { w: width, h: height };
    if (estadoRef.current !== 'jugando') { g.current.x = g.current.ox = 70; g.current.y = g.current.oy = height / 2; }
    if (g.current.estrellas.length === 0) crearEstrellas();
    setFrame((f) => f + 1);
  };

  const terminar = useCallback(() => {
    const s = g.current;
    const pts = Math.floor(s.pts);
    sonar('choque');
    setEstado('fin');
    AsyncStorage.getItem(RECORD_VIEJO).then((v) => {
      const viejo = parseInt(v || '0') || 0;
      const equivalente = (s.nivel + 1) * 450 + Math.floor(pts / 40);
      if (equivalente > viejo) AsyncStorage.setItem(RECORD_VIEJO, String(equivalente)).catch(() => {});
    }).catch(() => {});
    setRecord((r) => {
      if (pts > r) { setNuevoRecord(true); AsyncStorage.setItem(RECORD, String(pts)).catch(() => {}); return pts; }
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
      const jugando = estado === 'jugando' && w > 0;
      const esc = Math.max(0.8, w / 420); // en pantallas anchas todo va un poco más rápido
      const dif = 1 + s.nivel * 0.35; // dificultad que sube con cada nivel

      s.estrellas.forEach((e) => {
        e.x -= e.v * (jugando ? 1.4 : 0.4) * dt;
        if (e.x < 0) { e.x = w; e.y = Math.random() * h; }
      });

      if (jugando) {
        s.tiempo += dt;
        s.nivelT += dt;
        s.invul = Math.max(0, s.invul - dt);
        s.escudo = Math.max(0, s.escudo - dt);
        s.vibra = Math.max(0, s.vibra - dt);

        // mover nave: dedo (movimiento relativo) o teclado
        s.ox += s.dir.x * 330 * dt;
        s.oy += s.dir.y * 330 * dt;
        s.ox = Math.max(26, Math.min(w * 0.75, s.ox));
        s.oy = Math.max(insets.top + 50, Math.min(h - 40, s.oy));
        s.x += (s.ox - s.x) * Math.min(1, dt * 18);
        s.y += (s.oy - s.y) * Math.min(1, dt * 18);

        // disparo automático
        s.disparo -= dt;
        if (s.disparo <= 0) {
          s.disparo = 0.2;
          const v = 640 * esc;
          const b = (dy: number, vy: number) => s.balas.push({ x: s.x + 24, y: s.y + dy, vx: v, vy, r: 4 });
          if (s.arma === 1) b(0, 0);
          else if (s.arma === 2) { b(-7, 0); b(7, 0); }
          else { b(0, 0); b(-9, -110); b(9, 110); b(-4, -40); b(4, 40); }
        }

        // ---- director de oleadas ----
        const enJefe = s.nivelT >= DURACION_NIVEL;
        if (!enJefe) {
          s.spawn -= dt;
          if (s.spawn <= 0) {
            s.spawn = Math.max(0.9, 2.4 - s.nivel * 0.22) * (0.75 + Math.random() * 0.5);
            const r = Math.random();
            const mk = (tipo: Tipo, x: number, y: number): Enemigo => {
              const vida = tipo === 'tanque' ? 7 + s.nivel * 2 : tipo === 'roca' ? 3 + s.nivel : tipo === 'cazador' ? 2 + Math.floor(s.nivel / 2) : 1 + (s.nivel >= 3 ? 1 : 0);
              const rad = tipo === 'tanque' ? 26 : tipo === 'roca' ? 20 + Math.random() * 10 : 17;
              return { id: s.id++, tipo, x, y, y0: y, vida, max: vida, t: 0, r: rad, disparo: 0.8 + Math.random(), ang: 0 };
            };
            const margen = insets.top + 70;
            const yr = () => margen + Math.random() * (h - margen - 50);
            if (r < 0.34) { // fila de drones en ola
              const y = yr(); const n = 4 + Math.min(4, s.nivel);
              for (let i = 0; i < n; i++) s.enemigos.push(mk('dron', w + 30 + i * 46, y));
            } else if (r < 0.52) { // dos cazadores
              s.enemigos.push(mk('cazador', w + 30, yr()));
              if (s.nivel >= 1) s.enemigos.push(mk('cazador', w + 90, yr()));
            } else if (r < 0.68 && s.nivel >= 1) { // tanque
              s.enemigos.push(mk('tanque', w + 40, yr()));
            } else if (r < 0.84) { // lluvia de rocas
              const n = 3 + s.nivel;
              for (let i = 0; i < n; i++) s.enemigos.push(mk('roca', w + 20 + i * 70, yr()));
            } else { // pared de drones con un hueco
              const hueco = Math.floor(Math.random() * 6);
              for (let i = 0; i < 7; i++) if (i !== hueco && i !== hueco + 1) s.enemigos.push(mk('dron', w + 30, margen + (i * (h - margen - 40)) / 6));
            }
          }
        } else if (!s.jefe) {
          s.jefe = { x: w + 120, y: h / 2, vida: 45 + s.nivel * 28, max: 45 + s.nivel * 28, t: 0, disparo: 1.5, anillo: 4, ira: false, entra: true };
          s.aviso = `⚠️ ¡JEFE de ${NIVELES[s.nivel % NIVELES.length].nombre}!`;
          s.avisoHasta = s.tiempo + 2.5;
          sonar('parada');
        }

        // ---- enemigos ----
        for (const e of s.enemigos) {
          e.t += dt;
          if (e.tipo === 'dron') { e.x -= (150 + 25 * s.nivel) * esc * dt; e.y = e.y0 + Math.sin(e.t * 3.2 + e.x * 0.01) * 38; }
          else if (e.tipo === 'roca') { e.x -= (120 + 20 * s.nivel) * esc * dt; e.ang += 90 * dt; }
          else if (e.tipo === 'cazador') {
            if (e.x > w * 0.72) e.x -= 170 * esc * dt; else e.y += Math.sin(e.t * 1.6) * 60 * dt;
            e.disparo -= dt;
            if (e.disparo <= 0 && e.x < w - 10) {
              e.disparo = Math.max(0.9, 1.9 - s.nivel * 0.15);
              const a = Math.atan2(s.y - e.y, s.x - e.x); const v = 210 * esc * (1 + s.nivel * 0.06);
              s.malas.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5 });
            }
          } else { // tanque
            e.x -= 55 * esc * dt;
            e.disparo -= dt;
            if (e.disparo <= 0 && e.x < w - 10 && e.x > 80) {
              e.disparo = Math.max(1.1, 2.1 - s.nivel * 0.15);
              const a0 = Math.atan2(s.y - e.y, s.x - e.x); const v = 190 * esc;
              for (const da of [-0.3, 0, 0.3]) s.malas.push({ x: e.x, y: e.y, vx: Math.cos(a0 + da) * v, vy: Math.sin(a0 + da) * v, r: 5 });
            }
          }
          // choque con la nave
          if (s.invul <= 0 && (e.x - s.x) ** 2 + (e.y - s.y) ** 2 < (e.r * 0.8 + 11) ** 2) { golpe(s); if (e.tipo === 'dron') e.vida = 0; }
        }

        // ---- jefe ----
        const j = s.jefe;
        if (j) {
          j.t += dt;
          if (j.entra) { j.x -= 120 * dt; if (j.x <= w - 95) j.entra = false; }
          else {
            j.y = h / 2 + Math.sin(j.t * (0.9 + s.nivel * 0.08)) * (h / 2 - 120);
            if (!j.ira && j.vida < j.max / 2) { j.ira = true; s.aviso = '😡 ¡Se enojó!'; s.avisoHasta = s.tiempo + 1.6; }
            j.disparo -= dt;
            if (j.disparo <= 0) {
              j.disparo = (j.ira ? 0.85 : 1.35) / Math.min(1.8, dif * 0.8);
              const a0 = Math.atan2(s.y - j.y, s.x - j.x); const v = 230 * esc;
              const abanico = j.ira ? [-0.5, -0.25, 0, 0.25, 0.5] : [-0.3, 0, 0.3];
              for (const da of abanico) s.malas.push({ x: j.x - 40, y: j.y, vx: Math.cos(a0 + da) * v, vy: Math.sin(a0 + da) * v, r: 6 });
            }
            j.anillo -= dt;
            if (j.anillo <= 0) {
              j.anillo = j.ira ? 3.2 : 5;
              const n = j.ira ? 18 : 12; const v = 150 * esc; const fase = Math.random() * 6;
              for (let i = 0; i < n; i++) { const a = fase + (i / n) * Math.PI * 2; s.malas.push({ x: j.x, y: j.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5 }); }
            }
            if (s.invul <= 0 && (j.x - s.x) ** 2 + (j.y - s.y) ** 2 < (55 + 11) ** 2) golpe(s);
          }
        }

        // ---- balas del jugador ----
        for (const b of s.balas) {
          b.x += b.vx * dt; b.y += b.vy * dt;
          for (const e of s.enemigos) {
            if (e.vida > 0 && (e.x - b.x) ** 2 + (e.y - b.y) ** 2 < (e.r + b.r) ** 2) { e.vida -= 1; b.x = 9999; if (e.vida <= 0) matar(s, e); else s.booms.push({ x: b.x, y: b.y, t: 0, r: 6 }); }
          }
          if (j && s.jefe && !j.entra && (j.x - b.x) ** 2 + (j.y - b.y) ** 2 < (55 + b.r) ** 2) {
            j.vida -= 1; b.x = 9999; s.pts += 2;
            if (j.vida <= 0) {
              s.pts += 800 + s.nivel * 300; s.jefe = null;
              for (let i = 0; i < 8; i++) s.booms.push({ x: j.x + (Math.random() - 0.5) * 100, y: j.y + (Math.random() - 0.5) * 100, t: -i * 0.08, r: 30 });
              s.malas = [];
              s.items.push({ x: j.x, y: j.y, k: 'vida' }, { x: j.x, y: j.y - 40, k: 'bomba' });
              sonar('victoria');
              s.aviso = `${NIVELES[s.nivel % NIVELES.length].emoji} ¡Nivel ${s.nivel + 1} completo!`;
              s.avisoHasta = s.tiempo + 3;
              s.nivel += 1; s.nivelT = -3; s.spawn = 2;
            }
          }
        }
        s.balas = s.balas.filter((b) => b.x < w + 20 && b.x > -20 && b.y > -20 && b.y < h + 20);
        s.enemigos = s.enemigos.filter((e) => e.vida > 0 && e.x > -60);

        // ---- balas enemigas ----
        for (const b of s.malas) {
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (s.invul <= 0 && (b.x - s.x) ** 2 + (b.y - s.y) ** 2 < (b.r + 9) ** 2) { b.x = -999; golpe(s); }
        }
        s.malas = s.malas.filter((b) => b.x > -30 && b.x < w + 30 && b.y > -30 && b.y < h + 30);

        // ---- items ----
        for (const it of s.items) {
          it.x -= 70 * dt;
          if ((it.x - s.x) ** 2 + (it.y - s.y) ** 2 < 30 ** 2) {
            it.x = -999;
            if (it.k === 'arma') s.arma = Math.min(3, s.arma + 1);
            else if (it.k === 'escudo') s.escudo = 9;
            else if (it.k === 'vida') s.vidas = Math.min(5, s.vidas + 1);
            else s.bombas = Math.min(3, s.bombas + 1);
            s.pts += 50;
            sonar('correcto');
          }
        }
        s.items = s.items.filter((i) => i.x > -20);

        s.booms.forEach((b) => { b.t += dt; });
        s.booms = s.booms.filter((b) => b.t < 0.45);
        s.pts += dt * 4;

        if (s.avisoHasta > 0 && s.tiempo > s.avisoHasta) { s.avisoHasta = 0; s.aviso = ''; }
        if (s.vidas <= 0) terminar();
      }

      acum += dt;
      if (acum >= 1 / 30) { acum = 0; setFrame((f) => (f + 1) % 100000); }
      raf.current = requestAnimationFrame(paso);
    };

    const golpe = (s: ReturnType<typeof nuevo>) => {
      if (s.escudo > 0) { s.escudo = 0; s.invul = 1.2; sonar('incorrecto'); return; }
      s.vidas -= 1; s.invul = 2.2; s.arma = Math.max(1, s.arma - 1); s.vibra = 0.35;
      s.booms.push({ x: s.x, y: s.y, t: 0, r: 26 });
      sonar('incorrecto');
    };
    const matar = (s: ReturnType<typeof nuevo>, e: Enemigo) => {
      s.pts += e.tipo === 'tanque' ? 60 : e.tipo === 'cazador' ? 40 : e.tipo === 'roca' ? 20 : 10;
      s.booms.push({ x: e.x, y: e.y, t: 0, r: e.r + 6 });
      if (Math.random() < (e.tipo === 'tanque' ? 0.5 : 0.12)) {
        const r = Math.random();
        s.items.push({ x: e.x, y: e.y, k: r < 0.4 ? 'arma' : r < 0.65 ? 'escudo' : r < 0.82 ? 'bomba' : 'vida' });
      }
      sonar('toque');
    };
    // la bomba limpia todo
    bombaRef.current = () => {
      const s = g.current;
      if (estadoRef.current !== 'jugando' || s.bombas <= 0) return;
      s.bombas -= 1; s.malas = [];
      for (const e of s.enemigos) { e.vida -= 12; if (e.vida <= 0) matar(s, e); }
      if (s.jefe && !s.jefe.entra) s.jefe.vida -= Math.round(s.jefe.max * 0.12);
      s.booms.push({ x: s.x + 60, y: s.y, t: 0, r: 110 });
      s.vibra = 0.4;
      sonar('choque');
    };

    raf.current = requestAnimationFrame(paso);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [estado, terminar, sonar, insets.top]);

  const bombaRef = useRef<() => void>(() => {});

  // En el navegador del celular: que el dedo no haga scroll, zoom ni "tirar para recargar"
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const b = document.body, h = document.documentElement;
    const antes = [b.style.overscrollBehavior, h.style.overscrollBehavior, b.style.touchAction, b.style.overflow];
    b.style.overscrollBehavior = 'none'; h.style.overscrollBehavior = 'none'; b.style.touchAction = 'none'; b.style.overflow = 'hidden';
    const frena = (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); };
    document.addEventListener('touchmove', frena, { passive: false });
    return () => {
      document.removeEventListener('touchmove', frena);
      b.style.overscrollBehavior = antes[0]; h.style.overscrollBehavior = antes[1]; b.style.touchAction = antes[2]; b.style.overflow = antes[3];
    };
  }, []);

  // Teclado en el computador
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const mapa: Record<string, [number, number]> = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    const abajo = (e: KeyboardEvent) => {
      const m = mapa[e.key];
      if (m) { e.preventDefault(); if (m[0]) g.current.dir.x = m[0]; if (m[1]) g.current.dir.y = m[1]; }
      if ((e.key === 'b' || e.key === 'Shift') && estadoRef.current === 'jugando') bombaRef.current();
      if ((e.key === ' ' || e.key === 'Enter') && estadoRef.current !== 'jugando') { e.preventDefault(); empezar(); }
      else if (e.key === ' ') { e.preventDefault(); bombaRef.current(); }
    };
    const arriba = (e: KeyboardEvent) => {
      const m = mapa[e.key];
      if (m) { if (m[0]) g.current.dir.x = 0; if (m[1]) g.current.dir.y = 0; }
    };
    window.addEventListener('keydown', abajo);
    window.addEventListener('keyup', arriba);
    return () => { window.removeEventListener('keydown', abajo); window.removeEventListener('keyup', arriba); };
  }, []);

  const empezar = () => {
    const viejo = g.current.estrellas;
    g.current = nuevo();
    g.current.estrellas = viejo;
    g.current.x = g.current.ox = 70; g.current.y = g.current.oy = tam.current.h / 2;
    g.current.aviso = `${NIVELES[0].emoji} Nivel 1: ${NIVELES[0].nombre}`; g.current.avisoHasta = 2.2;
    sonar('despegue');
    setEstado('jugando');
  };

  // Mover con el dedo: la nave sigue el movimiento (no tapas la nave con el dedo)
  const agarrar = (e: GestureResponderEvent) => { toque.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }; };
  const mover = (e: GestureResponderEvent) => {
    if (estado !== 'jugando') return;
    const nx = e.nativeEvent.pageX, ny = e.nativeEvent.pageY;
    g.current.ox += (nx - toque.current.x) * 1.35;
    g.current.oy += (ny - toque.current.y) * 1.35;
    toque.current = { x: nx, y: ny };
  };

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const s = g.current;
  const { w, h } = tam.current;
  const pts = Math.floor(s.pts);
  const lvl = NIVELES[s.nivel % NIVELES.length];
  const llamita = 1;
  const j = s.jefe;
  const aviso = s.aviso;
  const progreso = Math.max(0, Math.min(1, s.nivelT / DURACION_NIVEL));
  const sacude = s.vibra > 0 ? (Math.random() - 0.5) * 8 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: '#03040D' }}>
      <View
        style={[StyleSheet.absoluteFill, { transform: [{ translateX: sacude }, { translateY: sacude }] }, Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' } as any) : null]}
        onLayout={onLayout}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={agarrar}
        onResponderMove={mover}
      >
        {s.estrellas.map((e, i) => (
          <View key={i} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: e.t * (estado === 'jugando' ? 4 : 1.2), height: e.t, backgroundColor: '#fff', opacity: 0.55, transform: [{ translateX: e.x }, { translateY: e.y }] }} />
        ))}

        {s.items.map((it, i) => (
          <Text key={'i' + i} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, fontSize: 26, transform: [{ translateX: it.x - 14 }, { translateY: it.y - 16 }] }}>{ITEM_EMOJI[it.k]}</Text>
        ))}

        {s.enemigos.map((e) => (
          <View key={e.id} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: e.r * 2, height: e.r * 2, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: e.x - e.r }, { translateY: e.y - e.r }, { rotate: e.tipo === 'roca' ? `${e.ang}deg` : '0deg' }] }}>
            <Text style={{ fontSize: e.r * 1.7, lineHeight: e.r * 2 }}>{EMOJI[e.tipo]}</Text>
            {e.max > 3 && e.vida < e.max && <View style={{ position: 'absolute', top: -4, width: e.r * 1.6, height: 3, backgroundColor: 'rgba(255,255,255,0.2)' }}><View style={{ height: 3, width: `${(e.vida / e.max) * 100}%`, backgroundColor: colors.red }} /></View>}
          </View>
        ))}

        {j && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: 130, height: 130, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: j.x - 65 }, { translateY: j.y - 65 }] }}>
            <Text style={{ fontSize: 110, lineHeight: 130, opacity: j.ira && Math.floor(j.t * 8) % 2 ? 0.75 : 1 }}>{lvl.jefe}</Text>
          </View>
        )}

        {s.malas.map((b, i) => (
          <View key={'m' + i} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: b.r * 2, height: b.r * 2, borderRadius: b.r, backgroundColor: '#FF4D6D', borderWidth: 1.5, borderColor: '#FFD1DA', transform: [{ translateX: b.x - b.r }, { translateY: b.y - b.r }] }} />
        ))}

        {s.balas.map((b, i) => (
          <View key={'b' + i} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: 18, height: 5, borderRadius: 3, backgroundColor: '#7DF9FF', transform: [{ translateX: b.x - 9 }, { translateY: b.y - 2.5 }] }} />
        ))}

        {s.booms.filter((b) => b.t >= 0).map((b, i) => {
          const k = b.t / 0.45;
          const r = b.r * (0.4 + k * 1.1);
          return <View key={'x' + i} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: 40, height: 40, borderRadius: 20, backgroundColor: k < 0.5 ? '#FFE28A' : '#FF8A3D', opacity: 1 - k, transform: [{ translateX: b.x - 20 }, { translateY: b.y - 20 }, { scale: r / 20 }] }} />;
        })}

        {estado !== 'menu' && h > 0 && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: 36, height: 52, opacity: s.invul > 0 && Math.floor(s.invul * 10) % 2 ? 0.3 : 1, transform: [{ translateX: s.x - 18 }, { translateY: s.y - 26 }, { rotate: '90deg' }] }}>
            <NaveFija config={nave} llama={estado === 'jugando'} />
          </View>
        )}
        {estado === 'jugando' && s.escudo > 0 && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: s.x - 30 }, { translateY: s.y - 30 }], width: 60, height: 60, borderRadius: 30, borderWidth: 3, borderColor: '#7DF9FF', backgroundColor: 'rgba(125,249,255,0.15)', opacity: s.escudo < 2 && Math.floor(s.escudo * 6) % 2 ? 0.3 : 1 }} />
        )}
      </View>

      {/* Barra superior */}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 8, left: 14, right: 14 }}>
        <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={volver} style={s2.btnVolver}><Text style={{ color: colors.text, fontWeight: '800' }}>‹ Salir</Text></Pressable>
          {estado === 'jugando' ? (
            <View style={{ alignItems: 'center' }}>
              <Text style={s2.puntos}>⭐ {pts}</Text>
              <Text style={s2.vidas}>{'❤️'.repeat(Math.max(0, s.vidas))}  <Text style={{ color: colors.muted }}>🔫{s.arma}</Text></Text>
            </View>
          ) : <BotonesSonido />}
        </View>
        {estado === 'jugando' && (
          <View style={{ marginTop: 8 }}>
            <Text style={s2.destino}>{lvl.emoji} Nivel {s.nivel + 1}: {lvl.nombre}{j ? '  ·  👹 JEFE' : ''}</Text>
            <View style={s2.barraFondo}>
              {j ? <View style={[s2.barra, { width: `${Math.max(0, (j.vida / j.max) * 100)}%`, backgroundColor: colors.red }]} /> : <View style={[s2.barra, { width: `${progreso * 100}%` }]} />}
            </View>
          </View>
        )}
        {estado === 'jugando' && aviso !== '' && s.tiempo < s.avisoHasta && <Text style={s2.aviso}>{aviso}</Text>}
      </View>

      {estado === 'jugando' && (
        <Pressable onPress={() => bombaRef.current()} style={[s2.bomba, s.bombas <= 0 && { opacity: 0.35 }]} accessibilityLabel="Bomba">
          <Text style={{ fontSize: 30 }}>💣</Text>
          <Text style={s2.bombaN}>{s.bombas}</Text>
        </Pressable>
      )}

      {estado === 'menu' && (
        <View style={s2.panel} pointerEvents="box-none">
          {!bajo && <View style={{ transform: [{ rotate: '90deg' }], marginVertical: 26 }}><Nave config={nave} ancho={56} llama={llamita} /></View>}
          <Text style={s2.titulo}>Misión a Marte</Text>
          <Text style={[s2.texto, bajo && { marginTop: 2, fontSize: 14, lineHeight: 19 }]}>{astronauta.nombre}: tu nave {nave.nombre} dispara sola. Destruye a los invasores, recoge mejoras y vence al jefe de cada mundo.</Text>
          {!bajo && <Text style={s2.ayuda}>🔫 mejora el disparo   🛡️ escudo   ❤️ vida   💣 bomba</Text>}
          <Pressable onPress={() => router.push('/hangar')}><Text style={[s2.ayuda, { color: colors.blue }]}>🛠️ Cambiar mi nave en el Hangar</Text></Pressable>
          <Text style={s2.ayuda}>{Platform.OS === 'web' ? '👆 Arrastra el dedo o usa las flechas · barra espaciadora = bomba' : '👆 Arrastra el dedo para mover la nave · toca 💣 para la bomba'}</Text>
          {record > 0 && <Text style={s2.ayuda}>🏆 Tu récord: {record}</Text>}
          <Pressable onPress={empezar} style={[s2.boton, bajo && { marginTop: 10, paddingVertical: 10 }]}><Text style={s2.botonTxt}>¡Despegar! 🔥</Text></Pressable>
        </View>
      )}

      {estado === 'fin' && (
        <View style={s2.panel} pointerEvents="box-none">
          <Text style={{ fontSize: 64 }}>💥</Text>
          <Text style={s2.titulo}>¡Nave destruida!</Text>
          <Text style={s2.grande}>⭐ {pts}</Text>
          <Text style={s2.texto}>Llegaste al nivel {s.nivel + 1}: {lvl.emoji} {lvl.nombre}</Text>
          {nuevoRecord ? <Text style={[s2.ayuda, { color: colors.green }]}>🏆 ¡Nuevo récord!</Text> : <Text style={s2.ayuda}>🏆 Récord: {record}</Text>}
          <Pressable onPress={empezar} style={s2.boton}><Text style={s2.botonTxt}>Intentar otra vez 🔄</Text></Pressable>
        </View>
      )}
    </View>
  );
}

const s2 = StyleSheet.create({
  btnVolver: { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  puntos: { color: colors.accent, fontSize: 22, fontWeight: '900' },
  vidas: { color: '#fff', fontSize: 14, fontWeight: '800', marginTop: 1 },
  destino: { color: colors.text, fontWeight: '700', fontSize: 13, marginBottom: 5 },
  barraFondo: { height: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, overflow: 'hidden' },
  barra: { height: 6, backgroundColor: colors.accent },
  aviso: { color: colors.accent, fontSize: 22, fontWeight: '900', textAlign: 'center', marginTop: 40 },
  bomba: { position: 'absolute', right: 18, bottom: 28, width: 74, height: 74, borderRadius: 37, backgroundColor: 'rgba(255,92,122,0.28)', borderWidth: 2, borderColor: colors.red, alignItems: 'center', justifyContent: 'center' },
  bombaN: { position: 'absolute', right: 4, top: 2, color: '#fff', fontWeight: '900', backgroundColor: colors.red, borderRadius: 10, minWidth: 20, textAlign: 'center', fontSize: 13, overflow: 'hidden' },
  panel: { position: 'absolute', left: 24, right: 24, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  titulo: { color: colors.text, fontSize: 32, fontWeight: '900', marginTop: 8 },
  grande: { color: colors.accent, fontSize: 44, fontWeight: '900', marginTop: 4 },
  texto: { color: colors.text, fontSize: 16, textAlign: 'center', marginTop: 8, lineHeight: 23, maxWidth: 420 },
  ayuda: { color: colors.muted, fontSize: 14, textAlign: 'center', marginTop: 10 },
  boton: { backgroundColor: colors.primary, paddingHorizontal: 30, paddingVertical: 15, borderRadius: 999, marginTop: 22 },
  botonTxt: { color: '#fff', fontWeight: '900', fontSize: 18 },
});
