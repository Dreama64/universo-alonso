import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pantalla, Titulo, Tarjeta } from '../../components/UI';
import { colors, NOMBRE } from '../../constants/config';
import { PREGUNTAS, Pregunta } from '../../constants/quiz';
import { useSonido } from '../../context/Sonido';


const POR_RONDA = 10;
const RECORD = 'quiz-record-v1';

function mezclar<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type PreguntaMezclada = Pregunta & { orden: number[] };

function nuevaRonda(): PreguntaMezclada[] {
  return mezclar(PREGUNTAS).slice(0, POR_RONDA).map((p) => ({ ...p, orden: mezclar(p.opciones.map((_, i) => i)) }));
}

function rango(puntos: number) {
  if (puntos === POR_RONDA) return { medalla: '🏅', titulo: 'Comandante Galáctico', frase: '¡Perfecto! La NASA te está buscando.' };
  if (puntos >= 7) return { medalla: '🥇', titulo: 'Astronauta', frase: '¡Excelente! Estás listo para despegar.' };
  if (puntos >= 4) return { medalla: '🥈', titulo: 'Cadete Espacial', frase: '¡Muy bien! Sigue entrenando.' };
  return { medalla: '🥉', titulo: 'Explorador', frase: 'Todo astronauta empezó así. ¡Intenta otra vez!' };
}

export default function Quiz() {
  const [ronda, setRonda] = useState<PreguntaMezclada[] | null>(null);
  const [n, setN] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(RECORD).then((v) => v && setRecord(parseInt(v) || 0)).catch(() => {});
  }, []);

  const { sonar } = useSonido();
  const empezar = () => { sonar('boton'); setRonda(nuevaRonda()); setN(0); setElegida(null); setPuntos(0); };

  const terminado = ronda && n >= ronda.length;
  useEffect(() => {
    if (terminado) sonar(puntos >= 7 ? 'victoria' : 'parada');
    if (terminado && puntos > record) {
      setRecord(puntos);
      AsyncStorage.setItem(RECORD, String(puntos)).catch(() => {});
    }
  }, [terminado]);

  if (!ronda) {
    return (
      <Pantalla>
        <Titulo sub={`${POR_RONDA} preguntas. ¿Cuánto sabes del universo, ${NOMBRE}?`}>Quiz espacial</Titulo>
        <Tarjeta style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Text style={{ fontSize: 70 }}>🧑‍🚀</Text>
          <Text style={s.grande}>¿Listo para el entrenamiento?</Text>
          <Text style={s.muted}>Tu récord: {record} de {POR_RONDA} {record > 0 ? rango(record).medalla : ''}</Text>
          <Pressable onPress={empezar} style={s.boton}><Text style={s.botonTxt}>🚀 Empezar</Text></Pressable>
        </Tarjeta>
        <Tarjeta>
          <Text style={s.label}>MEDALLAS</Text>
          {[10, 7, 4, 0].map((p) => {
            const r = rango(p);
            return <Text key={p} style={s.medallaLinea}>{r.medalla}  {r.titulo} <Text style={s.muted}>· {p === 10 ? '10' : p === 0 ? '0-3' : p === 7 ? '7-9' : '4-6'} correctas</Text></Text>;
          })}
        </Tarjeta>
      </Pantalla>
    );
  }

  if (terminado) {
    const r = rango(puntos);
    return (
      <Pantalla>
        <Titulo>¡Misión cumplida!</Titulo>
        <Tarjeta style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Text style={{ fontSize: 80 }}>{r.medalla}</Text>
          <Text style={[s.grande, { color: colors.accent }]}>{r.titulo}</Text>
          <Text style={s.puntaje}>{puntos} / {POR_RONDA}</Text>
          <Text style={s.muted}>{r.frase}</Text>
          {puntos >= record && puntos > 0 && <Text style={[s.muted, { color: colors.green, marginTop: 6 }]}>⭐ ¡Nuevo récord!</Text>}
          <Pressable onPress={empezar} style={s.boton}><Text style={s.botonTxt}>🔄 Jugar otra vez</Text></Pressable>
        </Tarjeta>
      </Pantalla>
    );
  }

  const p = ronda[n];
  const respondida = elegida !== null;

  return (
    <Pantalla>
      <View style={s.barraFondo}><View style={[s.barra, { width: `${(n / ronda.length) * 100}%` }]} /></View>
      <Text style={s.contador}>Pregunta {n + 1} de {ronda.length} · ⭐ {puntos}</Text>
      <Tarjeta>
        <Text style={s.pregunta}>{p.pregunta}</Text>
      </Tarjeta>
      {p.orden.map((idx) => {
        const correcta = idx === p.correcta;
        const esta = elegida === idx;
        let estilo = {};
        if (respondida && correcta) estilo = { borderColor: colors.green, backgroundColor: 'rgba(61,220,151,0.15)' };
        else if (respondida && esta) estilo = { borderColor: colors.red, backgroundColor: 'rgba(255,92,122,0.15)' };
        return (
          <Pressable
            key={idx}
            disabled={respondida}
            onPress={() => { setElegida(idx); if (correcta) setPuntos((v) => v + 1); sonar(correcta ? 'correcto' : 'incorrecto'); }}
            style={({ pressed }) => [s.opcion, estilo, pressed && { opacity: 0.7 }]}
          >
            <Text style={s.opcionTxt}>{p.opciones[idx]}</Text>
            {respondida && correcta && <Text style={s.opcionTxt}>✅</Text>}
            {respondida && esta && !correcta && <Text style={s.opcionTxt}>❌</Text>}
          </Pressable>
        );
      })}
      {respondida && (
        <>
          <Tarjeta style={{ marginTop: 6 }}>
            <Text style={[s.label, { color: elegida === p.correcta ? colors.green : colors.red }]}>
              {elegida === p.correcta ? '¡CORRECTO! 🎉' : 'CASI... 💫'}
            </Text>
            <Text style={s.explicacion}>{p.explicacion}</Text>
          </Tarjeta>
          <Pressable onPress={() => { setN((v) => v + 1); setElegida(null); sonar('toque'); }} style={[s.boton, { alignSelf: 'stretch', alignItems: 'center' }]}>
            <Text style={s.botonTxt}>{n + 1 === ronda.length ? 'Ver resultado 🏁' : 'Siguiente ➜'}</Text>
          </Pressable>
        </>
      )}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  grande: { color: colors.text, fontSize: 22, fontWeight: '900', marginTop: 10, textAlign: 'center' },
  muted: { color: colors.muted, fontSize: 15, marginTop: 6, textAlign: 'center' },
  puntaje: { color: colors.text, fontSize: 48, fontWeight: '900', marginTop: 6 },
  boton: { backgroundColor: colors.primary, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 999, marginTop: 18 },
  botonTxt: { color: '#fff', fontWeight: '900', fontSize: 17 },
  label: { color: colors.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  medallaLinea: { color: colors.text, fontSize: 16, fontWeight: '700', marginVertical: 4 },
  barraFondo: { height: 8, backgroundColor: colors.card, borderRadius: 999, overflow: 'hidden' },
  barra: { height: 8, backgroundColor: colors.accent, borderRadius: 999 },
  contador: { color: colors.muted, fontWeight: '700', marginVertical: 10 },
  pregunta: { color: colors.text, fontSize: 21, fontWeight: '800', lineHeight: 28 },
  opcion: { flexDirection: 'row', justifyContent: 'space-between', borderWidth: 2, borderColor: colors.cardBorder, backgroundColor: 'rgba(15,21,48,0.92)', borderRadius: 16, padding: 16, marginBottom: 10 },
  opcionTxt: { color: colors.text, fontSize: 17, fontWeight: '700' },
  explicacion: { color: colors.text, fontSize: 15, lineHeight: 22 },
});
