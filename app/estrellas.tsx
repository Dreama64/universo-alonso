import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle, Defs, RadialGradient, Stop, G, Path, Ellipse } from 'react-native-svg';
import { Pantalla, Tarjeta } from '../components/UI';
import { colors } from '../constants/config';
import { useSonido } from '../context/Sonido';
import { TAMANOS, CIELO_CHILE, COLORES_TEMP, VIDA_SOL, VIDA_GIGANTE, DATOS_ESTRELLAS, Etapa } from '../constants/estrellas';

const ANIO_ACTUAL = new Date().getFullYear();

function Brillo({ id, color }: { id: string; color: string }) {
  return (
    <RadialGradient id={id} cx="50%" cy="50%" r="50%">
      <Stop offset="0" stopColor="#FFFFFF" />
      <Stop offset="0.35" stopColor={color} />
      <Stop offset="1" stopColor={color} stopOpacity="0.85" />
    </RadialGradient>
  );
}

// ---------- Comparador de tamaños ----------
function Comparador({ ancho }: { ancho: number }) {
  const { sonar } = useSonido();
  const [sel, setSel] = useState(TAMANOS[3]);
  const alto = 200;
  // misma escala para las dos, que quepan a lo alto y a lo ancho (mínimo 1.5 px para que se vean)
  const a = sel.radioSoles, b = 1;
  const escala = Math.min((alto / 2 - 8) / Math.max(a, b), (ancho - 40) / (2 * (a + b)));
  const rSel = Math.max(1.5, a * escala);
  const rSol = Math.max(1.5, b * escala);
  const total = 2 * rSel + 2 * rSol + 16;
  const x0 = Math.max(10, (ancho - total) / 2);
  const cxSel = x0 + rSel;
  const cxSol = Math.max(cxSel + rSel + 8 + rSol, rSol < 4 ? Math.min(ancho - 20, cxSel + rSel + 30) : 0);
  const caben = sel.radioSoles >= 1 ? sel.radioSoles : 1 / sel.radioSoles;
  const volumen = Math.pow(caben, 3);
  const fmt = (n: number) => n.toLocaleString('es-CL', { maximumFractionDigits: n < 10 ? 1 : 0 });

  return (
    <Tarjeta>
      <Text style={s.label}>📏 ¿QUÉ TAN GRANDES SON?</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginBottom: 12 }}>
        {TAMANOS.filter((t) => t.id !== 'sol').map((t) => (
          <Pressable key={t.id} onPress={() => { setSel(t); sonar('toque'); }} style={[s.chip, sel.id === t.id && { borderColor: t.color, backgroundColor: 'rgba(255,255,255,0.08)' }]}>
            <Text style={s.chipTxt}>{t.nombre}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={{ alignItems: 'center', backgroundColor: '#050816', borderRadius: 14, overflow: 'hidden' }}>
        <Svg width={ancho} height={alto}>
          <Defs>
            <Brillo id="gSel" color={sel.color} />
            <Brillo id="gSol" color="#FFD34D" />
          </Defs>
          <Circle cx={cxSel} cy={alto / 2} r={rSel} fill="url(#gSel)" />
          <Circle cx={cxSol} cy={alto / 2} r={rSol} fill="url(#gSol)" />
        </Svg>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 }}>
        <Text style={[s.mini, { color: sel.color }]}>● {sel.nombre}</Text>
        <Text style={[s.mini, { color: '#FFD34D' }]}>● El Sol{rSol < 3 ? ' (el puntito)' : ''}</Text>
      </View>
      <Text style={s.titulo2}>{sel.nombre} · {sel.tipo}</Text>
      <Text style={s.texto}>
        {sel.radioSoles >= 1
          ? `Es ${fmt(caben)} veces más ancha que el Sol. Por dentro cabrían unos ${fmt(volumen)} soles.`
          : `Es ${fmt(caben)} veces más angosta que el Sol: en el Sol cabrían unas ${fmt(volumen)} como ella.`}
      </Text>
      <Text style={[s.texto, { marginTop: 6 }]}>{sel.dato}</Text>
    </Tarjeta>
  );
}

// ---------- Colores ----------
function Colores() {
  const { sonar } = useSonido();
  const [i, setI] = useState(2);
  const c = COLORES_TEMP[i];
  return (
    <Tarjeta>
      <Text style={s.label}>🌡️ EL COLOR DICE SU TEMPERATURA</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        {COLORES_TEMP.map((col, k) => (
          <Pressable key={col.nombre} onPress={() => { setI(k); sonar('toque'); }} style={{ flex: 1, alignItems: 'center' }}>
            <View style={[s.bola, { backgroundColor: col.color, transform: [{ scale: k === i ? 1.2 : 1 }] }, k === i && { borderColor: '#fff', borderWidth: 3 }]} />
            <Text style={[s.mini, { marginTop: 6 }]}>{col.nombre}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.barraTemp}>
        {COLORES_TEMP.map((col) => <View key={col.nombre} style={{ flex: 1, backgroundColor: col.color }} />)}
      </View>
      <View style={[s.fila, { marginBottom: 8 }]}><Text style={s.mini}>❄️ más fría</Text><Text style={s.mini}>más caliente 🔥</Text></View>
      <Text style={s.titulo2}>Estrella {c.nombre.toLowerCase()}: unos {c.temp}</Text>
      <Text style={s.texto}>Ejemplo: {c.ejemplo}. Al revés que el fuego de una cocina, en las estrellas el azul es lo más caliente y el rojo lo más "frío".</Text>
    </Tarjeta>
  );
}

// ---------- Ciclo de vida ----------
function DibujoEtapa({ e, tam }: { e: Etapa; tam: number }) {
  const c = tam / 2;
  const r = (e.tam / 80) * (tam / 2);
  return (
    <Svg width={tam} height={tam}>
      <Defs><Brillo id="gEtapa" color={e.color} /></Defs>
      {e.especial === 'nube' && (
        <G opacity={0.85}>
          {[[-0.3, -0.1, 0.55], [0.25, -0.2, 0.5], [0, 0.25, 0.6], [0.35, 0.3, 0.4], [-0.35, 0.3, 0.35]].map(([dx, dy, rr], k) => (
            <Circle key={k} cx={c + dx * r} cy={c + dy * r} r={rr * r} fill={k % 2 ? '#B68CFF' : '#7C5CFF'} opacity={0.5} />
          ))}
          <Circle cx={c} cy={c} r={r * 0.08} fill="#FFD34D" />
        </G>
      )}
      {e.especial === 'anillo' && (
        <G>
          <Ellipse cx={c} cy={c} rx={r} ry={r * 0.8} stroke="#4DE3FF" strokeWidth={r * 0.28} fill="none" opacity={0.7} />
          <Ellipse cx={c} cy={c} rx={r * 0.8} ry={r * 0.62} stroke="#FF6FD8" strokeWidth={r * 0.12} fill="none" opacity={0.6} />
          <Circle cx={c} cy={c} r={4} fill="#fff" />
        </G>
      )}
      {e.especial === 'explosion' && (
        <G>
          <Path
            d={Array.from({ length: 24 }, (_, k) => {
              const a = (k * Math.PI) / 12, rr = k % 2 ? r * 0.45 : r;
              return `${k ? 'L' : 'M'}${c + rr * Math.cos(a)} ${c + rr * Math.sin(a)}`;
            }).join(' ') + ' Z'}
            fill="#FF9B3D"
          />
          <Circle cx={c} cy={c} r={r * 0.45} fill="url(#gEtapa)" />
        </G>
      )}
      {e.especial === 'agujero' && (
        <G>
          <Ellipse cx={c} cy={c} rx={r * 2} ry={r * 0.55} stroke="#FF9B3D" strokeWidth={6} fill="none" opacity={0.9} />
          <Circle cx={c} cy={c} r={r} fill="#000" stroke="#FFC94D" strokeWidth={2} />
          <Path d={`M${c - r * 2} ${c} A ${r * 2} ${r * 0.55} 0 0 1 ${c + r * 2} ${c}`} stroke="#FFC94D" strokeWidth={6} fill="none" />
        </G>
      )}
      {!e.especial && (
        <G>
          {e.brillo && <Circle cx={c} cy={c} r={r * 1.5} fill={e.color} opacity={0.15} />}
          <Circle cx={c} cy={c} r={r} fill="url(#gEtapa)" />
        </G>
      )}
    </Svg>
  );
}

function CicloVida() {
  const { sonar } = useSonido();
  const [camino, setCamino] = useState<'sol' | 'gigante'>('sol');
  const [i, setI] = useState(0);
  const etapas = camino === 'sol' ? VIDA_SOL : VIDA_GIGANTE;
  const e = etapas[i];
  const ir = (k: number) => {
    setI(k);
    sonar(etapas[k].especial === 'explosion' ? 'choque' : 'planeta');
  };
  return (
    <Tarjeta>
      <Text style={s.label}>🔄 LA VIDA DE UNA ESTRELLA</Text>
      <View style={s.selector}>
        {(['sol', 'gigante'] as const).map((k) => (
          <Pressable key={k} onPress={() => { setCamino(k); setI(0); sonar('boton'); }} style={[s.opcion, camino === k && s.opcionActiva]}>
            <Text style={[s.opcionTxt, camino === k && { color: '#fff' }]}>{k === 'sol' ? '⭐ Como el Sol' : '💥 Estrella gigante'}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ alignItems: 'center', backgroundColor: '#050816', borderRadius: 14, paddingVertical: 8 }}>
        <DibujoEtapa e={e} tam={190} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 10 }}>
        {etapas.map((_, k) => (
          <Pressable key={k} onPress={() => ir(k)} hitSlop={8}>
            <View style={[s.punto, k === i && { backgroundColor: colors.accent, width: 22 }]} />
          </Pressable>
        ))}
      </View>
      <Text style={s.titulo2}>{i + 1}. {e.nombre}</Text>
      <Text style={s.texto}>{e.texto}</Text>
      <View style={[s.fila, { marginTop: 12 }]}>
        <Pressable disabled={i === 0} onPress={() => ir(i - 1)} style={[s.btn, i === 0 && { opacity: 0.35 }]}><Text style={s.btnTxt}>‹ Antes</Text></Pressable>
        <Pressable disabled={i === etapas.length - 1} onPress={() => ir(i + 1)} style={[s.btn, s.btnPrim, i === etapas.length - 1 && { opacity: 0.35 }]}><Text style={s.btnTxt}>Después ›</Text></Pressable>
      </View>
    </Tarjeta>
  );
}

// ---------- Cielo de Chile ----------
function CieloChile() {
  const { sonar } = useSonido();
  const [abierta, setAbierta] = useState<string | null>(null);
  return (
    <Tarjeta>
      <Text style={s.label}>🇨🇱 ESTRELLAS QUE PUEDES VER DESDE CHILE</Text>
      {CIELO_CHILE.map((e) => {
        const abierto = abierta === e.nombre;
        const anioLuz = Math.round(ANIO_ACTUAL - e.aniosLuz);
        return (
          <Pressable key={e.nombre} onPress={() => { setAbierta(abierto ? null : e.nombre); sonar('toque'); }} style={s.itemCielo}>
            <View style={s.fila}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <View style={[s.puntoEstrella, { backgroundColor: e.color, shadowColor: e.color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={s.nombreEstrella}>{e.nombre}</Text>
                  <Text style={s.mini}>{e.constelacion} · {e.aniosLuz.toLocaleString('es-CL')} años luz</Text>
                </View>
              </View>
              <Text style={{ color: colors.muted, fontSize: 18 }}>{abierto ? '−' : '+'}</Text>
            </View>
            {abierto && (
              <View style={{ marginTop: 8, marginLeft: 26 }}>
                <Text style={s.texto}>{e.dato}</Text>
                <Text style={[s.texto, { color: colors.accent, marginTop: 6 }]}>
                  ⏳ La luz que ves hoy salió de ahí {e.aniosLuz < 20 ? `hace ${e.aniosLuz.toLocaleString('es-CL')} años, cerca del año ${anioLuz}` : `cerca del año ${anioLuz}`}.
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </Tarjeta>
  );
}

export default function Estrellas() {
  const { width } = useWindowDimensions();
  const ancho = Math.min(width, 900) - (width > 700 ? 64 : 36) - 36;
  const dato = DATOS_ESTRELLAS[new Date().getDate() % DATOS_ESTRELLAS.length];
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <Pantalla>
      <Pressable onPress={volver} style={s.volver}><Text style={{ color: colors.text, fontWeight: '800' }}>‹ Volver</Text></Pressable>
      <Text style={s.titulo}>Estrellas</Text>
      <Text style={s.sub}>El Sol es una estrella, y cada puntito del cielo también es un sol lejano.</Text>
      <Tarjeta style={{ borderColor: '#3B2E6B', backgroundColor: 'rgba(40,24,80,0.9)' }}>
        <Text style={s.label}>✨ ¿SABÍAS QUE...?</Text>
        <Text style={s.texto}>{dato}</Text>
      </Tarjeta>
      <Comparador ancho={ancho} />
      <Colores />
      <CicloVida />
      <CieloChile />
    </Pantalla>
  );
}

const s = StyleSheet.create({
  volver: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, marginBottom: 12 },
  titulo: { color: colors.text, fontSize: 28, fontWeight: '900' },
  sub: { color: colors.muted, fontSize: 15, marginTop: 4, marginBottom: 14 },
  label: { color: colors.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 10 },
  titulo2: { color: colors.text, fontSize: 19, fontWeight: '900', marginTop: 10, marginBottom: 4 },
  texto: { color: colors.text, fontSize: 15, lineHeight: 22 },
  mini: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  chip: { borderWidth: 1.5, borderColor: colors.cardBorder, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipTxt: { color: colors.text, fontWeight: '700' },
  bola: { width: 38, height: 38, borderRadius: 19 },
  barraTemp: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginBottom: 4 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selector: { flexDirection: 'row', backgroundColor: '#0A0F26', borderRadius: 999, padding: 4, marginBottom: 12 },
  opcion: { flex: 1, paddingVertical: 9, borderRadius: 999, alignItems: 'center' },
  opcionActiva: { backgroundColor: colors.primary },
  opcionTxt: { color: colors.muted, fontWeight: '800', fontSize: 14 },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2A3566' },
  btn: { paddingHorizontal: 20, paddingVertical: 11, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)' },
  btnPrim: { backgroundColor: colors.primary },
  btnTxt: { color: '#fff', fontWeight: '800', fontSize: 15 },
  itemCielo: { paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.cardBorder },
  puntoEstrella: { width: 14, height: 14, borderRadius: 7, marginRight: 12, shadowOpacity: 1, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  nombreEstrella: { color: colors.text, fontSize: 16, fontWeight: '800' },
});
