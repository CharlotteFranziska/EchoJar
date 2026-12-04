import React, { useEffect, useMemo, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

type Star = { x: number; y: number; size: number; opacity: number; group: number };

/** Deterministischer Zufall, damit die Sterne bei jedem Render an derselben Stelle stehen. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export default function Starfield({ count = 46 }: { count?: number }) {
  const stars = useMemo<Star[]>(() => {
    const rand = seeded(20260830);
    return Array.from({ length: count }, (_, i) => ({
      x: rand() * 100,
      y: rand() * 100,
      size: 1 + rand() * 2.2,
      opacity: 0.18 + rand() * 0.5,
      group: i % 3,
    }));
  }, [count]);

  const [pulses] = useState(() => [0, 1, 2].map(() => new Animated.Value(0)));

  useEffect(() => {
    const loops = pulses.map((value, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 900),
          Animated.timing(value, { toValue: 1, duration: 2400, useNativeDriver: true }),
          Animated.timing(value, { toValue: 0, duration: 2400, useNativeDriver: true }),
        ])
      )
    );
    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [pulses]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stars.map((star, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            borderRadius: star.size,
            backgroundColor: '#FFF6E2',
            opacity: pulses[star.group].interpolate({
              inputRange: [0, 1],
              outputRange: [star.opacity, star.opacity * 0.3],
            }),
          }}
        />
      ))}
    </View>
  );
}
