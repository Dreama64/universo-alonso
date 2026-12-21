import React from 'react';
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { router, Href } from 'expo-router';
import { Pantalla, Tarjeta } from '../../components/UI';
import { colors, NOMBRE, DE_PARTE_DE, MENSAJE } from '../../constants/config';
import { PLANETAS } from '../../constants/planetas';
import LunaHoy from '../../components/LunaHoy';
import MensajeSecreto from '../../components/MensajeSecreto';
import Astronauta from '../../components/Astronauta';
import { useHangar } from '../../context/Hangar';
import { useSonido } from '../../context/Sonido';
import BotonesSonido from '../../components/BotonesSonido';

function diasParaNavidad() {
  const hoy = new Date();
  const y = hoy.getMonth() === 11 && hoy.getDate() > 25 ? hoy.getFullYear() + 1 : hoy.getFullYear();
  const navidad = new Date(y, 11, 25);
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((navidad.getTime() - inicioHoy.getTime()) / 86400000);
}

const SECCIONES: { titulo: string; desc: string; emoji: string; ruta: Href; color: string }[] = [
  { titulo: 'Misión a Marte', desc: 'Juego de naves: dispara, esquiva y vence jefes', emoji: '🚀', ruta: '/mision', color: '#FF7A45' },
  { titulo: 'Hangar', desc: 'Diseña tu astronauta y tu nave', emoji: '🛠️', ruta: '/hangar', color: '#B68CFF' },
  { titulo: 'Planetas en 3D', desc: 'Gíralos, acércate y míralos de cerca', emoji: '🪐', ruta: '/planetas3d', color: '#4DB8FF' },
  { titulo: 'Laboratorio de mundos', desc: 'Crea tu planeta: ¿tendrá vida?', emoji: '🧪', ruta: '/laboratorio', color: '#3DDC97' },
  { titulo: 'Estrellas', desc: 'Gigantes, supernovas y el cielo de Chile', emoji: '🌟', ruta: '/estrellas', color: '#FF6FD8' },
  { titulo: 'Sistema Solar', desc: 'Toca los planetas y descubre sus secretos', emoji: '🪐', ruta: '/planetas', color: '#7C5CFF' },
  { titulo: 'Mi peso y edad', desc: '¿Cuánto pesarías en Júpiter?', emoji: '⚖️', ruta: '/peso', color: '#3DDC97' },
  { titulo: 'Quiz espacial', desc: 'Gana medallas de astronauta', emoji: '🏆', ruta: '/quiz', color: '#FFC94D' },
  { titulo: 'El espacio en vivo', desc: 'Foto de la NASA y la Estación Espacial', emoji: '🛰️', ruta: '/cielo', color: '#4DB8FF' },
];

export default function Inicio() {
  const { width } = useWindowDimensions();
  const columnas = width > 700 ? 2 : 1;
  const dias = diasParaNavidad();
  const hoy = new Date();
  const diaDelAnio = Math.floor((hoy.getTime() - new Date(hoy.getFullYear(), 0, 0).getTime()) / 86400000);
  const planetaDelDia = PLANETAS[diaDelAnio % PLANETAS.length];
  const { astronauta, nave } = useHangar();
  const { sonar } = useSonido();

  return (
    <Pantalla>
      <Pressable onPress={() => router.push('/hangar')} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18 }}>
        <View style={{ flex: 1 }}>
          <Text style={s.hola}>¡Hola, {NOMBRE}! 👋</Text>
          <Text style={[s.bienvenida, { marginBottom: 0 }]}>{astronauta.nombre} · nave {nave.nombre}</Text>
        </View>
        <Astronauta config={astronauta} ancho={64} />
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: -6, marginBottom: 14 }}>
        <Text style={{ color: colors.muted, fontSize: 13 }}>Sonidos y música espacial</Text>
        <BotonesSonido />
      </View>

      <Tarjeta style={{ borderColor: '#3B2E6B', backgroundColor: 'rgba(40,24,80,0.9)' }}>
        <Text style={s.navidadTitulo}>
          {dias === 0 ? '🎄 ¡Hoy es Navidad! 🎄' : dias <= 30 ? `🎄 Faltan ${dias} ${dias === 1 ? 'día' : 'días'} para Navidad` : '🎁 Un regalo para ti'}
        </Text>
        <Text style={s.mensaje}>{MENSAJE}</Text>
        <Text style={s.firma}>Con cariño, {DE_PARTE_DE} ❤️</Text>
      </Tarjeta>

      <MensajeSecreto />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 }}>
        {SECCIONES.map((sec) => (
          <View key={sec.titulo} style={{ width: `${100 / columnas}%`, paddingHorizontal: 6 }}>
            <Pressable onPress={() => { sonar('boton'); ['/mision', '/hangar', '/laboratorio', '/estrellas', '/planetas3d'].includes(sec.ruta as string) ? router.push(sec.ruta) : router.navigate(sec.ruta); }} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
              <Tarjeta style={{ flexDirection: 'row', alignItems: 'center', borderLeftWidth: 4, borderLeftColor: sec.color }}>
                <Text style={{ fontSize: 38, marginRight: 14 }}>{sec.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.secTitulo}>{sec.titulo}</Text>
                  <Text style={s.secDesc}>{sec.desc}</Text>
                </View>
                <Text style={{ color: colors.muted, fontSize: 22 }}>›</Text>
              </Tarjeta>
            </Pressable>
          </View>
        ))}
      </View>

      <LunaHoy />

      <Tarjeta>
        <Text style={s.label}>✨ DATO DEL DÍA · {planetaDelDia.nombre.toUpperCase()}</Text>
        <Text style={s.dato}>{planetaDelDia.datoCurioso}</Text>
      </Tarjeta>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  hola: { color: colors.text, fontSize: 32, fontWeight: '900' },
  bienvenida: { color: colors.muted, fontSize: 16, marginBottom: 18, marginTop: 2 },
  navidadTitulo: { color: colors.accent, fontSize: 19, fontWeight: '800', marginBottom: 8 },
  mensaje: { color: colors.text, fontSize: 15, lineHeight: 22 },
  firma: { color: '#C9B8FF', fontSize: 14, fontWeight: '700', marginTop: 10, textAlign: 'right' },
  secTitulo: { color: colors.text, fontSize: 18, fontWeight: '800' },
  secDesc: { color: colors.muted, fontSize: 13, marginTop: 2 },
  label: { color: colors.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 6 },
  dato: { color: colors.text, fontSize: 16, lineHeight: 23 },
});
