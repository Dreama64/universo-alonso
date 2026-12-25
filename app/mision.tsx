import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PuenteHtml from '../components/PuenteHtml';
import BotonesSonido from '../components/BotonesSonido';
import { JUEGO_HTML } from '../constants/juegoHtml';
import { colors } from '../constants/config';
import { useHangar } from '../context/Hangar';
import { useSonido } from '../context/Sonido';

const RECORD = 'mision-record-v2';
const RECORD_VIEJO = 'mision-record-v1'; // el Hangar lo usa para calcular el rango

// El juego (vista desde arriba, dibujado en un canvas) vive en juego/juego.html
export default function Mision() {
  const insets = useSafeAreaInsets();
  const { astronauta, nave } = useHangar();
  const { sonar } = useSonido();
  const [record, setRecord] = useState<number | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(RECORD).then((v) => setRecord(parseInt(v || '0') || 0)).catch(() => setRecord(0));
  }, []);

  const onMensaje = (m: any) => {
    if (m.tipo === 'sonido') sonar(m.n);
    else if (m.tipo === 'hangar') router.push('/hangar');
    else if (m.tipo === 'fin') {
      const pts = Number(m.pts) || 0;
      setRecord((r) => {
        if (pts > (r || 0)) { AsyncStorage.setItem(RECORD, String(pts)).catch(() => {}); return pts; }
        return r;
      });
      AsyncStorage.getItem(RECORD_VIEJO).then((v) => {
        const viejo = parseInt(v || '0') || 0;
        const eq = ((Number(m.nivel) || 0) + 1) * 450 + Math.floor(pts / 40);
        if (eq > viejo) AsyncStorage.setItem(RECORD_VIEJO, String(eq)).catch(() => {});
      }).catch(() => {});
    }
  };

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={{ flex: 1, backgroundColor: '#02030A', paddingTop: insets.top + 6, paddingBottom: insets.bottom }}>
      <View style={s.cabecera}>
        <Pressable onPress={volver} style={s.volver}><Text style={{ color: colors.text, fontWeight: '800' }}>‹ Salir</Text></Pressable>
        <BotonesSonido />
      </View>
      <View style={{ flex: 1 }}>
        {record !== null && (
          <PuenteHtml
            html={JUEGO_HTML}
            inicio={{ tipo: 'init', nave, nombre: astronauta.nombre ? `Comandante ${astronauta.nombre}` : 'Comandante', record }}
            onMensaje={onMensaje}
          />
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingBottom: 6 },
  volver: { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
});
