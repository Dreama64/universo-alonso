import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSonido } from '../context/Sonido';
import { colors } from '../constants/config';

// Dos botones redondos: efectos de sonido y música de fondo
export default function BotonesSonido({ soloEfectos = false }: { soloEfectos?: boolean }) {
  const { efectos, musica, setEfectos, setMusica, sonar } = useSonido();
  return (
    <View style={s.fila}>
      <Pressable
        onPress={() => { setEfectos(!efectos); if (!efectos) setTimeout(() => sonar('boton'), 50); }}
        style={[s.boton, !efectos && s.apagado]}
        accessibilityLabel={efectos ? 'Apagar sonidos' : 'Prender sonidos'}
      >
        <Text style={s.icono}>{efectos ? '🔊' : '🔇'}</Text>
      </Pressable>
      {!soloEfectos && (
        <Pressable
          onPress={() => setMusica(!musica)}
          style={[s.boton, musica ? s.prendido : s.apagado]}
          accessibilityLabel={musica ? 'Apagar música' : 'Prender música'}
        >
          <Text style={s.icono}>🎵</Text>
          {!musica && <View style={s.raya} />}
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', gap: 8 },
  boton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: colors.cardBorder },
  prendido: { backgroundColor: 'rgba(124,92,255,0.45)', borderColor: colors.primary },
  apagado: { opacity: 0.6 },
  icono: { fontSize: 19 },
  raya: { position: 'absolute', width: 30, height: 2.5, backgroundColor: '#fff', transform: [{ rotate: '-45deg' }], borderRadius: 2 },
});
