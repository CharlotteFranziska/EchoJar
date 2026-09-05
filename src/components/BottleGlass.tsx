import React from 'react';
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

/**
 * Die Flasche lebt in einem 200x300 Koordinatensystem.
 * Alles andere (schwebende Erinnerungen) rechnet mit denselben Werten
 * und wird ueber die Skalierung in Pixel umgerechnet.
 */
export const VB_W = 200;
export const VB_H = 300;

/** Innenraum, in dem die Erinnerungen schweben duerfen. */
export const CAVITY = { cx: 100, cy: 212, rx: 80, ry: 68 };

/** Breiter Bauch: an der weitesten Stelle nutzt das Glas fast die volle Breite. */
const BODY =
  'M 84 60 C 84 86 34 92 20 140 C 7 178 8 236 34 270 ' +
  'C 48 286 70 292 100 292 C 130 292 152 286 166 270 ' +
  'C 192 236 193 178 180 140 C 166 92 116 86 116 60 Z';
const NECK = 'M 82 30 L 118 30 L 116 62 L 84 62 Z';
/** Nur die Seitenwaende - die Unterkante des Halses liegt hinter der Schulter. */
const NECK_EDGES = 'M 82 30 L 84 62 M 118 30 L 116 62';
const CORK =
  'M 79 6 C 79 3 82 1 86 1 L 114 1 C 118 1 121 3 121 6 L 120 28 C 120 31 117 33 113 33 ' +
  'L 87 33 C 83 33 80 31 80 28 Z';
const SHINE_BODY = 'M 42 130 C 25 172 27 242 47 277 C 29 246 25 170 50 128 Z';
const SHINE_NECK = 'M 88 36 L 91 36 L 90 60 L 87 60 Z';

type Props = { width: number; layer: 'back' | 'front' };

export default function BottleGlass({ width, layer }: Props) {
  const height = (width * VB_H) / VB_W;

  if (layer === 'back') {
    return (
      <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
        <Defs>
          <LinearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#7C68B8" stopOpacity="0.30" />
            <Stop offset="0.45" stopColor="#33265E" stopOpacity="0.46" />
            <Stop offset="1" stopColor="#150E2E" stopOpacity="0.66" />
          </LinearGradient>
          <RadialGradient id="innerLight" cx="50%" cy="68%" r="58%">
            <Stop offset="0" stopColor="#F2B457" stopOpacity="0.34" />
            <Stop offset="0.6" stopColor="#C77BA8" stopOpacity="0.12" />
            <Stop offset="1" stopColor="#F2B457" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="groundGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#F2B457" stopOpacity="0.22" />
            <Stop offset="1" stopColor="#F2B457" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Ellipse cx="100" cy="294" rx="92" ry="15" fill="url(#groundGlow)" />
        <Path d={NECK} fill="url(#glass)" />
        <Path d={BODY} fill="url(#glass)" />
        <Ellipse cx="100" cy="205" rx="82" ry="92" fill="url(#innerLight)" />
      </Svg>
    );
  }

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
      <Defs>
        <LinearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#D6C6FF" stopOpacity="0.55" />
          <Stop offset="0.5" stopColor="#8E7DC4" stopOpacity="0.28" />
          <Stop offset="1" stopColor="#D6C6FF" stopOpacity="0.5" />
        </LinearGradient>
        <LinearGradient id="cork" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#8A5F3B" />
          <Stop offset="0.35" stopColor="#C08A56" />
          <Stop offset="1" stopColor="#6F4A2C" />
        </LinearGradient>
      </Defs>

      <Path d={BODY} fill="none" stroke="url(#edge)" strokeWidth="1.6" />
      <Path d={NECK_EDGES} fill="none" stroke="url(#edge)" strokeWidth="1.6" />
      <Path d={SHINE_BODY} fill="#FFFFFF" opacity="0.16" />
      <Path d={SHINE_NECK} fill="#FFFFFF" opacity="0.2" />

      <Path d={CORK} fill="url(#cork)" />
      <Path d={CORK} fill="none" stroke="#3E2917" strokeWidth="1" opacity="0.6" />
      <Path d="M 82 30 L 118 30" stroke="#3E2917" strokeWidth="1" opacity="0.35" />
      <Ellipse cx="100" cy="31" rx="19" ry="3.6" fill="#C9BBEA" opacity="0.4" />
    </Svg>
  );
}
