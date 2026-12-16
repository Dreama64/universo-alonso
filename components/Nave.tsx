import React from 'react';
import Svg, { Path, Circle, Rect, G, Defs, ClipPath, Ellipse } from 'react-native-svg';
import { ConfigNave } from '../context/Hangar';

const CUERPOS = {
  clasica: 'M50 6 C69 28 72 60 69 100 L31 100 C28 60 31 28 50 6 Z',
  capsula: 'M50 12 C77 12 79 58 71 100 L29 100 C21 58 23 12 50 12 Z',
  flecha: 'M50 2 L65 58 L63 102 L37 102 L35 58 Z',
};

function Alas({ tipo, color }: { tipo: ConfigNave['alas']; color: string }) {
  const izq =
    tipo === 'triangulo' ? ['M33 66 L9 108 L33 100 Z']
    : tipo === 'curvas' ? ['M33 58 Q3 86 11 118 Q20 104 33 100 Z']
    : ['M33 54 L16 76 L33 74 Z', 'M33 82 L10 112 L33 102 Z'];
  return (
    <G>
      {izq.map((d, i) => <Path key={'i' + i} d={d} fill={color} />)}
      {izq.map((d, i) => <Path key={'d' + i} d={d} fill={color} transform="translate(100 0) scale(-1 1)" />)}
    </G>
  );
}

// Nave dibujada apuntando hacia arriba. "llama" = intensidad del fuego (0 = apagado)
export default function Nave({ config, ancho, llama = 0 }: { config: ConfigNave; ancho: number; llama?: number }) {
  const alto = ancho * 1.45;
  const cuerpo = CUERPOS[config.cuerpo];
  return (
    <Svg width={ancho} height={alto} viewBox="0 0 100 145">
      <Defs>
        <ClipPath id="clipCuerpo"><Path d={cuerpo} /></ClipPath>
      </Defs>
      {llama > 0 && (
        <G>
          <Path d={`M38 106 Q50 ${120 + 22 * llama} 62 106 Z`} fill={config.llama} opacity={0.9} />
          <Path d={`M44 106 Q50 ${114 + 12 * llama} 56 106 Z`} fill="#FFF3B0" />
        </G>
      )}
      <Rect x={39} y={98} width={22} height={10} rx={3} fill="#5D6685" />
      <Alas tipo={config.alas} color={config.franja} />
      <Path d={cuerpo} fill={config.color} />
      <G clipPath="url(#clipCuerpo)">
        <Rect x={0} y={74} width={100} height={9} fill={config.franja} />
        <Rect x={56} y={0} width={20} height={110} fill="#000" opacity={0.08} />
      </G>
      <Circle cx={50} cy={48} r={11} fill="#1B2A55" stroke="#9AA6C8" strokeWidth={3} />
      <Ellipse cx={46} cy={44} rx={4} ry={3} fill="#fff" opacity={0.6} />
    </Svg>
  );
}
