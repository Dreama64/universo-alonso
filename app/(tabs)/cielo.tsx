import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable, ActivityIndicator, Linking, useWindowDimensions } from 'react-native';
import Svg, { Rect, Line, Circle, Polyline, Text as SvgText } from 'react-native-svg';
import { Pantalla, Titulo, Tarjeta } from '../../components/UI';
import { colors, NASA_API_KEY } from '../../constants/config';

// ---------- Foto astronómica del día (NASA APOD) ----------
type Apod = { title: string; explanation: string; url: string; hdurl?: string; media_type: string; thumbnail_url?: string; date: string; copyright?: string };

function FotoDelDia({ ancho }: { ancho: number }) {
  const [foto, setFoto] = useState<Apod | null>(null);
  const [error, setError] = useState(false);
  const [verTexto, setVerTexto] = useState(false);

  useEffect(() => {
    fetch(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}&thumbs=true`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(setFoto)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <Tarjeta>
        <Text style={s.label}>📷 FOTO DEL DÍA DE LA NASA</Text>
        <Text style={s.texto}>Hoy no pudimos traer la foto (puede que no haya internet o la NASA esté ocupada). ¡Vuelve a intentarlo más tarde!</Text>
      </Tarjeta>
    );
  }
  if (!foto) {
    return <Tarjeta style={{ alignItems: 'center', paddingVertical: 40 }}><ActivityIndicator color={colors.accent} /><Text style={[s.texto, { marginTop: 10 }]}>Pidiendo la foto a la NASA...</Text></Tarjeta>;
  }

  const imagen = foto.media_type === 'image' ? foto.url : foto.thumbnail_url;
  return (
    <Tarjeta style={{ padding: 0, overflow: 'hidden' }}>
      {imagen ? (
        <Pressable onPress={() => Linking.openURL(foto.hdurl || foto.url)}>
          <Image source={{ uri: imagen }} style={{ width: ancho, height: ancho * 0.75, backgroundColor: '#000' }} resizeMode="cover" />
        </Pressable>
      ) : null}
      <View style={{ padding: 18 }}>
        <Text style={s.label}>📷 FOTO DEL DÍA DE LA NASA · {foto.date.split('-').reverse().join('-')}</Text>
        <Text style={s.tituloFoto}>{foto.title}</Text>
        {foto.media_type !== 'image' && (
          <Pressable onPress={() => Linking.openURL(foto.url)}><Text style={[s.texto, { color: colors.blue, marginTop: 6 }]}>▶️ Hoy es un video: tócalo para verlo</Text></Pressable>
        )}
        {foto.copyright ? <Text style={s.muted}>Crédito: {foto.copyright.trim()}</Text> : null}
        <Pressable onPress={() => setVerTexto((v) => !v)}>
          <Text style={[s.texto, { color: colors.blue, marginTop: 10 }]}>{verTexto ? 'Ocultar explicación' : 'Ver explicación (en inglés) 🇬🇧'}</Text>
        </Pressable>
        {verTexto && <Text style={[s.texto, { marginTop: 8 }]}>{foto.explanation}</Text>}
        <Text style={[s.muted, { marginTop: 10 }]}>Cada día hay una foto nueva. ¡Vuelve mañana!</Text>
      </View>
    </Tarjeta>
  );
}

// ---------- Estación Espacial Internacional en vivo ----------
type Iss = { latitude: number; longitude: number; altitude: number; velocity: number; visibility: string };
const CHILE = { lat: -33.45, lon: -70.66 };

function distanciaKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function nombrePais(code: string) {
  if (!code || code === '??') return null;
  try {
    // @ts-ignore DisplayNames puede no existir en todos los dispositivos
    const dn = new Intl.DisplayNames(['es'], { type: 'region' });
    return dn.of(code.toUpperCase()) as string;
  } catch {
    return code.toUpperCase();
  }
}

function EstacionEspacial({ ancho }: { ancho: number }) {
  const [iss, setIss] = useState<Iss | null>(null);
  const [error, setError] = useState(false);
  const [lugar, setLugar] = useState<string | null>(null);
  const [rastro, setRastro] = useState<{ lat: number; lon: number }[]>([]);
  const ultimoPais = useRef(0);

  useEffect(() => {
    let vivo = true;
    const cargar = async () => {
      try {
        const r = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
        if (!r.ok) throw new Error();
        const d: Iss = await r.json();
        if (!vivo) return;
        setIss(d); setError(false);
        setRastro((prev) => [...prev.slice(-120), { lat: d.latitude, lon: d.longitude }]);
        if (Date.now() - ultimoPais.current > 20000) {
          ultimoPais.current = Date.now();
          fetch(`https://api.wheretheiss.at/v1/coordinates/${d.latitude},${d.longitude}`)
            .then((x) => x.json())
            .then((c) => vivo && setLugar(nombrePais(c.country_code)))
            .catch(() => {});
        }
      } catch {
        if (vivo) setError(true);
      }
    };
    cargar();
    const id = setInterval(cargar, 5000);
    return () => { vivo = false; clearInterval(id); };
  }, []);

  const w = ancho - 36, h = w / 2;
  const px = (lon: number) => ((lon + 180) / 360) * w;
  const py = (lat: number) => ((90 - lat) / 180) * h;

  // Cortar la línea del rastro cuando cruza de un borde del mapa al otro
  const tramos: string[] = [];
  let actual: string[] = [];
  rastro.forEach((p, i) => {
    if (i > 0 && Math.abs(p.lon - rastro[i - 1].lon) > 180) { tramos.push(actual.join(' ')); actual = []; }
    actual.push(`${px(p.lon)},${py(p.lat)}`);
  });
  tramos.push(actual.join(' '));

  return (
    <Tarjeta>
      <Text style={s.label}>🛰️ ESTACIÓN ESPACIAL INTERNACIONAL · EN VIVO</Text>
      {error && !iss ? (
        <Text style={s.texto}>No pudimos conectarnos con la estación. Revisa tu internet.</Text>
      ) : !iss ? (
        <ActivityIndicator color={colors.accent} style={{ marginVertical: 30 }} />
      ) : (
        <>
          <Text style={s.tituloFoto}>{lugar ? `Ahora está sobre ${lugar}` : 'Ahora está sobre el océano 🌊'}</Text>
          <View style={{ marginVertical: 12, borderRadius: 12, overflow: 'hidden' }}>
            <Svg width={w} height={h}>
              <Rect x={0} y={0} width={w} height={h} fill="#0A1A3F" />
              {[-60, -30, 0, 30, 60].map((lat) => <Line key={'la' + lat} x1={0} x2={w} y1={py(lat)} y2={py(lat)} stroke={lat === 0 ? '#2E4A8A' : '#1A2C5C'} strokeWidth={1} />)}
              {[-120, -60, 0, 60, 120].map((lon) => <Line key={'lo' + lon} y1={0} y2={h} x1={px(lon)} x2={px(lon)} stroke="#1A2C5C" strokeWidth={1} />)}
              {tramos.map((pts, i) => pts.includes(' ') ? <Polyline key={i} points={pts} stroke={colors.accent} strokeWidth={2} fill="none" strokeDasharray="4,3" /> : null)}
              <Circle cx={px(CHILE.lon)} cy={py(CHILE.lat)} r={4} fill={colors.red} />
              <SvgText x={px(CHILE.lon) + 7} y={py(CHILE.lat) + 4} fill="#fff" fontSize={11} fontWeight="bold">Chile</SvgText>
              <Circle cx={px(iss.longitude)} cy={py(iss.latitude)} r={10} fill={colors.accent} opacity={0.3} />
              <Circle cx={px(iss.longitude)} cy={py(iss.latitude)} r={5} fill={colors.accent} />
            </Svg>
          </View>
          <View style={s.grid}>
            <View style={s.dato}><Text style={s.datoLabel}>Velocidad</Text><Text style={s.datoValor}>{Math.round(iss.velocity).toLocaleString('es-CL')} km/h</Text></View>
            <View style={s.dato}><Text style={s.datoLabel}>Altura</Text><Text style={s.datoValor}>{Math.round(iss.altitude)} km</Text></View>
            <View style={s.dato}><Text style={s.datoLabel}>Distancia a Chile</Text><Text style={s.datoValor}>{Math.round(distanciaKm(CHILE, { lat: iss.latitude, lon: iss.longitude })).toLocaleString('es-CL')} km</Text></View>
            <View style={s.dato}><Text style={s.datoLabel}>Allá es de</Text><Text style={s.datoValor}>{iss.visibility === 'daylight' ? '☀️ Día' : '🌙 Noche'}</Text></View>
          </View>
          <Text style={[s.muted, { marginTop: 8 }]}>Se actualiza cada 5 segundos. Da una vuelta completa a la Tierra cada 90 minutos: ¡los astronautas ven 16 amaneceres al día!</Text>
        </>
      )}
    </Tarjeta>
  );
}

export default function Cielo() {
  const { width } = useWindowDimensions();
  const ancho = Math.min(width, 900) - (width > 700 ? 64 : 36);
  return (
    <Pantalla>
      <Titulo sub="Datos reales, directo desde el espacio">El espacio en vivo</Titulo>
      <EstacionEspacial ancho={ancho} />
      <FotoDelDia ancho={ancho} />
    </Pantalla>
  );
}

const s = StyleSheet.create({
  label: { color: colors.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 6 },
  tituloFoto: { color: colors.text, fontSize: 20, fontWeight: '900' },
  texto: { color: colors.text, fontSize: 15, lineHeight: 22 },
  muted: { color: colors.muted, fontSize: 13, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  dato: { width: '50%', padding: 4 },
  datoLabel: { color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  datoValor: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 2 },
});
