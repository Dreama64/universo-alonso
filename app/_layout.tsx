import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, Text, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors, NOMBRE } from '../constants/config';
import { Estrellas } from '../components/UI';
import { HangarProvider } from '../context/Hangar';
import { SonidoProvider } from '../context/Sonido';

// En el computador la app se muestra como una columna centrada (igual que TurnoYa).
function WebFrame({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: '#02030A' }}>
      <View
        style={{
          flex: 1, width: '100%', maxWidth: 900, backgroundColor: colors.bg,
          ...(width > 940 ? { borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.cardBorder } : {}),
        }}
      >
        {children}
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setListo(true), 1600);
    return () => clearTimeout(t);
  }, []);

  if (!listo) {
    return (
      <View style={styles.splash}>
        <StatusBar style="light" />
        <Estrellas cantidad={120} />
        <Text style={{ fontSize: 72 }}>🪐</Text>
        <Text style={styles.titulo}>El Universo</Text>
        <Text style={styles.nombre}>de {NOMBRE}</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SonidoProvider>
      <HangarProvider>
      <StatusBar style="light" />
      <WebFrame>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="mision" options={{ animation: 'fade' }} />
          <Stack.Screen name="hangar" />
          <Stack.Screen name="estrellas" />
          <Stack.Screen name="laboratorio" />
          <Stack.Screen name="planetas3d" />
        </Stack>
      </WebFrame>
      </HangarProvider>
      </SonidoProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' },
  titulo: { fontSize: 34, fontWeight: '900', color: colors.text, marginTop: 12 },
  nombre: { fontSize: 34, fontWeight: '900', color: colors.accent },
});
