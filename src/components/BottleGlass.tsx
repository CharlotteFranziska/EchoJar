import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

/**
 * Die Flasche ist die 1:1 übernommene SVG-Vorlage (600er-System) und
 * wird per Gruppen-Transform in das App-Koordinatensystem gelegt.
 * Aufgeteilt in zwei Ebenen, damit die Erinnerungen IM Glas schweben:
 * hinten Glas + Flüssigkeit, vorne Linien, Lichter, Sockel und Korken.
 */

/** Sichtbarer Ausschnitt (SVG-viewBox) in App-Koordinaten. */
export const VIEWBOX_WIDTH = 200;
export const VIEWBOX_HEIGHT = 266;
export const VIEWBOX_TOP = 30;

/** Innenraum, in dem die Erinnerungen schweben dürfen (App-Koordinaten). */
export const CAVITY = { cx: 100, cy: 207, rx: 72, ry: 60 };

/** 600er-Vorlage -> App-Koordinaten (Flasche mittig, volle Breite). */
const TEMPLATE_SCALE = 0.5818;
const TEMPLATE_TRANSFORM = `translate(${100 - 300 * TEMPLATE_SCALE} ${34 - 78 * TEMPLATE_SCALE}) scale(${TEMPLATE_SCALE})`;

const INK = '#121921';

/** Äußere Glas-Silhouette (Korpus samt Hals). */
const BODY =
  'M 270 120 C 250 120 240 125 240 135 C 240 145 255 150 260 155 ' +
  'C 260 160 250 185 235 205 C 200 250 135 290 135 380 ' +
  'C 135 480 200 520 300 520 C 400 520 465 480 465 380 ' +
  'C 465 290 400 250 365 205 C 350 185 340 160 340 155 ' +
  'C 345 150 360 145 360 135 C 360 125 350 120 330 120 Z';

/** Flüssigkeit (auch für die innere Abdunklung genutzt). */
const LIQUID =
  'M 272 170 C 255 190 245 210 230 230 C 195 275 160 315 160 380 ' +
  'C 160 460 210 498 300 498 C 390 498 440 460 440 380 ' +
  'C 440 315 405 275 370 230 C 355 210 345 190 328 170 Z';

/** Großes Glanzlicht rechts. */
const SHINE_BIG =
  'M 365 240 C 400 280 420 330 415 380 C 410 425 385 455 360 465 ' +
  'C 380 445 398 415 400 375 C 402 330 388 285 365 240 Z';

/** Zweites Glanzlicht links. */
const SHINE_SECOND =
  'M 242 200 C 215 240 180 295 175 350 C 172 380 178 410 185 430 ' +
  'C 178 405 172 375 175 345 C 180 295 212 242 242 200 Z';

/** Glasrand / Hals. */
const RIM_1 =
  'M 240 135 C 240 148 255 152 300 152 C 345 152 360 148 360 135 ' +
  'C 360 122 345 118 300 118 C 255 118 240 122 240 135 Z';
const RIM_2 = 'M 245 150 C 250 160 270 165 300 165 C 330 165 350 160 355 150';

/** Standsockel. */
const PEDESTAL =
  'M 215 490 C 215 490 250 505 300 505 C 350 505 385 490 385 490 ' +
  'C 395 500 380 515 300 515 C 220 515 205 500 215 490 Z';
const PEDESTAL_LINE = 'M 225 495 C 255 508 345 508 375 495';

/** Korken: Zapfen im Hals, Kappe, Deckel-Ellipse. */
const CORK_PLUG = 'M 268 120 L 270 142 C 270 146 330 146 330 142 L 332 120 Z';
const CORK_MAIN = 'M 255 85 L 253 112 C 253 118 347 118 347 112 L 345 85 C 345 78 255 78 255 85 Z';

/** Maserung auf dem Korken. */
const CORK_TEXTURES = [
  { d: 'M 265 92 Q 285 95 305 91', opacity: 0.7 },
  { d: 'M 280 102 Q 310 104 335 99', opacity: 0.7 },
  { d: 'M 260 105 Q 275 107 290 104', opacity: 0.6 },
  { d: 'M 275 128 Q 300 131 325 127', opacity: 0.6 },
];

/** Weiße Lichtkanten (Hals und linke Flanke). */
const HIGHLIGHT_NECK = 'M 250 135 C 250 128 270 124 300 124';
const HIGHLIGHT_FLANK = 'M 248 210 C 235 230 200 280 180 340';

/** Funkel-Bläschen in der Flüssigkeit. */
const SPARKLES = [
  { cx: 270, cy: 300, r: 3.5 },
  { cx: 330, cy: 320, r: 2 },
  { cx: 240, cy: 350, r: 4.5 },
  { cx: 360, cy: 360, r: 2.5 },
  { cx: 290, cy: 380, r: 3.5 },
  { cx: 220, cy: 400, r: 2 },
  { cx: 380, cy: 410, r: 3 },
  { cx: 310, cy: 425, r: 4 },
  { cx: 250, cy: 445, r: 2.5 },
  { cx: 340, cy: 450, r: 3.5 },
  { cx: 280, cy: 470, r: 2 },
  { cx: 320, cy: 270, r: 2.5 },
  { cx: 300, cy: 340, r: 1.5 },
  { cx: 350, cy: 420, r: 1.5 },
  { cx: 260, cy: 320, r: 2 },
  { cx: 370, cy: 330, r: 3 },
];

type Props = { width: number; layer: 'back' | 'front' };

export default function BottleGlass({ width, layer }: Props) {
  const height = (width * VIEWBOX_HEIGHT) / VIEWBOX_WIDTH;

  if (layer === 'back') {
    return (
      <Svg
        width={width}
        height={height}
        viewBox={`0 ${VIEWBOX_TOP} ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
      >
        <Defs>
          <RadialGradient id="dropShadow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#2a3859" stopOpacity="0.7" />
            <Stop offset="0.6" stopColor="#2a3859" stopOpacity="0.3" />
            <Stop offset="1" stopColor="#2a3859" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="liquidGrad" cx="45%" cy="55%" r="55%">
            <Stop offset="0" stopColor="#e2faff" />
            <Stop offset="0.35" stopColor="#a2f3ed" />
            <Stop offset="0.7" stopColor="#5be2e5" />
            <Stop offset="1" stopColor="#32b5ca" />
          </RadialGradient>
          <LinearGradient id="glassGlow" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
            <Stop offset="0.3" stopColor="#c1f3f7" stopOpacity="0.6" />
            <Stop offset="0.7" stopColor="#7be1ec" stopOpacity="0.3" />
            <Stop offset="1" stopColor="#ffffff" stopOpacity="0.8" />
          </LinearGradient>
          <RadialGradient id="innerShadow" cx="50%" cy="50%" r="50%">
            <Stop offset="0.7" stopColor="#1b5e72" stopOpacity="0" />
            <Stop offset="1" stopColor="#1b5e72" stopOpacity="0.45" />
          </RadialGradient>
        </Defs>

        <G transform={TEMPLATE_TRANSFORM}>
          <Ellipse cx="300" cy="528" rx="175" ry="20" fill="url(#dropShadow)" />
          <Path d={BODY} fill="url(#glassGlow)" />
          <Path d={LIQUID} fill="url(#liquidGrad)" />
          <Path d={LIQUID} fill="url(#innerShadow)" />
        </G>
      </Svg>
    );
  }

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 ${VIEWBOX_TOP} ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
    >
      <Defs>
        <LinearGradient id="corkGrad" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#d7a16c" />
          <Stop offset="0.25" stopColor="#f3cb98" />
          <Stop offset="0.65" stopColor="#e2b07b" />
          <Stop offset="1" stopColor="#b67b48" />
        </LinearGradient>
        <LinearGradient id="corkTopGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fae1c3" />
          <Stop offset="1" stopColor="#e2b07b" />
        </LinearGradient>
      </Defs>

      <G transform={TEMPLATE_TRANSFORM}>
        {/* Funkel-Bläschen und Lichter liegen VOR den Erinnerungen (Glas-Effekt). */}
        <G fill="#ffffff" opacity="0.85">
          {SPARKLES.map((s, i) => (
            <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} />
          ))}
        </G>

        <Path d={SHINE_BIG} fill="#ffffff" opacity="0.88" />
        <Path d={SHINE_SECOND} fill="#ffffff" opacity="0.6" />

        {/* Umriss der Silhouette (die Füllung liegt in der hinteren Ebene). */}
        <Path
          d={BODY}
          fill="none"
          stroke={INK}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <Path
          d={RIM_1}
          fill="none"
          stroke={INK}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d={RIM_2}
          fill="none"
          stroke={INK}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <Path
          d={PEDESTAL}
          fill="#b3f3f6"
          stroke={INK}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path d={PEDESTAL_LINE} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />

        <Path
          d={CORK_PLUG}
          fill="url(#corkGrad)"
          stroke={INK}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d={CORK_MAIN}
          fill="url(#corkGrad)"
          stroke={INK}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Ellipse
          cx="300"
          cy="85"
          rx="45"
          ry="8"
          fill="url(#corkTopGrad)"
          stroke={INK}
          strokeWidth="3.5"
        />

        {CORK_TEXTURES.map((t, i) => (
          <Path
            key={i}
            d={t.d}
            fill="none"
            stroke="#8c5828"
            strokeWidth="1.5"
            opacity={t.opacity}
          />
        ))}

        <Path d={HIGHLIGHT_NECK} fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.8" />
        <Path
          d={HIGHLIGHT_FLANK}
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          opacity="0.7"
          strokeLinecap="round"
        />
      </G>
    </Svg>
  );
}
