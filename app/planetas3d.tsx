import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Visor3D from '../components/Visor3D';
import BotonesSonido from '../components/BotonesSonido';
import { colors } from '../constants/config';
import { PLANETAS } from '../constants/planetas';
import { useSonido } from '../context/Sonido';

type Cuerpo = { id: string; nombre: string; emoji: string; color: string; tipo: string; dato: string; diametro: string; distancia: string; dia: string; temp: string };

const SOL: Cuerpo = { id: 'sol', nombre: 'Sol', emoji: '☀️', color: '#FFC94D', tipo: 'Estrella', dato: 'Es una bola gigante de gas ardiendo. En su interior cabrían más de un millón de Tierras.', diametro: '1.392.000 km', distancia: '—', dia: 'unos 25 días terrestres', temp: '5.500 °C en la superficie' };
const LUNA: Cuerpo = { id: 'luna', nombre: 'Luna', emoji: '🌙', color: '#CFCFD6', tipo: 'Satélite natural', dato: 'Siempre nos muestra la misma cara. Allí las huellas de los astronautas durarán millones de años porque no hay viento.', diametro: '3.474 km', distancia: '384.000 km de la Tierra', dia: '27 días terrestres', temp: 'de -170 °C a 120 °C' };

const ORDEN = ['sol', 'mercurio', 'venus', 'tierra', 'luna', 'marte', 'jupiter', 'saturno', 'urano', 'neptuno'];
const CUERPOS: Cuerpo[] = ORDEN.map((id) => {
  if (id === 'sol') return SOL;
  if (id === 'luna') return LUNA;
  const p = PLANETAS.find((x) => x.id === id)!;
  return { id, nombre: p.nombre, emoji: p.emoji, color: p.color, tipo: p.tipo, dato: p.datoCurioso, diametro: `${p.diametroKm.toLocaleString('es-CL')} km`, distancia: `${p.distanciaSolMkm.toLocaleString('es-CL')} millones de km del Sol`, dia: p.dia, temp: p.temperatura };
});

export default function Planetas3D() {
  const { sonar } = useSonido();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState(CUERPOS[3]);
  const [ayuda, setAyuda] = useState(true);

  useEffect(() => { const t = setTimeout(() => setAyuda(false), 7000); return () => clearTimeout(t); }, []);

  const onEvento = (t: string) => {
    if (t === 'zoom') sonar('zoom');
    else if (t === 'toque') sonar('planeta');
    else if (t === 'arrastre') setAyuda(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8 }}>
      <View style={s.cabecera}>
        <Pressable onPress={() => { sonar('boton'); router.back(); }} style={s.volver} accessibilityLabel="Volver">
          <Text style={{ color: '#fff', fontSize: 20 }}>←</Text>
        </Pressable>
        <Text style={s.titulo}>Planetas en 3D</Text>
        <BotonesSonido soloEfectos />
      </View>

      <View style={s.visor}>
        <Visor3D id={sel.id} onEvento={onEvento} />
        {ayuda && (
          <View pointerEvents="none" style={s.ayuda}>
            <Text style={s.ayudaTxt}>👆 Arrastra para girarlo · pellizca para acercarte</Text>
          </View>
        )}
      </View>

      <View style={{ height: 52 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, gap: 8, alignItems: 'center' }}>
          {CUERPOS.map((c) => (
            <Pressable key={c.id} onPress={() => { setSel(c); sonar('viaje'); }} style={[s.chip, sel.id === c.id && { borderColor: c.color, backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <Text style={s.chipTxt}>{c.emoji} {c.nombre}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={s.info} contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}>
        <Text style={[s.nombre, { color: sel.color }]}>{sel.nombre} <Text style={s.tipo}>· {sel.tipo}</Text></Text>
        <Text style={s.dato}>{sel.dato}</Text>
        <View style={s.grid}>
          <Dato l="Diámetro" v={sel.diametro} />
          <Dato l="Distancia" v={sel.distancia} />
          <Dato l="Un día dura" v={sel.dia} />
          <Dato l="Temperatura" v={sel.temp} />
        </View>
        <Text style={s.credito}>Texturas: Solar System Scope (CC BY 4.0), basadas en datos de la NASA.</Text>
      </ScrollView>
    </View>
  );
}

function Dato({ l, v }: { l: string; v: string }) {
  return (
    <View style={s.dato2}>
      <Text style={s.l}>{l.toUpperCase()}</Text>
      <Text style={s.v}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingBottom: 8 },
  volver: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  titulo: { color: '#fff', fontSize: 20, fontWeight: '800' },
  visor: { flex: 1.25, minHeight: 240, backgroundColor: '#050816', overflow: 'hidden' },
  ayuda: { position: 'absolute', bottom: 10, left: 0, right: 0, alignItems: 'center' },
  ayudaTxt: { color: '#fff', backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, fontSize: 12, overflow: 'hidden' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)' },
  chipTxt: { color: '#fff', fontWeight: '600' },
  info: { flex: 1 },
  nombre: { fontSize: 24, fontWeight: '800' },
  tipo: { fontSize: 14, color: '#9AA3C7', fontWeight: '500' },
  dato: { color: '#DDE3FF', fontSize: 15, lineHeight: 21, marginTop: 6, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dato2: { width: '48%', backgroundColor: colors.card, borderRadius: 12, padding: 10 },
  l: { color: '#8892BF', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  v: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 2 },
  credito: { color: '#6B7399', fontSize: 11, marginTop: 14 },
});
