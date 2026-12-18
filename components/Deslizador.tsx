import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, GestureResponderEvent, LayoutChangeEvent } from 'react-native';
import { colors } from '../constants/config';

type Props = {
  etiqueta: string;
  valor: number;
  min: number;
  max: number;
  paso?: number;
  onChange: (v: number) => void;
  formato?: (v: number) => string;
  izquierda?: string;
  derecha?: string;
  color?: string;
};

// Deslizador propio: funciona igual en Android, iPhone y web.
export default function Deslizador({ etiqueta, valor, min, max, paso = 0, onChange, formato, izquierda, derecha, color = colors.primary }: Props) {
  const [ancho, setAncho] = useState(1);
  const ultimo = useRef(valor);
  const frac = Math.max(0, Math.min(1, (valor - min) / (max - min)));

  const mover = (e: GestureResponderEvent) => {
    let f = e.nativeEvent.locationX / ancho;
    f = Math.max(0, Math.min(1, f));
    let v = min + f * (max - min);
    if (paso > 0) v = Math.round(v / paso) * paso;
    v = Math.max(min, Math.min(max, v));
    if (v !== ultimo.current) {
      ultimo.current = v;
      onChange(v);
    }
  };

  return (
    <View style={{ marginBottom: 14 }}>
      <View style={s.cabeza}>
        <Text style={s.etiqueta}>{etiqueta}</Text>
        <Text style={[s.valor, { color }]}>{formato ? formato(valor) : String(valor)}</Text>
      </View>
      <View
        style={s.zona}
        onLayout={(e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width || 1)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={mover}
        onResponderMove={mover}
      >
        <View pointerEvents="none" style={s.riel}>
          <View style={[s.relleno, { width: `${frac * 100}%`, backgroundColor: color }]} />
        </View>
        <View pointerEvents="none" style={[s.perilla, { left: frac * ancho - 14, borderColor: color }]} />
      </View>
      {(izquierda || derecha) && (
        <View style={s.cabeza}>
          <Text style={s.extremo}>{izquierda}</Text>
          <Text style={s.extremo}>{derecha}</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  cabeza: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  etiqueta: { color: colors.text, fontSize: 15, fontWeight: '800' },
  valor: { fontSize: 15, fontWeight: '900' },
  zona: { height: 40, justifyContent: 'center', marginHorizontal: 14 },
  riel: { height: 8, borderRadius: 4, backgroundColor: '#1F2A55', overflow: 'hidden' },
  relleno: { height: 8 },
  perilla: { position: 'absolute', width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff', borderWidth: 4, top: 6 },
  extremo: { color: colors.muted, fontSize: 12 },
});
