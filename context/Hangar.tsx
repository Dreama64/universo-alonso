import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NOMBRE } from '../constants/config';

export type ConfigAstronauta = {
  nombre: string;
  traje: string;
  visor: string;
  insignia: 'estrella' | 'planeta' | 'rayo' | 'corazon';
  antena: boolean;
};

export type ConfigNave = {
  nombre: string;
  cuerpo: 'clasica' | 'capsula' | 'flecha';
  alas: 'triangulo' | 'curvas' | 'dobles';
  color: string;
  franja: string;
  llama: string;
};

type Hangar = {
  astronauta: ConfigAstronauta;
  nave: ConfigNave;
  setAstronauta: (c: Partial<ConfigAstronauta>) => void;
  setNave: (c: Partial<ConfigNave>) => void;
};

export const ASTRONAUTA_INICIAL: ConfigAstronauta = {
  nombre: `Comandante ${NOMBRE}`, traje: '#F2F4FA', visor: '#FFB347', insignia: 'estrella', antena: false,
};
export const NAVE_INICIAL: ConfigNave = {
  nombre: 'Halcón Austral', cuerpo: 'clasica', alas: 'triangulo', color: '#E9ECF5', franja: '#FF5C7A', llama: '#FF9B3D',
};

const CLAVE = 'hangar-v1';
const Ctx = createContext<Hangar | null>(null);

export function HangarProvider({ children }: { children: React.ReactNode }) {
  const [astronauta, setA] = useState(ASTRONAUTA_INICIAL);
  const [nave, setN] = useState(NAVE_INICIAL);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((v) => {
        if (!v) return;
        const d = JSON.parse(v);
        if (d.astronauta) setA({ ...ASTRONAUTA_INICIAL, ...d.astronauta });
        if (d.nave) setN({ ...NAVE_INICIAL, ...d.nave });
      })
      .catch(() => {})
      .finally(() => setCargado(true));
  }, []);

  useEffect(() => {
    if (cargado) AsyncStorage.setItem(CLAVE, JSON.stringify({ astronauta, nave })).catch(() => {});
  }, [astronauta, nave, cargado]);

  return (
    <Ctx.Provider
      value={{
        astronauta, nave,
        setAstronauta: (c) => setA((a) => ({ ...a, ...c })),
        setNave: (c) => setN((n) => ({ ...n, ...c })),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useHangar() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useHangar fuera de HangarProvider');
  return c;
}
