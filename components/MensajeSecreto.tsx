import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Tarjeta } from './UI';
import { useSonido } from '../context/Sonido';
import { colors, FECHA_SECRETO, MENSAJE_SECRETO, DE_PARTE_DE } from '../constants/config';

function fechaDesbloqueo() {
  const [y, m, d] = FECHA_SECRETO.split('-').map(Number);
  return new Date(y, m - 1, d); // medianoche hora local
}

function faltan(ms: number) {
  const t = Math.max(0, ms);
  const d = Math.floor(t / 86400000);
  const h = Math.floor((t % 86400000) / 3600000);
  const m = Math.floor((t % 3600000) / 60000);
  const s = Math.floor((t % 60000) / 1000);
  return { d, h, m, s };
}

export default function MensajeSecreto() {
  const [ahora, setAhora] = useState(Date.now());
  const [abierto, setAbierto] = useState(false);
  const [toques, setToques] = useState(0);
  const { sonar } = useSonido();
  const sacudir = useRef(new Animated.Value(0)).current;
  const aparecer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const objetivo = fechaDesbloqueo().getTime();
  const desbloqueado = ahora >= objetivo;
  const f = faltan(objetivo - ahora);

  const tocarRegalo = () => {
    if (desbloqueado) {
      setAbierto(true);
      sonar('regalo');
      Animated.spring(aparecer, { toValue: 1, useNativeDriver: true, friction: 6 }).start();
      return;
    }
    setToques((t) => t + 1);
    sacudir.setValue(0);
    sonar('sacudir');
    Animated.sequence(
      [8, -8, 6, -6, 0].map((v) => Animated.timing(sacudir, { toValue: v, duration: 60, useNativeDriver: true })),
    ).start();
  };

  const pistas = ['🔒 Está cerrado con llave espacial...', '🤫 Todavía no, ¡paciencia de astronauta!', '👀 Ni lo intentes, está bien guardado', '😂 ¡Ya, ya! El 25 se abre solo'];

  if (abierto) {
    return (
      <Animated.View style={{ transform: [{ scale: aparecer.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }], opacity: aparecer }}>
        <Tarjeta style={{ borderColor: colors.accent, backgroundColor: 'rgba(60,40,10,0.92)' }}>
          <Text style={s.label}>💌 MENSAJE SECRETO</Text>
          <Text style={s.mensaje}>{MENSAJE_SECRETO}</Text>
          <Text style={s.firma}>— {DE_PARTE_DE.charAt(0).toUpperCase() + DE_PARTE_DE.slice(1)} ❤️</Text>
        </Tarjeta>
      </Animated.View>
    );
  }

  return (
    <Pressable onPress={tocarRegalo}>
      <Tarjeta style={{ borderColor: '#6B4FD8', alignItems: 'center' }}>
        <Text style={s.label}>🎁 MENSAJE SECRETO</Text>
        <Animated.Text style={{ fontSize: 64, transform: [{ translateX: sacudir }] }}>🎁</Animated.Text>
        {desbloqueado ? (
          <Text style={s.titulo}>¡Ya puedes abrirlo! Tócalo 👆</Text>
        ) : (
          <>
            <Text style={s.titulo}>Se abre el 25 de diciembre</Text>
            <View style={s.reloj}>
              {[
                [f.d, 'días'],
                [f.h, 'horas'],
                [f.m, 'min'],
                [f.s, 'seg'],
              ].map(([n, l]) => (
                <View key={l as string} style={s.casilla}>
                  <Text style={s.numero}>{String(n).padStart(2, '0')}</Text>
                  <Text style={s.unidad}>{l}</Text>
                </View>
              ))}
            </View>
            {toques > 0 && <Text style={s.pista}>{pistas[(toques - 1) % pistas.length]}</Text>}
          </>
        )}
      </Tarjeta>
    </Pressable>
  );
}

const s = StyleSheet.create({
  label: { color: colors.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 6, alignSelf: 'flex-start' },
  titulo: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 6 },
  reloj: { flexDirection: 'row', gap: 8, marginTop: 12 },
  casilla: { backgroundColor: '#0A0F26', borderRadius: 12, paddingVertical: 8, width: 62, alignItems: 'center', borderWidth: 1, borderColor: colors.cardBorder },
  numero: { color: colors.accent, fontSize: 24, fontWeight: '900' },
  unidad: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  pista: { color: '#C9B8FF', fontSize: 14, marginTop: 12, fontWeight: '600' },
  mensaje: { color: colors.text, fontSize: 16, lineHeight: 24 },
  firma: { color: colors.accent, fontSize: 15, fontWeight: '800', marginTop: 12, textAlign: 'right' },
});
