import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pantalla, Titulo, Tarjeta } from '../../components/UI';
import { colors } from '../../constants/config';
import { PLANETAS, EXTRAS_PESO } from '../../constants/planetas';
import { useSonido } from '../../context/Sonido';


const GUARDADO = 'peso-edad-v1';

function edadEnAnios(dia: number, mes: number, anio: number) {
  const nac = new Date(anio, mes - 1, dia);
  if (isNaN(nac.getTime()) || nac > new Date()) return null;
  return (Date.now() - nac.getTime()) / (365.25 * 86400000);
}

function Campo({ label, value, onChange, ancho = 1, placeholder }: { label: string; value: string; onChange: (v: string) => void; ancho?: number; placeholder?: string }) {
  return (
    <View style={{ flex: ancho }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={(v) => onChange(v.replace(/[^0-9.,]/g, ''))}
        keyboardType="numeric"
        placeholder={placeholder}
        placeholderTextColor="#4A5580"
        style={s.input}
        maxLength={5}
      />
    </View>
  );
}

export default function Peso() {
  const { width } = useWindowDimensions();
  const columnas = width > 700 ? 3 : 2;
  const { sonar } = useSonido();
  const [modo, setModo] = useState<'peso' | 'edad'>('peso');
  const [peso, setPeso] = useState('');
  const [dia, setDia] = useState('');
  const [mes, setMes] = useState('');
  const [anio, setAnio] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(GUARDADO).then((v) => {
      if (!v) return;
      try {
        const d = JSON.parse(v);
        setPeso(d.peso ?? ''); setDia(d.dia ?? ''); setMes(d.mes ?? ''); setAnio(d.anio ?? '');
      } catch {}
    }).catch(() => {});
  }, []);
  useEffect(() => {
    AsyncStorage.setItem(GUARDADO, JSON.stringify({ peso, dia, mes, anio })).catch(() => {});
  }, [peso, dia, mes, anio]);

  const kg = parseFloat(peso.replace(',', '.'));
  const edad = edadEnAnios(parseInt(dia), parseInt(mes), parseInt(anio));

  const mundosPeso = [...PLANETAS.map((p) => ({ id: p.id, nombre: p.nombre, emoji: p.emoji, gravedad: p.gravedad })), ...EXTRAS_PESO];

  const comentarioPeso = (g: number) =>
    g > 5 ? '¡Ni podrías levantarte!' : g > 1.5 ? 'Te costaría caminar' : g > 0.95 && g < 1.05 ? 'Igual que aquí' : g < 0.2 ? '¡Saltarías altísimo!' : g < 0.5 ? 'Darías saltos enormes' : 'Te sentirías más liviano';

  return (
    <Pantalla>
      <Titulo sub="La gravedad cambia en cada mundo, y los años también.">Mi peso y mi edad</Titulo>

      <View style={s.selector}>
        {(['peso', 'edad'] as const).map((m) => (
          <Pressable key={m} onPress={() => { setModo(m); sonar('toque'); }} style={[s.opcion, modo === m && s.opcionActiva]}>
            <Text style={[s.opcionTxt, modo === m && { color: '#fff' }]}>{m === 'peso' ? '⚖️ Mi peso' : '🎂 Mi edad'}</Text>
          </Pressable>
        ))}
      </View>

      {modo === 'peso' ? (
        <>
          <Tarjeta>
            <Campo label="¿Cuánto pesas en la Tierra? (kg)" value={peso} onChange={setPeso} placeholder="Ej: 40" />
          </Tarjeta>
          {kg > 0 ? (
            <View style={s.grid}>
              {mundosPeso.filter((m) => m.id !== 'tierra').map((m) => (
                <View key={m.id} style={{ width: `${100 / columnas}%`, padding: 5 }}>
                  <View style={s.celda}>
                    <Text style={{ fontSize: 30 }}>{m.emoji}</Text>
                    <Text style={s.celdaNombre}>{m.nombre}</Text>
                    <Text style={s.celdaValor}>{(kg * m.gravedad).toLocaleString('es-CL', { maximumFractionDigits: 1 })} kg</Text>
                    <Text style={s.celdaComentario}>{comentarioPeso(m.gravedad)}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={s.vacio}>Escribe tu peso para ver los resultados 👆</Text>
          )}
        </>
      ) : (
        <>
          <Tarjeta>
            <Text style={[s.label, { marginBottom: 0 }]}>¿Cuándo naciste?</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Campo label="Día" value={dia} onChange={setDia} placeholder="15" />
              <Campo label="Mes" value={mes} onChange={setMes} placeholder="6" />
              <Campo label="Año" value={anio} onChange={setAnio} ancho={1.5} placeholder="2015" />
            </View>
          </Tarjeta>
          {edad !== null && anio.length === 4 ? (
            <View style={s.grid}>
              {PLANETAS.map((p) => {
                const e = edad / p.anio;
                const vueltas = Math.floor(e);
                return (
                  <View key={p.id} style={{ width: `${100 / columnas}%`, padding: 5 }}>
                    <View style={[s.celda, p.id === 'tierra' && { borderColor: colors.accent }]}>
                      <Text style={{ fontSize: 30 }}>{p.emoji}</Text>
                      <Text style={s.celdaNombre}>{p.nombre}</Text>
                      <Text style={s.celdaValor}>
                        {e >= 1 ? `${vueltas} ${vueltas === 1 ? 'año' : 'años'}` : `${Math.round(e * 12 * 10) / 10} meses`}
                      </Text>
                      <Text style={s.celdaComentario}>
                        {p.id === 'tierra' ? 'Tu edad de verdad' : e < 1 ? 'Ni un cumpleaños aún' : vueltas > edad ? '¡Muchos cumpleaños!' : 'Menos cumpleaños'}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text style={s.vacio}>Escribe tu fecha de nacimiento 👆</Text>
          )}
          <Text style={s.nota}>Un "año" es lo que tarda cada planeta en dar una vuelta completa al Sol.</Text>
        </>
      )}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  selector: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 999, padding: 4, marginBottom: 14, borderWidth: 1, borderColor: colors.cardBorder },
  opcion: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  opcionActiva: { backgroundColor: colors.primary },
  opcionTxt: { color: colors.muted, fontWeight: '800', fontSize: 15 },
  label: { color: colors.muted, fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 4 },
  input: { backgroundColor: '#0A0F26', borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 14, color: colors.text, fontSize: 22, fontWeight: '800', paddingHorizontal: 14, paddingVertical: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  celda: { backgroundColor: 'rgba(15,21,48,0.92)', borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 18, padding: 14, alignItems: 'center' },
  celdaNombre: { color: colors.muted, fontWeight: '700', marginTop: 4 },
  celdaValor: { color: colors.text, fontSize: 22, fontWeight: '900', marginTop: 2 },
  celdaComentario: { color: colors.green, fontSize: 12, fontWeight: '700', marginTop: 4, textAlign: 'center' },
  vacio: { color: colors.muted, textAlign: 'center', marginTop: 10, fontSize: 15 },
  nota: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 12 },
});
