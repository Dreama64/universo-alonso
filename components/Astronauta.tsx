import React from 'react';
import Svg, { Circle, Rect, Ellipse, Path, Line, G } from 'react-native-svg';
import { ConfigAstronauta } from '../context/Hangar';

function oscurecer(hex: string, f = 0.78) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}

function Insignia({ tipo, x, y }: { tipo: ConfigAstronauta['insignia']; x: number; y: number }) {
  const c = '#FFC94D';
  if (tipo === 'estrella') {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3.2 : 7.5;
      return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`;
    }).join(' ');
    return <Path d={`M${pts} Z`} fill={c} />;
  }
  if (tipo === 'planeta') {
    return (
      <G>
        <Circle cx={x} cy={y} r={5} fill="#7C5CFF" />
        <Ellipse cx={x} cy={y} rx={9} ry={2.6} stroke={c} strokeWidth={1.6} fill="none" />
      </G>
    );
  }
  if (tipo === 'rayo') return <Path d={`M${x + 2} ${y - 8} L${x - 5} ${y + 1} L${x} ${y + 1} L${x - 2} ${y + 8} L${x + 5} ${y - 1} L${x} ${y - 1} Z`} fill={c} />;
  return <Path d={`M${x} ${y + 6} C${x - 9} ${y} ${x - 6} ${y - 7} ${x} ${y - 3} C${x + 6} ${y - 7} ${x + 9} ${y} ${x} ${y + 6} Z`} fill="#FF5C7A" />;
}

export default function Astronauta({ config, ancho }: { config: ConfigAstronauta; ancho: number }) {
  const t = config.traje;
  const sombra = oscurecer(t);
  return (
    <Svg width={ancho} height={ancho * 1.3} viewBox="0 0 100 130">
      {config.antena && (
        <G>
          <Line x1={64} y1={16} x2={72} y2={3} stroke="#9AA6C8" strokeWidth={2.5} />
          <Circle cx={72} cy={3} r={3.5} fill="#FF5C7A" />
        </G>
      )}
      {/* mochila */}
      <Rect x={20} y={58} width={60} height={44} rx={10} fill={sombra} />
      {/* piernas */}
      <Rect x={32} y={96} width={15} height={28} rx={6} fill={t} />
      <Rect x={53} y={96} width={15} height={28} rx={6} fill={t} />
      <Rect x={30} y={116} width={19} height={10} rx={4} fill="#5D6685" />
      <Rect x={51} y={116} width={19} height={10} rx={4} fill="#5D6685" />
      {/* brazos */}
      <Rect x={13} y={64} width={14} height={34} rx={7} fill={t} />
      <Rect x={73} y={64} width={14} height={34} rx={7} fill={t} />
      <Circle cx={20} cy={98} r={6} fill="#5D6685" />
      <Circle cx={80} cy={98} r={6} fill="#5D6685" />
      {/* cuerpo */}
      <Rect x={25} y={58} width={50} height={46} rx={14} fill={t} />
      <Rect x={36} y={74} width={28} height={18} rx={5} fill={sombra} />
      <Insignia tipo={config.insignia} x={50} y={83} />
      {/* casco */}
      <Circle cx={50} cy={36} r={27} fill={t} />
      <Circle cx={50} cy={36} r={27} stroke={sombra} strokeWidth={2} fill="none" />
      <Ellipse cx={50} cy={38} rx={19} ry={15} fill={config.visor} />
      <Ellipse cx={50} cy={38} rx={19} ry={15} fill="#000" opacity={0.18} />
      <Path d="M38 32 Q44 26 52 27" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} />
    </Svg>
  );
}
