import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import Svg, { Circle, Ellipse, G, Defs, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { Pantalla, Titulo, Tarjeta } from '../../components/UI';
import { colors, NOMBRE } from '../../constants/config';
import { PLANETAS, Planeta } from '../../constants/planetas';
import { router } from 'expo-router';
import { useSonido } from '../../context/Sonido';


const PLANETA_SECRETO: Planeta = {
  id: 'secreto', nombre: `Planeta ${NOMBRE}`, emoji: '⭐', color: '#FFC94D', tipo: 'Planeta secreto',
  gravedad: 1, anio: 25, diametroKm: 2512, distanciaSolMkm: 2512, lunas: '1 (se llama Navidad)',
  dia: 'dura lo que tú quieras', temperatura: 'siempre perfecta',
  datoCurioso: `¡Lo encontraste! Este planeta secreto fue descubierto el 25 de diciembre y lleva tu nombre. Solo los exploradores más curiosos lo encuentran. 🚀`,
  radioDibujo: 5,
};

function useTiempo(corriendo: boolean) {
  const [t, setT] = useState(0);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    if (!corriendo) return;
    let ultimo = Date.now();
    let acumulado = 0;
    const loop = () => {
      const ahora = Date.now();
      const dt = (ahora - ultimo) / 1000;
      ultimo = ahora;
      acumulado += dt;
      // ~30 cuadros por segundo es suficiente y cuida la batería
      if (acumulado >= 1 / 30) {
        setT((v) => v + acumulado);
        acumulado = 0;
      }
      ref.current = requestAnimationFrame(loop);
    };
    ref.current = requestAnimationFrame(loop);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
  }, [corriendo]);
  return t;
}

function Dato({ label, valor }: { label: string; valor: string }) {
  return (
    <View style={s.dato}>
      <Text style={s.datoLabel}>{label}</Text>
      <Text style={s.datoValor}>{valor}</Text>
    </View>
  );
}

export default function Planetas() {
  const { width } = useWindowDimensions();
  const [corriendo, setCorriendo] = useState(true);
  const [sel, setSel] = useState<Planeta>(PLANETAS[2]);
  const t = useTiempo(corriendo);
  const { sonar } = useSonido();
  const elegir = (p: Planeta) => { setSel(p); sonar(p.id === 'secreto' ? 'regalo' : 'planeta'); };

  const contenedor = Math.min(width, 900) - (width > 700 ? 64 : 36);
  const tam = Math.min(contenedor, 560);
  const c = tam / 2;
  const radioSol = tam * 0.055;
  const paso = (c - radioSol - 14) / (PLANETAS.length + 0.6);
  const escala = tam / 400;

  const mundos = [...PLANETAS, PLANETA_SECRETO];

  return (
    <Pantalla>
      <Titulo sub="Toca un planeta para ver su ficha. ¿Encontrarás el planeta secreto?">Sistema Solar</Titulo>

      <View style={{ alignItems: 'center' }}>
        <Svg width={tam} height={tam}>
          <Defs>
            <RadialGradient id="sol" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFF6C2" />
              <Stop offset="0.55" stopColor="#FFC94D" />
              <Stop offset="1" stopColor="#FF8A2B" />
            </RadialGradient>
            <RadialGradient id="brillo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFC94D" stopOpacity="0.45" />
              <Stop offset="1" stopColor="#FFC94D" stopOpacity="0" />
            </RadialGradient>
          </Defs>

          {PLANETAS.map((p, i) => (
            <Circle key={'o' + p.id} cx={c} cy={c} r={radioSol + paso * (i + 1)} stroke="#25305F" strokeWidth={1} fill="none" />
          ))}

          <Circle cx={c} cy={c} r={radioSol * 2.2} fill="url(#brillo)" />
          <Circle cx={c} cy={c} r={radioSol} fill="url(#sol)" />

          {mundos.map((p, i) => {
            const esSecreto = p.id === 'secreto';
            const r = esSecreto ? c - 8 : radioSol + paso * (i + 1);
            const vel = esSecreto ? 0.05 : 0.9 / Math.sqrt(p.anio);
            const ang = t * vel + i * 1.7;
            const x = c + r * Math.cos(ang);
            const y = c + r * Math.sin(ang);
            const rd = p.radioDibujo * escala;
            const elegido = sel.id === p.id;
            const brillo = esSecreto ? 0.35 + 0.35 * Math.abs(Math.sin(t * 2)) : 1;
            return (
              <G key={p.id} onPress={() => elegir(p)}>
                {/* zona invisible más grande para tocar fácil con el dedo */}
                <Circle cx={x} cy={y} r={Math.max(rd + 10, 16)} fill="#000" opacity={0.01} />
                {elegido && <Circle cx={x} cy={y} r={rd + 5} stroke="#fff" strokeWidth={1.5} fill="none" />}
                {p.colorAnillo && (
                  <Ellipse cx={x} cy={y} rx={rd * 1.9} ry={rd * 0.6} stroke={p.colorAnillo} strokeWidth={2 * escala} fill="none" />
                )}
                {esSecreto ? (
                  <SvgText x={x} y={y + rd} fontSize={rd * 3} textAnchor="middle" fill={p.color} opacity={brillo}>★</SvgText>
                ) : (
                  <Circle cx={x} cy={y} r={rd} fill={p.color} />
                )}
              </G>
            );
          })}
        </Svg>
      </View>

      <Pressable onPress={() => { setCorriendo((v) => !v); sonar('boton'); }} style={s.boton}>
        <Text style={s.botonTxt}>{corriendo ? '⏸  Pausar' : '▶️  Mover planetas'}</Text>
      </Pressable>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 14 }} contentContainerStyle={{ gap: 8 }}>
        {PLANETAS.map((p) => (
          <Pressable key={p.id} onPress={() => elegir(p)} style={[s.chip, sel.id === p.id && { borderColor: p.color, backgroundColor: 'rgba(255,255,255,0.08)' }]}>
            <Text style={s.chipTxt}>{p.emoji} {p.nombre}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Tarjeta style={{ borderColor: sel.color }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
          <Text style={{ fontSize: 44, marginRight: 12 }}>{sel.emoji}</Text>
          <View>
            <Text style={[s.nombre, { color: sel.color }]}>{sel.nombre}</Text>
            <Text style={s.tipo}>{sel.tipo}</Text>
          </View>
        </View>
        <Text style={s.curioso}>{sel.datoCurioso}</Text>
        <View style={s.grid}>
          <Dato label="Diámetro" valor={`${sel.diametroKm.toLocaleString('es-CL')} km`} />
          <Dato label="Distancia al Sol" valor={`${sel.distanciaSolMkm.toLocaleString('es-CL')} millones de km`} />
          <Dato label="Lunas" valor={sel.lunas} />
          <Dato label="Un día dura" valor={sel.dia} />
          <Dato label="Un año dura" valor={sel.anio === 1 ? '365 días' : sel.anio < 1 ? `${Math.round(sel.anio * 365)} días` : `${sel.anio.toLocaleString('es-CL', { maximumFractionDigits: 1 })} años terrestres`} />
          <Dato label="Temperatura" valor={sel.temperatura} />
        </View>
      </Tarjeta>

      <Pressable onPress={() => { sonar('boton'); router.push('/planetas3d'); }} style={[s.boton, { backgroundColor: '#1F5F99', marginBottom: 10 }]}>
        <Text style={s.botonTxt}>🪐 Verlo en 3D</Text>
      </Pressable>

      <Pressable onPress={() => { sonar('boton'); router.push('/laboratorio'); }} style={[s.boton, { backgroundColor: '#1E7A52', marginBottom: 14 }]}>
        <Text style={s.botonTxt}>🧪 Crear mi propio planeta</Text>
      </Pressable>

      <Text style={s.nota}>El dibujo no está a escala: si lo estuviera, Neptuno quedaría a varios metros de la pantalla. 😮</Text>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  boton: { alignSelf: 'center', backgroundColor: colors.primary, paddingHorizontal: 22, paddingVertical: 10, borderRadius: 999, marginTop: 8 },
  botonTxt: { color: '#fff', fontWeight: '800', fontSize: 15 },
  chip: { borderWidth: 1.5, borderColor: colors.cardBorder, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipTxt: { color: colors.text, fontWeight: '700' },
  nombre: { fontSize: 26, fontWeight: '900' },
  tipo: { color: colors.muted, fontSize: 14 },
  curioso: { color: colors.text, fontSize: 16, lineHeight: 23, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  dato: { width: '50%', padding: 4 },
  datoLabel: { color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  datoValor: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 2 },
  nota: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 4 },
});
