import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Defs, ClipPath, G } from 'react-native-svg';
import { Tarjeta } from './UI';
import { colors } from '../constants/config';

const SINODICO = 29.530588853; // días entre dos lunas nuevas
const LUNA_NUEVA_REF = Date.UTC(2000, 0, 6, 18, 14); // luna nueva conocida

export function calcularLuna(fecha = new Date()) {
  const dias = (fecha.getTime() - LUNA_NUEVA_REF) / 86400000;
  const edad = ((dias % SINODICO) + SINODICO) % SINODICO; // 0 = nueva, ~14.8 = llena
  const fraccion = edad / SINODICO;
  const iluminada = (1 - Math.cos(2 * Math.PI * fraccion)) / 2;
  const nombres: [number, string, string][] = [
    [0.033, 'Luna nueva', '🌑'],
    [0.216, 'Luna creciente', '🌒'],
    [0.283, 'Cuarto creciente', '🌓'],
    [0.466, 'Gibosa creciente', '🌔'],
    [0.533, 'Luna llena', '🌕'],
    [0.716, 'Gibosa menguante', '🌖'],
    [0.783, 'Cuarto menguante', '🌗'],
    [0.966, 'Luna menguante', '🌘'],
    [1.01, 'Luna nueva', '🌑'],
  ];
  const [, nombre, emoji] = nombres.find(([lim]) => fraccion < lim)!;
  const enDias = (objetivo: number) => {
    let d = (objetivo - fraccion) * SINODICO;
    if (d < 0.5) d += SINODICO;
    return new Date(fecha.getTime() + d * 86400000);
  };
  return { edad, fraccion, iluminada, nombre, emoji, proximaLlena: enDias(0.5), proximaNueva: enDias(1) };
}

// Dibuja la Luna como se ve desde el hemisferio sur (Chile):
// la luna creciente se ilumina por la IZQUIERDA.
function DibujoLuna({ fraccion, tam }: { fraccion: number; tam: number }) {
  const r = tam / 2 - 2;
  const c = tam / 2;
  const creciente = fraccion < 0.5;
  // ancho del terminador: va de r (nueva/llena) a 0 (cuartos)
  const k = Math.cos(2 * Math.PI * fraccion); // 1 nueva, -1 llena
  const rx = Math.abs(k) * r;
  // lado iluminado en el hemisferio sur: izquierda si crece, derecha si mengua
  const ladoIzq = creciente;
  const arcoBorde = ladoIzq
    ? `M ${c} ${c - r} A ${r} ${r} 0 0 0 ${c} ${c + r}`
    : `M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c} ${c + r}`;
  // el terminador se curva hacia afuera (gibosa) o hacia adentro (creciente)
  const gibosa = k < 0;
  const barrido = ladoIzq ? (gibosa ? 0 : 1) : gibosa ? 1 : 0;
  const terminador = `A ${rx} ${r} 0 0 ${barrido} ${c} ${c - r} Z`;
  return (
    <Svg width={tam} height={tam}>
      <Defs>
        <ClipPath id="disco"><Circle cx={c} cy={c} r={r} /></ClipPath>
      </Defs>
      <Circle cx={c} cy={c} r={r} fill="#1B2140" />
      <G clipPath="url(#disco)">
        <Path d={`${arcoBorde} ${terminador}`} fill="#F3EED9" />
        <Circle cx={c - r * 0.3} cy={c - r * 0.25} r={r * 0.14} fill="#000" opacity={0.08} />
        <Circle cx={c + r * 0.25} cy={c + r * 0.3} r={r * 0.2} fill="#000" opacity={0.07} />
        <Circle cx={c + r * 0.35} cy={c - r * 0.35} r={r * 0.09} fill="#000" opacity={0.08} />
      </G>
      <Circle cx={c} cy={c} r={r} stroke="#3A4270" strokeWidth={1} fill="none" />
    </Svg>
  );
}

const fechaCorta = (d: Date) =>
  d.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

export default function LunaHoy() {
  const l = calcularLuna();
  const diasLlena = Math.round((l.proximaLlena.getTime() - Date.now()) / 86400000);
  return (
    <Tarjeta>
      <Text style={s.label}>🌙 LA LUNA ESTA NOCHE</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <DibujoLuna fraccion={l.fraccion} tam={96} />
        <View style={{ flex: 1, marginLeft: 16 }}>
          <Text style={s.nombre}>{l.nombre}</Text>
          <Text style={s.texto}>Iluminada al {Math.round(l.iluminada * 100)}%</Text>
          <Text style={s.texto}>Tiene {Math.floor(l.edad)} {Math.floor(l.edad) === 1 ? 'día' : 'días'} desde la luna nueva</Text>
        </View>
      </View>
      <View style={s.fila}>
        <Text style={s.muted}>🌕 Próxima luna llena</Text>
        <Text style={s.valor}>{diasLlena <= 1 ? '¡Mañana o pasado!' : fechaCorta(l.proximaLlena)}</Text>
      </View>
      <View style={s.fila}>
        <Text style={s.muted}>🌑 Próxima luna nueva</Text>
        <Text style={s.valor}>{fechaCorta(l.proximaNueva)}</Text>
      </View>
      <Text style={[s.muted, { marginTop: 8 }]}>
        ¿Sabías que desde Chile la Luna se ve "dada vuelta"? Aquí la luna creciente se ilumina por la izquierda, al revés que en Europa.
      </Text>
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  label: { color: colors.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 10 },
  nombre: { color: colors.text, fontSize: 21, fontWeight: '900' },
  texto: { color: colors.text, fontSize: 14, marginTop: 3 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, gap: 8 },
  muted: { color: colors.muted, fontSize: 13 },
  valor: { color: colors.text, fontSize: 13, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
});
