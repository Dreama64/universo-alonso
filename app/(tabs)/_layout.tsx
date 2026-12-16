import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/config';

type Icono = React.ComponentProps<typeof Ionicons>['name'];
const icono = (name: Icono) => ({ color, size }: { color: ColorValue; size: number }) => (
  <Ionicons name={name} size={size} color={color as string} />
);

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const abajo = Math.max(insets.bottom, Platform.OS === 'web' ? 10 : 8);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarStyle: {
          backgroundColor: '#070B1F',
          borderTopColor: colors.cardBorder,
          height: 60 + abajo,
          paddingBottom: abajo,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: '#5E6A94',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: icono('rocket-outline') }} />
      <Tabs.Screen name="planetas" options={{ title: 'Planetas', tabBarIcon: icono('planet-outline') }} />
      <Tabs.Screen name="peso" options={{ title: 'Mi peso', tabBarIcon: icono('barbell-outline') }} />
      <Tabs.Screen name="quiz" options={{ title: 'Quiz', tabBarIcon: icono('trophy-outline') }} />
      <Tabs.Screen name="cielo" options={{ title: 'En vivo', tabBarIcon: icono('telescope-outline') }} />
    </Tabs>
  );
}
