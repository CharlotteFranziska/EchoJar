import React from 'react';
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { colors, space } from '../theme';
import Starfield from './Starfield';

/** Ab dieser Fensterbreite wird die App im Browser als Handy dargestellt. */
const BREAKPOINT = 600;
/** Maße eines großen Smartphones (logische Pixel). */
const DEVICE_WIDTH = 430;
const DEVICE_HEIGHT = 932;
const OUTER_MARGIN = 24;
const CAPTION_SPACE = 56;

const REPO_URL = 'https://github.com/CharlotteFranziska/EchoJar';

/**
 * Die App ist fürs Handy gestaltet. Auf breiten Bildschirmen (Web-Demo am
 * Desktop) würde sie sonst über die ganze Breite gezogen – dort steht sie
 * stattdessen mittig in einem Handy-großen Rahmen. Auf dem Handy und in
 * schmalen Browserfenstern ändert sich nichts.
 */
export default function DesktopFrame({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== 'web' || width < BREAKPOINT) return <>{children}</>;

  const frameHeight = Math.min(DEVICE_HEIGHT, height - 2 * OUTER_MARGIN - CAPTION_SPACE);

  return (
    <View style={styles.stage}>
      <Starfield count={90} />
      <View style={[styles.device, { height: frameHeight }]}>{children}</View>
      <View style={styles.caption}>
        <Text style={styles.captionText}>
          Web-Demo · Deine Erinnerungen bleiben nur in diesem Browser.
        </Text>
        <Pressable onPress={() => Linking.openURL(REPO_URL)} hitSlop={8}>
          <Text style={[styles.captionText, styles.link]}>Code auf GitHub</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: OUTER_MARGIN,
    backgroundColor: colors.nightDeep,
  },
  device: {
    width: DEVICE_WIDTH,
    overflow: 'hidden',
    borderRadius: 44,
    borderWidth: 1,
    borderColor: colors.glassEdge,
    boxShadow: '0 30px 90px rgba(0, 0, 0, 0.7), 0 0 60px rgba(124, 104, 184, 0.18)',
  },
  caption: {
    flexDirection: 'row',
    gap: space.md,
    marginTop: space.md,
  },
  captionText: { fontSize: 13, color: colors.muted },
  link: { color: colors.amber, textDecorationLine: 'underline' },
});
