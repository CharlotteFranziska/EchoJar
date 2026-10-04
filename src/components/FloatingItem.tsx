import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme';
import type { BottleItem } from '../types';

type Props = {
  item: BottleItem;
  index: number;
  size: number;
  left: number;
  top: number;
  onPress: () => void;
};

const TINTS: [string, string][] = [
  ['#F2B457', '#B4652E'],
  ['#E08CA8', '#8A3E67'],
  ['#7FC7C0', '#2F6E72'],
  ['#A594E8', '#4B3A8C'],
  ['#F0D07A', '#A9762C'],
];

/**
 * Kuerzt den Text so, dass er in die Leuchtkugel passt, ohne mitten im Wort
 * umzubrechen. Kleine Kugeln (viele Eintraege) bekommen nur ein kurzes Wort.
 */
function condense(source: string, tiny: boolean): string {
  const words = source.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  if (tiny) {
    const first = words[0];
    return first.length > 5 ? `${first.slice(0, 4)}…` : first;
  }
  const clipped = words.slice(0, 3).map((w) => (w.length > 9 ? `${w.slice(0, 8)}…` : w));
  const joined = clipped.join(' ');
  return joined.length > 18 ? `${joined.slice(0, 17)}…` : joined;
}

export default function FloatingItem({ item, index, size, left, top, onPress }: Props) {
  const drift = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(0)).current;
  const appear = useRef(new Animated.Value(0)).current;

  /** Kugeln schweben nacheinander ein - belohnt besonders das Hineinlegen. */
  useEffect(() => {
    const intro = Animated.sequence([
      Animated.delay(120 + index * 70),
      Animated.spring(appear, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
    ]);
    intro.start();
    return () => intro.stop();
  }, [appear, index]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(index * 240),
        Animated.timing(drift, {
          toValue: 1,
          duration: 2800 + (index % 5) * 520,
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 2800 + (index % 5) * 520,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [drift, index]);

  const tint = useMemo(() => TINTS[index % TINTS.length], [index]);
  const tiny = size < 40;
  const glowWord = useMemo(
    () => condense(item.label || item.text || '', tiny),
    [item.label, item.text, tiny]
  );

  const translateY = drift.interpolate({ inputRange: [0, 1], outputRange: [4, -6] });
  const translateX = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [index % 2 === 0 ? -2.5 : 2.5, index % 2 === 0 ? 2.5 : -2.5],
  });
  const pressScale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.88] });
  const scale = Animated.multiply(appear, pressScale);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          left,
          top,
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity: appear,
          transform: [{ translateX }, { translateY }, { scale }],
          shadowColor: tint[0],
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() =>
          Animated.spring(press, { toValue: 1, useNativeDriver: true, speed: 40 }).start()
        }
        onPressOut={() =>
          Animated.spring(press, { toValue: 0, useNativeDriver: true, speed: 30 }).start()
        }
        accessibilityRole="button"
        accessibilityLabel={item.label || item.text || 'Erinnerung'}
        style={[styles.press, { borderRadius: size / 2 }]}
      >
        {item.type === 'photo' && item.uri ? (
          <Image source={{ uri: item.uri }} style={styles.fill} resizeMode="cover" />
        ) : (
          <LinearGradient colors={tint} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
            <Text
              numberOfLines={tiny ? 1 : 2}
              ellipsizeMode="tail"
              style={{
                fontFamily: fonts.serif,
                fontSize: Math.max(8, size * (tiny ? 0.24 : 0.17)),
                lineHeight: Math.max(10, size * (tiny ? 0.28 : 0.21)),
                color: '#1A1030',
                textAlign: 'center',
                paddingHorizontal: 3,
              }}
            >
              {glowWord}
            </Text>
          </LinearGradient>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    shadowOpacity: 0.85,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  press: {
    flex: 1,
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 244, 222, 0.5)',
    backgroundColor: colors.nightSoft,
  },
  fill: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
});
