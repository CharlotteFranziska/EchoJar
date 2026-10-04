import * as Haptics from 'expo-haptics';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { planLayout } from '../bottleLayout';
import BottleGlass, { CAVITY, VB_H, VB_W, VB_Y } from '../components/BottleGlass';
import FloatingItem from '../components/FloatingItem';
import { colors, space, type } from '../theme';
import type { BottleItem } from '../types';

type Props = {
  name: string;
  items: BottleItem[];
  onAdd: () => void;
  onOpen: (item: BottleItem) => void;
  onSettings: () => void;
};

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Gute Nacht';
  if (h < 11) return 'Guten Morgen';
  if (h < 18) return 'Guten Tag';
  return 'Guten Abend';
}

export default function BottleScreen({ name, items, onAdd, onOpen, onSettings }: Props) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const shake = useRef(new Animated.Value(0)).current;
  const shaking = useRef(false);
  const reduceMotion = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((on) => {
        reduceMotion.current = on;
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => {
      reduceMotion.current = on;
    });
    return () => sub.remove();
  }, []);

  const bottleWidth = useMemo(() => {
    if (!box.w || !box.h) return 0;
    return Math.min(box.w, (box.h * VB_W) / VB_H, 400);
  }, [box]);

  const scale = bottleWidth / VB_W;
  const { size, points } = useMemo(() => planLayout(items.length), [items.length]);

  /**
   * Erst schuetteln, dann zeigen: ein gedaempftes Pendeln (abnehmender
   * Ausschlag), nur transform - laeuft auf dem nativen Treiber. Wer
   * "Bewegung reduzieren" aktiviert hat, bekommt die Erinnerung direkt.
   */
  const showRandom = () => {
    if (!items.length || shaking.current) return;
    const item = items[Math.floor(Math.random() * items.length)];

    if (reduceMotion.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      onOpen(item);
      return;
    }

    shaking.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const swing = (toValue: number, duration: number) =>
      Animated.timing(shake, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    Animated.sequence([
      swing(1, 90),
      swing(-1, 140),
      swing(0.7, 130),
      swing(-0.45, 120),
      swing(0.2, 100),
      swing(0, 90),
    ]).start(({ finished }) => {
      shaking.current = false;
      shake.setValue(0);
      if (finished) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onOpen(item);
      }
    });
  };

  const shakeRotate = shake.interpolate({ inputRange: [-1, 1], outputRange: ['-5deg', '5deg'] });
  const shakeShift = shake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] });

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={type.label}>{greeting()}</Text>
          <Pressable
            onPress={onSettings}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Einstellungen"
          >
            <Text style={styles.settings}>✧</Text>
          </Pressable>
        </View>
        <Text style={[type.display, styles.name]}>{name}</Text>
        <Text style={type.hint}>
          {items.length === 0
            ? 'Deine Flasche wartet noch auf den ersten Schatz.'
            : items.length === 1
              ? 'Eine Erinnerung leuchtet für dich.'
              : `${items.length} Erinnerungen leuchten für dich.`}
        </Text>
      </View>

      <View
        style={styles.stage}
        onLayout={(e) =>
          setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
        }
      >
        {bottleWidth > 0 && (
          <Animated.View
            style={{
              width: bottleWidth,
              height: (bottleWidth * VB_H) / VB_W,
              transform: [{ translateX: shakeShift }, { rotate: shakeRotate }],
            }}
          >
            <BottleGlass width={bottleWidth} layer="back" />

            {items.length === 0 ? (
              <View
                style={[
                  styles.emptyHint,
                  {
                    left: (CAVITY.cx - CAVITY.rx) * scale,
                    top: (CAVITY.cy - VB_Y - 24) * scale,
                    width: CAVITY.rx * 2 * scale,
                  },
                ]}
                pointerEvents="none"
              >
                <Text style={styles.emptyText}>Noch leer.{'\n'}Was ist dir wichtig?</Text>
              </View>
            ) : (
              points.map((point, i) => {
                const px = size * scale;
                return (
                  <FloatingItem
                    key={items[i].id}
                    item={items[i]}
                    index={i}
                    size={px}
                    left={point.x * scale - px / 2}
                    top={(point.y - VB_Y) * scale - px / 2}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      onOpen(items[i]);
                    }}
                  />
                );
              })
            )}

            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <BottleGlass width={bottleWidth} layer="front" />
            </View>
          </Animated.View>
        )}
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={onAdd}
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
        >
          <Text style={styles.primaryText}>Etwas hineinlegen</Text>
        </Pressable>

        {items.length > 0 && (
          <Pressable
            onPress={showRandom}
            style={({ pressed }) => [styles.ghost, pressed && styles.pressed]}
          >
            <Text style={styles.ghostText}>Flasche schütteln</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.sm },
  header: { paddingTop: space.md, paddingBottom: space.sm, paddingHorizontal: space.sm },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settings: { fontSize: 18, color: colors.muted },
  name: { marginTop: 2, marginBottom: space.xs },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyHint: { position: 'absolute', alignItems: 'center' },
  emptyText: {
    fontFamily: type.title.fontFamily,
    fontSize: 15,
    lineHeight: 23,
    color: colors.mutedDim,
    textAlign: 'center',
  },
  actions: { paddingBottom: space.md, paddingHorizontal: space.sm, gap: space.sm },
  primary: {
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    backgroundColor: colors.amber,
    width: '65%',
    alignSelf: 'center',
  },
  primaryText: { fontSize: 15, fontWeight: '600', color: '#2A1A06', letterSpacing: 0.6 },
  ghost: { paddingVertical: 13, borderRadius: 30, alignItems: 'center' },
  ghostText: { fontSize: 14, color: colors.muted, letterSpacing: 0.6 },
  pressed: { opacity: 0.72 },
});
