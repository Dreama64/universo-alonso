import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Circle, Defs, RadialGradient, Stop, ClipPath, G, Ellipse, Path } from 'react-native-svg';
import { Pantalla, Tarjeta } from '../components/UI';
import Deslizador from '../components/Deslizador';
import { colors, NOMBRE } from '../constants/config';
import { useSonido } from '../context/Sonido';

type Mundo = {
  nombre: string;
  tamano: number; // radio en Tierras
  distancia: number; // UA (Tierra = 1)
  aire: number; // 0-100
  agua: number; // 0-100 % de la superficie
  lunas: number;
  anillos: boolean;
};

const TIERRA: Mundo = { nombre: '', tamano: 1, distancia: 1, aire: 50, agua: 70, lunas: 1, anillos: false };
const MODELOS: { nombre: string; emoji: string; m: Omit<Mundo, 'nombre'> }[] = [
  { nombre: 'Tierra', emoji: '🌍', m: { tamano: 1, distancia: 1, aire: 50, agua: 70, lunas: 1, anillos: false } },
  { nombre: 'Marte', emoji: '🔴', m: { tamano: 0.53, distancia: 1.52, aire: 5, agua: 0, lunas: 2, anillos: false } },
  { nombre: 'Venus', emoji: '🟡', m: { tamano: 0.95, distancia: 0.72, aire: 100, agua: 0, lunas: 0, anillos: false } },
  { nombre: 'Mercurio', emoji: '🌑', m: { tamano: 0.38, distancia: 0.39, aire: 0, agua: 0, lunas: 0, anillos: false } },
];
const CLAVE = 'laboratorio-v1';

// ---------- "Física" simplificada para niños ----------
function calcular(m: Mundo) {
  const gravedad = m.tamano; // con la misma densidad que la Tierra, la gravedad crece con el tamaño
  const retiene = gravedad >= 0.45; // los mundos chicos pierden su aire
  const aire = retiene ? m.aire : Math.min(m.aire, 8);
  const tBase = 278 * Math.pow(m.distancia, -0.5) * Math.pow(0.7, 0.25); // temperatura sin aire (K)
  // efecto invernadero: con aire como el de la Tierra suma ~33 °C; con aire muy espeso (como Venus) muchísimo más
  const efectoInvernadero = aire <= 60 ? 33 * Math.pow(aire / 50, 2) : 47.5 + (aire - 60) * 10;
  const tempC = Math.round(tBase + efectoInvernadero - 273);
  const anio = Math.pow(m.distancia, 1.5); // tercera ley de Kepler
  const hierve = tempC >= 100;
  const congelado = tempC <= -20;
  const aguaReal = hierve ? 0 : m.agua;
  // habitabilidad: puntaje 0-5
  const checks = [
    { ok: tempC >= -10 && tempC <= 45, si: 'Temperatura agradable', no: tempC > 45 ? 'Demasiado caliente' : 'Demasiado frío' },
    { ok: aguaReal >= 10 && !congelado, si: 'Tiene agua líquida', no: hierve ? 'El agua se evaporó' : congelado && m.agua > 0 ? 'El agua está congelada' : 'Casi no tiene agua' },
    { ok: aire >= 25 && aire <= 60, si: 'Aire respirable', no: aire < 25 ? (retiene ? 'Muy poco aire' : 'Muy chico: se le escapa el aire') : 'Aire demasiado espeso' },
    { ok: gravedad >= 0.5 && gravedad <= 2, si: 'Gravedad cómoda', no: gravedad < 0.5 ? 'Gravedad muy débil' : 'Gravedad muy fuerte' },
  ];
  const puntos = checks.filter((c) => c.ok).length;
  let estado: 'lava' | 'desierto' | 'templado' | 'frio' | 'helado';
  if (tempC >= 300) estado = 'lava';
  else if (tempC >= 60) estado = 'desierto';
  else if (tempC > -20) estado = 'templado';
  else if (tempC > -80) estado = 'frio';
  else estado = 'helado';
  return { gravedad, aire, tempC, anio, aguaReal, checks, puntos, estado, retiene, hierve };
}

function veredicto(p: number) {
  if (p === 4) return { emoji: '🌱', texto: '¡Podría tener vida como la Tierra!', color: colors.green };
  if (p === 3) return { emoji: '🦠', texto: 'Quizás vivan microbios muy resistentes', color: '#A8E05F' };
  if (p === 2) return { emoji: '🧑‍🚀', texto: 'Solo con traje espacial y una base', color: colors.accent };
  return { emoji: '☠️', texto: 'Nadie podría vivir aquí', color: colors.red };
}

// ---------- Dibujo del planeta ----------
const MANCHAS = [
  [-0.35, -0.3, 0.32], [0.3, -0.42, 0.22], [0.42, 0.1, 0.3], [-0.1, 0.35, 0.34],
  [-0.55, 0.2, 0.2], [0.1, -0.05, 0.18], [0.6, -0.3, 0.14], [-0.2, -0.65, 0.16],
];

function DibujoMundo({ m, r: info, tam }: { m: Mundo; r: ReturnType<typeof calcular>; tam: number }) {
  const c = tam / 2;
  const R = (tam * 0.2) * Math.pow(m.tamano, 0.55); // crece, pero sin salirse del cuadro
  const paleta: { oceano: string; tierra: string; extra: string } = {
    lava: { oceano: '#3A0A05', tierra: '#C2410C', extra: '#FF9B3D' },
    desierto: { oceano: '#5B6B7A', tierra: '#D9A066', extra: '#B5793F' },
    templado: { oceano: '#2563EB', tierra: info.puntos >= 3 ? '#3DBE6B' : '#A07A55', extra: '#2E9E57' },
    frio: { oceano: '#4F7CC8', tierra: '#C9D6E8', extra: '#8EA4C0' },
    helado: { oceano: '#BFD9F2', tierra: '#EEF4FB', extra: '#D3E3F5' },
  }[info.estado];
  // mundo seco y rocoso (como Marte): tonos rojizos
  if (info.aguaReal === 0 && (info.estado === 'templado' || info.estado === 'frio')) {
    paleta.tierra = '#B5532E';
    paleta.extra = '#8E3B1E';
  }
  const fondo = info.aguaReal > 0 || info.estado === 'helado' ? paleta.oceano : paleta.tierra;
  // la proporción de tierra firme decide cuántas manchas de continente se dibujan
  const tierraFirme = info.estado === 'helado' ? 1 : 1 - info.aguaReal / 100;
  const nManchas = info.aguaReal === 0 ? 0 : Math.round(tierraFirme * MANCHAS.length + 0.4);
  const casquete = info.tempC < 30 ? Math.min(0.5, Math.max(0.1, (30 - info.tempC) / 320)) : 0;
  const nubes = info.aire / 100;
  const solR = Math.max(10, 34 / Math.sqrt(m.distancia));

  return (
    <Svg width={tam} height={tam}>
      <Defs>
        <ClipPath id="clipMundo"><Circle cx={c} cy={c} r={R} /></ClipPath>
        <RadialGradient id="sombra" cx="35%" cy="35%" r="75%">
          <Stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000" stopOpacity="0.65" />
        </RadialGradient>
        <RadialGradient id="solLab" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFF6C2" />
          <Stop offset="0.6" stopColor="#FFC94D" />
          <Stop offset="1" stopColor="#FF8A2B" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="atmos" cx="50%" cy="50%" r="50%">
          <Stop offset="0.82" stopColor="#7FD3FF" stopOpacity="0" />
          <Stop offset="1" stopColor="#7FD3FF" stopOpacity={0.15 + nubes * 0.5} />
        </RadialGradient>
      </Defs>

      {/* Sol: se ve más grande mientras más cerca está el planeta */}
      <Circle cx={-solR * 0.2} cy={tam * 0.18} r={solR * 1.6} fill="url(#solLab)" />

      {m.anillos && (
        <Path d={`M ${c - R * 1.9} ${c} A ${R * 1.9} ${R * 0.45} 0 0 1 ${c + R * 1.9} ${c}`} stroke="#D9C38F" strokeWidth={R * 0.16} fill="none" opacity={0.8} />
      )}
      {info.aire > 0 && <Circle cx={c} cy={c} r={R * 1.12} fill="url(#atmos)" />}

      <Circle cx={c} cy={c} r={R} fill={fondo} />
      <G clipPath="url(#clipMundo)">
        {MANCHAS.slice(0, nManchas).map(([dx, dy, rr], k) => (
          <G key={k}>
            <Circle cx={c + dx * R} cy={c + dy * R} r={rr * R * 1.25} fill={paleta.tierra} />
            <Circle cx={c + dx * R + rr * R * 0.4} cy={c + dy * R + rr * R * 0.3} r={rr * R * 0.7} fill={paleta.extra} opacity={0.7} />
          </G>
        ))}
        {info.aguaReal === 0 && info.estado !== 'helado' && [0, 1, 2, 3, 4].map((k) => (
          <Circle key={'cr' + k} cx={c + MANCHAS[k][0] * R} cy={c + MANCHAS[k][1] * R} r={MANCHAS[k][2] * R * 0.45} fill="#000" opacity={0.12} />
        ))}
        {info.estado === 'lava' && [0, 2, 3, 5].map((k) => (
          <Path key={'lv' + k} d={`M ${c + MANCHAS[k][0] * R - R * 0.2} ${c + MANCHAS[k][1] * R} q ${R * 0.15} ${-R * 0.1} ${R * 0.4} ${R * 0.05}`} stroke="#FFD34D" strokeWidth={2.5} fill="none" />
        ))}
        {casquete > 0 && (
          <G>
            <Ellipse cx={c} cy={c - R} rx={R} ry={R * casquete} fill="#F4F8FF" />
            <Ellipse cx={c} cy={c + R} rx={R} ry={R * casquete * 0.8} fill="#F4F8FF" />
          </G>
        )}
        {nubes > 0.05 && [[-0.4, -0.15, 0.5], [0.25, 0.25, 0.6], [0.1, -0.5, 0.4], [-0.2, 0.55, 0.45]].map(([dx, dy, w], k) => (
          <Ellipse key={'n' + k} cx={c + dx * R} cy={c + dy * R} rx={w * R} ry={w * R * 0.18} fill={info.estado === 'lava' || info.aire > 85 ? '#E8D9A8' : '#fff'} opacity={Math.min(0.9, nubes * 0.9)} />
        ))}
        <Circle cx={c} cy={c} r={R} fill="url(#sombra)" />
      </G>

      {m.anillos && (
        <Path d={`M ${c - R * 1.9} ${c} A ${R * 1.9} ${R * 0.45} 0 0 0 ${c + R * 1.9} ${c}`} stroke="#E9D7A8" strokeWidth={R * 0.16} fill="none" />
      )}
      {Array.from({ length: m.lunas }, (_, k) => {
        const ang = -0.6 + k * 1.55;
        const dist = R * (1.55 + k * 0.28);
        return <Circle key={'l' + k} cx={c + dist * Math.cos(ang)} cy={c + dist * Math.sin(ang) * 0.6} r={Math.max(3, R * 0.11)} fill="#C9C4BA" />;
      })}
    </Svg>
  );
}

// ---------- Pantalla ----------
export default function Laboratorio() {
  const { width } = useWindowDimensions();
  const { sonar } = useSonido();
  const [m, setM] = useState<Mundo>({ ...TIERRA, nombre: `Planeta ${NOMBRE}` });
  const [cargado, setCargado] = useState(false);
  const info = useMemo(() => calcular(m), [m]);
  const v = veredicto(info.puntos);
  const ancho = width > 700;
  const tamDibujo = Math.min(ancho ? 360 : width - 72, 360);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE).then((x) => { if (x) setM((a) => ({ ...a, ...JSON.parse(x) })); }).catch(() => {}).finally(() => setCargado(true));
  }, []);
  useEffect(() => { if (cargado) AsyncStorage.setItem(CLAVE, JSON.stringify(m)).catch(() => {}); }, [m, cargado]);

  // sonido cuando el mundo pasa a ser habitable
  const [antes, setAntes] = useState(info.puntos);
  useEffect(() => {
    if (info.puntos === 4 && antes < 4) sonar('victoria');
    setAntes(info.puntos);
  }, [info.puntos]);

  const cambiar = (c: Partial<Mundo>) => setM((a) => ({ ...a, ...c }));
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const fmt = (n: number, d = 1) => n.toLocaleString('es-CL', { maximumFractionDigits: d });

  const dibujo = (
    <Tarjeta style={{ alignItems: 'center', paddingVertical: 12 }}>
      <TextInput value={m.nombre} onChangeText={(t) => cambiar({ nombre: t })} maxLength={24} style={s.nombre} placeholder="Ponle nombre" placeholderTextColor="#4A5580" />
      <View style={{ backgroundColor: '#03040D', borderRadius: 16, overflow: 'hidden' }}>
        <DibujoMundo m={m} r={info} tam={tamDibujo} />
      </View>
      <View style={[s.veredicto, { borderColor: v.color }]}>
        <Text style={{ fontSize: 26 }}>{v.emoji}</Text>
        <Text style={[s.veredictoTxt, { color: v.color }]}>{v.texto}</Text>
      </View>
      <View style={s.grid}>
        {[
          ['🌡️ Temperatura', `${info.tempC} °C`],
          ['⚖️ Gravedad', `${fmt(info.gravedad)} × Tierra`],
          ['📅 Un año dura', info.anio < 0.95 ? `${Math.round(info.anio * 365)} días` : info.anio < 1.05 ? '1 año' : `${fmt(info.anio)} años`],
          ['🧍 40 kg pesarían', `${fmt(40 * info.gravedad, 0)} kg`],
        ].map(([l, val]) => (
          <View key={l} style={s.dato}><Text style={s.datoLabel}>{l}</Text><Text style={s.datoValor}>{val}</Text></View>
        ))}
      </View>
      <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
        {info.checks.map((c) => (
          <Text key={c.si} style={[s.check, { color: c.ok ? colors.green : colors.muted }]}>{c.ok ? '✅' : '❌'}  {c.ok ? c.si : c.no}</Text>
        ))}
      </View>
    </Tarjeta>
  );

  const controles = (
    <Tarjeta>
      <Text style={s.label}>🎛️ CONTROLES DEL MUNDO</Text>
      <Deslizador etiqueta="Tamaño" valor={m.tamano} min={0.3} max={3} paso={0.05} onChange={(x) => cambiar({ tamano: x })}
        formato={(x) => `${fmt(x, 2)} × Tierra`} izquierda="Como la Luna" derecha="Supertierra" color={colors.blue} />
      <Deslizador etiqueta="Distancia al Sol" valor={m.distancia} min={0.3} max={5} paso={0.05} onChange={(x) => cambiar({ distancia: x })}
        formato={(x) => `${fmt(x, 2)} × la de la Tierra`} izquierda="☀️ Muy cerca" derecha="Muy lejos 🥶" color={colors.accent} />
      <Deslizador etiqueta="Aire (atmósfera)" valor={m.aire} min={0} max={100} paso={1} onChange={(x) => cambiar({ aire: x })}
        formato={(x) => (x === 0 ? 'Nada' : x < 25 ? 'Muy poco' : x <= 60 ? 'Normal' : 'Muy espeso')} izquierda="Sin aire" derecha="Aire espeso" color="#7FD3FF" />
      <Deslizador etiqueta="Agua" valor={m.agua} min={0} max={100} paso={1} onChange={(x) => cambiar({ agua: x })}
        formato={(x) => `${Math.round(x)} % de océano`} izquierda="Desierto" derecha="Todo océano" color="#2563EB" />
      <Deslizador etiqueta="Lunas" valor={m.lunas} min={0} max={4} paso={1} onChange={(x) => { cambiar({ lunas: x }); sonar('toque'); }}
        formato={(x) => String(x)} color="#C9C4BA" />
      <Pressable onPress={() => { cambiar({ anillos: !m.anillos }); sonar('planeta'); }} style={[s.toggle, m.anillos && s.toggleOn]}>
        <Text style={s.toggleTxt}>🪐 Anillos: {m.anillos ? 'sí' : 'no'}</Text>
      </Pressable>

      <Text style={[s.label, { marginTop: 16 }]}>📋 COPIAR UN PLANETA REAL</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {MODELOS.map((x) => (
          <Pressable key={x.nombre} onPress={() => { setM((a) => ({ ...a, ...x.m })); sonar('boton'); }} style={s.chip}>
            <Text style={s.chipTxt}>{x.emoji} {x.nombre}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.nota}>Prueba copiar Venus y quitarle aire, o alejar Marte y darle más tamaño. 😉</Text>
    </Tarjeta>
  );

  return (
    <Pantalla>
      <Pressable onPress={volver} style={s.volver}><Text style={{ color: colors.text, fontWeight: '800' }}>‹ Volver</Text></Pressable>
      <Text style={s.titulo}>Laboratorio de mundos</Text>
      <Text style={s.sub}>Mueve los controles y crea tu propio planeta. ¿Lograrás que tenga vida?</Text>
      {ancho ? (
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>{dibujo}</View>
          <View style={{ flex: 1 }}>{controles}</View>
        </View>
      ) : (
        <>{dibujo}{controles}</>
      )}
      <Text style={s.nota}>Es una versión simplificada de la ciencia real: sirve para entender la idea, no para viajar. 🚀</Text>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  volver: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, marginBottom: 12 },
  titulo: { color: colors.text, fontSize: 28, fontWeight: '900' },
  sub: { color: colors.muted, fontSize: 15, marginTop: 4, marginBottom: 14 },
  label: { color: colors.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 12 },
  nombre: { color: colors.accent, fontSize: 22, fontWeight: '900', textAlign: 'center', marginBottom: 10, alignSelf: 'stretch' },
  veredicto: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 2, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8, marginTop: 12 },
  veredictoTxt: { fontSize: 15, fontWeight: '900', flexShrink: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'stretch', marginTop: 12 },
  dato: { width: '50%', padding: 5 },
  datoLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  datoValor: { color: colors.text, fontSize: 16, fontWeight: '900', marginTop: 2 },
  check: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  toggle: { alignSelf: 'flex-start', borderWidth: 1.5, borderColor: colors.cardBorder, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  toggleOn: { backgroundColor: 'rgba(217,195,143,0.25)', borderColor: '#D9C38F' },
  toggleTxt: { color: colors.text, fontWeight: '800' },
  chip: { borderWidth: 1.5, borderColor: colors.cardBorder, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipTxt: { color: colors.text, fontWeight: '700' },
  nota: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 10 },
});
