import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pantalla, Tarjeta } from '../components/UI';
import Nave from '../components/Nave';
import Astronauta from '../components/Astronauta';
import { colors } from '../constants/config';
import { useHangar, ConfigAstronauta, ConfigNave } from '../context/Hangar';
import { useSonido } from '../context/Sonido';

const COLORES_TRAJE = ['#F2F4FA', '#FF8A3D', '#4DB8FF', '#3DDC97', '#B68CFF', '#FF5C7A', '#FFD34D', '#3A4466'];
const COLORES_VISOR = ['#FFB347', '#4DE3FF', '#7CFF8A', '#FF6FD8', '#C0C8E0', '#9B6BFF'];
const COLORES_NAVE = ['#E9ECF5', '#FF5C7A', '#4DB8FF', '#3DDC97', '#FFC94D', '#B68CFF', '#2B3354', '#FF8A3D'];
const COLORES_LLAMA = ['#FF9B3D', '#4DB8FF', '#7CFF8A', '#FF4DD2', '#B68CFF'];

const NOMBRES_NAVE = ['Halcón Austral', 'Cóndor Estelar', 'Cometa Veloz', 'Cruz del Sur I', 'Atacama X', 'Relámpago Cósmico', 'Pudú Galáctico', 'Andes-7'];

function Colores({ lista, valor, onChange }: { lista: string[]; valor: string; onChange: (c: string) => void }) {
  const { sonar } = useSonido();
  return (
    <View style={s.filaWrap}>
      {lista.map((c) => (
        <Pressable key={c} onPress={() => { onChange(c); sonar('toque'); }} style={[s.color, { backgroundColor: c }, valor === c && s.colorActivo]} />
      ))}
    </View>
  );
}

function Opciones<T extends string>({ lista, valor, onChange }: { lista: [T, string][]; valor: T; onChange: (v: T) => void }) {
  const { sonar } = useSonido();
  return (
    <View style={s.filaWrap}>
      {lista.map(([v, l]) => (
        <Pressable key={v} onPress={() => { onChange(v); sonar('toque'); }} style={[s.chip, valor === v && s.chipActivo]}>
          <Text style={[s.chipTxt, valor === v && { color: '#fff' }]}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <Text style={s.label}>{children}</Text>;
}

function rangoQuiz(p: number) {
  if (p >= 10) return 'Comandante Galáctico';
  if (p >= 7) return 'Astronauta';
  if (p >= 4) return 'Cadete Espacial';
  return 'Explorador';
}

export default function HangarPantalla() {
  const { width } = useWindowDimensions();
  const { astronauta, nave, setAstronauta, setNave } = useHangar();
  const [modo, setModo] = useState<'astronauta' | 'nave'>('astronauta');
  const { sonar } = useSonido();
  const [quiz, setQuiz] = useState(0);
  const [mision, setMision] = useState(0);
  const ancho = width > 700;

  useEffect(() => {
    AsyncStorage.multiGet(['quiz-record-v1', 'mision-record-v1'])
      .then((r) => { setQuiz(parseInt(r[0][1] || '0') || 0); setMision(parseInt(r[1][1] || '0') || 0); })
      .catch(() => {});
  }, []);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const numero = String(Math.abs([...astronauta.nombre].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 9000 + 1000);

  const vistaPrevia = (
    <Tarjeta style={{ alignItems: 'center', paddingVertical: 22 }}>
      {modo === 'astronauta' ? <Astronauta config={astronauta} ancho={150} /> : <Nave config={nave} ancho={130} llama={1} />}
      <Text style={s.nombrePrevia}>{modo === 'astronauta' ? astronauta.nombre || 'Sin nombre' : nave.nombre || 'Sin nombre'}</Text>
    </Tarjeta>
  );

  const editor = modo === 'astronauta' ? (
    <Tarjeta>
      <Label>Nombre de astronauta</Label>
      <TextInput value={astronauta.nombre} onChangeText={(v) => setAstronauta({ nombre: v })} maxLength={24} style={s.input} placeholderTextColor="#4A5580" placeholder="Comandante..." />
      <Label>Color del traje</Label>
      <Colores lista={COLORES_TRAJE} valor={astronauta.traje} onChange={(c) => setAstronauta({ traje: c })} />
      <Label>Color del visor</Label>
      <Colores lista={COLORES_VISOR} valor={astronauta.visor} onChange={(c) => setAstronauta({ visor: c })} />
      <Label>Insignia</Label>
      <Opciones<ConfigAstronauta['insignia']> lista={[['estrella', '⭐ Estrella'], ['planeta', '🪐 Planeta'], ['rayo', '⚡ Rayo'], ['corazon', '❤️ Corazón']]} valor={astronauta.insignia} onChange={(v) => setAstronauta({ insignia: v })} />
      <Label>Casco</Label>
      <Opciones<'no' | 'si'> lista={[['no', 'Normal'], ['si', 'Con antena 📡']]} valor={astronauta.antena ? 'si' : 'no'} onChange={(v) => setAstronauta({ antena: v === 'si' })} />
    </Tarjeta>
  ) : (
    <Tarjeta>
      <Label>Nombre de la nave</Label>
      <TextInput value={nave.nombre} onChangeText={(v) => setNave({ nombre: v })} maxLength={24} style={s.input} placeholderTextColor="#4A5580" placeholder="Nombre..." />
      <Pressable onPress={() => { sonar('planeta'); setNave({ nombre: NOMBRES_NAVE.filter((n) => n !== nave.nombre)[Math.floor(Math.random() * (NOMBRES_NAVE.length - 1))] }); }}>
        <Text style={s.link}>🎲 Darme un nombre al azar</Text>
      </Pressable>
      <Label>Forma</Label>
      <Opciones<ConfigNave['cuerpo']> lista={[['clasica', 'Clásica'], ['capsula', 'Cápsula'], ['flecha', 'Flecha']]} valor={nave.cuerpo} onChange={(v) => setNave({ cuerpo: v })} />
      <Label>Alas</Label>
      <Opciones<ConfigNave['alas']> lista={[['triangulo', 'Triangulares'], ['curvas', 'Curvas'], ['dobles', 'Dobles']]} valor={nave.alas} onChange={(v) => setNave({ alas: v })} />
      <Label>Color de la nave</Label>
      <Colores lista={COLORES_NAVE} valor={nave.color} onChange={(c) => setNave({ color: c })} />
      <Label>Color de alas y franja</Label>
      <Colores lista={COLORES_NAVE} valor={nave.franja} onChange={(c) => setNave({ franja: c })} />
      <Label>Color del fuego</Label>
      <Colores lista={COLORES_LLAMA} valor={nave.llama} onChange={(c) => setNave({ llama: c })} />
    </Tarjeta>
  );

  return (
    <Pantalla>
      <Pressable onPress={volver} style={s.volver}><Text style={{ color: colors.text, fontWeight: '800' }}>‹ Volver</Text></Pressable>
      <Text style={s.titulo}>Hangar</Text>
      <Text style={s.sub}>Diseña tu astronauta y tu nave. ¡Tu nave es la que vuela en la Misión a Marte!</Text>

      <View style={s.selector}>
        {(['astronauta', 'nave'] as const).map((m) => (
          <Pressable key={m} onPress={() => { setModo(m); sonar('boton'); }} style={[s.opcion, modo === m && s.opcionActiva]}>
            <Text style={[s.opcionTxt, modo === m && { color: '#fff' }]}>{m === 'astronauta' ? '🧑‍🚀 Astronauta' : '🚀 Nave'}</Text>
          </Pressable>
        ))}
      </View>

      {ancho ? (
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <View style={{ flex: 1 }}>{vistaPrevia}</View>
          <View style={{ flex: 1.4 }}>{editor}</View>
        </View>
      ) : (
        <>{vistaPrevia}{editor}</>
      )}

      {/* Credencial */}
      <Tarjeta style={{ borderColor: colors.accent, backgroundColor: 'rgba(30,24,64,0.95)' }}>
        <Text style={s.label}>🪪 CREDENCIAL DE ASTRONAUTA · N° {numero}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Astronauta config={astronauta} ancho={74} />
          <View style={{ flex: 1 }}>
            <Text style={s.credNombre}>{astronauta.nombre || 'Sin nombre'}</Text>
            <Text style={s.credLinea}>🚀 Nave: <Text style={s.credValor}>{nave.nombre || 'Sin nombre'}</Text></Text>
            <Text style={s.credLinea}>🏅 Rango: <Text style={s.credValor}>{rangoQuiz(quiz)}</Text></Text>
            <Text style={s.credLinea}>⭐ Récord de misión: <Text style={s.credValor}>{mision}</Text></Text>
          </View>
          <Nave config={nave} ancho={40} />
        </View>
        <Text style={[s.sub, { fontSize: 12, marginTop: 10, marginBottom: 0 }]}>Sube de rango ganando en el Quiz y mejora tu récord en la Misión a Marte.</Text>
      </Tarjeta>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  volver: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, marginBottom: 12 },
  titulo: { color: colors.text, fontSize: 28, fontWeight: '900' },
  sub: { color: colors.muted, fontSize: 15, marginTop: 4, marginBottom: 14 },
  selector: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 999, padding: 4, marginBottom: 14, borderWidth: 1, borderColor: colors.cardBorder },
  opcion: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  opcionActiva: { backgroundColor: colors.primary },
  opcionTxt: { color: colors.muted, fontWeight: '800', fontSize: 15 },
  nombrePrevia: { color: colors.accent, fontSize: 20, fontWeight: '900', marginTop: 10 },
  label: { color: colors.muted, fontSize: 13, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  input: { backgroundColor: '#0A0F26', borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 14, color: colors.text, fontSize: 18, fontWeight: '800', paddingHorizontal: 14, paddingVertical: 10 },
  link: { color: colors.blue, fontWeight: '700', marginTop: 8 },
  filaWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  color: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: 'rgba(255,255,255,0.15)' },
  colorActivo: { borderColor: '#fff', borderWidth: 3, transform: [{ scale: 1.1 }] },
  chip: { borderWidth: 1.5, borderColor: colors.cardBorder, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipActivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipTxt: { color: colors.text, fontWeight: '700' },
  credNombre: { color: colors.text, fontSize: 19, fontWeight: '900', marginBottom: 4 },
  credLinea: { color: colors.muted, fontSize: 13, marginTop: 2 },
  credValor: { color: colors.text, fontWeight: '800' },
});
