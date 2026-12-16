import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../constants/config';

// Fondo de estrellas fijo (se genera una sola vez)
export function Estrellas({ cantidad = 80 }: { cantidad?: number }) {
  const { width, height } = useWindowDimensions();
  const estrellas = useMemo(() => {
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: cantidad }, () => ({
      x: rnd(), y: rnd(), r: rnd() * 1.3 + 0.3, o: rnd() * 0.6 + 0.2,
    }));
  }, [cantidad]);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        {estrellas.map((e, i) => (
          <Circle key={i} cx={e.x * width} cy={e.y * height} r={e.r} fill="#fff" opacity={e.o} />
        ))}
      </Svg>
    </View>
  );
}

export function Pantalla({ children, scroll = true }: { children: React.ReactNode; scroll?: boolean }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const padH = width > 700 ? 32 : 18;
  const contenido = (
    <View style={{ paddingTop: insets.top + 16, paddingHorizontal: padH, paddingBottom: 32 }}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Estrellas />
      {scroll ? <ScrollView showsVerticalScrollIndicator={false}>{contenido}</ScrollView> : contenido}
    </View>
  );
}

export function Titulo({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={s.titulo}>{children}</Text>
      {sub ? <Text style={s.sub}>{sub}</Text> : null}
    </View>
  );
}

export function Tarjeta({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

const s = StyleSheet.create({
  titulo: { color: colors.text, fontSize: 28, fontWeight: '900' },
  sub: { color: colors.muted, fontSize: 15, marginTop: 4 },
  card: {
    backgroundColor: 'rgba(15,21,48,0.92)',
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
  },
});
