import React, { useEffect, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import BottleGlass from '../components/BottleGlass';
import { VIEWBOX_HEIGHT, VIEWBOX_WIDTH } from '../lib/bottleLayout';
import { colors, space, type } from '../theme';

type Props = { onDone: (name: string) => void };

const PREVIEW_WIDTH = 150;

export default function OnboardingScreen({ onDone }: Props) {
  const [name, setName] = useState('');
  const [step, setStep] = useState<'ask' | 'greet'>('ask');
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 650, useNativeDriver: true }).start();
  }, [fade, step]);

  const trimmed = name.trim();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fade }}>
          {step === 'ask' ? (
            <>
              <Text style={type.label}>Willkommen</Text>
              <Text style={[type.display, styles.headline]}>
                Ein Glas für{'\n'}alles, was zählt.
              </Text>
              <Text style={[type.hint, styles.lead]}>
                Bevor wir beginnen: Wie dürfen wir dich nennen?
              </Text>

              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Dein Name"
                placeholderTextColor={colors.mutedDim}
                style={styles.input}
                autoFocus
                autoCorrect={false}
                returnKeyType="done"
                maxLength={30}
                onSubmitEditing={() => trimmed && setStep('greet')}
              />

              <Pressable
                disabled={!trimmed}
                onPress={() => setStep('greet')}
                style={({ pressed }) => [
                  styles.button,
                  !trimmed && styles.buttonOff,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.buttonText}>Weiter</Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={styles.bottlePreview}>
                <BottleGlass width={PREVIEW_WIDTH} layer="back" />
                <View style={StyleSheet.absoluteFill}>
                  <BottleGlass width={PREVIEW_WIDTH} layer="front" />
                </View>
              </View>

              <Text style={[type.display, styles.headline]}>
                Schön, dass du{'\n'}da bist, {trimmed}.
              </Text>
              <Text style={[type.hint, styles.lead]}>
                Das hier ist dein Glas. Leg hinein, was dir wichtig ist – Bilder, Worte, Ziele. An
                dunklen Tagen öffnest du es und siehst wieder, was du hast.
              </Text>

              <View style={styles.privacy}>
                <Text style={styles.privacyTitle}>Alles bleibt bei dir</Text>
                <Text style={styles.privacyText}>
                  Deine Bilder und Worte werden ausschließlich auf diesem Gerät gespeichert. Sie
                  werden nirgendwo hochgeladen – es gibt kein Konto, keinen Server und niemanden,
                  der mitliest.
                </Text>
              </View>

              <Pressable
                onPress={() => onDone(trimmed)}
                style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
              >
                <Text style={styles.buttonText}>Mein Glas öffnen</Text>
              </Pressable>
            </>
          )}
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: space.lg + 8,
    paddingVertical: space.lg,
  },
  headline: { marginTop: space.sm, lineHeight: 40 },
  lead: { marginTop: space.md, maxWidth: 340 },
  bottlePreview: {
    width: PREVIEW_WIDTH,
    height: (PREVIEW_WIDTH * VIEWBOX_HEIGHT) / VIEWBOX_WIDTH,
    alignSelf: 'center',
    marginBottom: space.md,
  },
  input: {
    marginTop: space.xl,
    paddingVertical: space.sm,
    fontSize: 22,
    color: colors.moon,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassEdge,
  },
  privacy: {
    marginTop: space.lg,
    padding: space.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(196, 178, 255, 0.22)',
    backgroundColor: 'rgba(124, 104, 184, 0.10)',
  },
  privacyTitle: {
    fontFamily: type.title.fontFamily,
    fontSize: 16,
    color: colors.amberSoft,
    marginBottom: space.xs,
  },
  privacyText: { fontSize: 13.5, lineHeight: 20, color: colors.muted },
  button: {
    marginTop: space.lg,
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    backgroundColor: colors.amber,
  },
  buttonOff: { backgroundColor: 'rgba(242, 180, 87, 0.25)' },
  buttonPressed: { opacity: 0.75 },
  buttonText: { fontSize: 15, fontWeight: '600', color: '#2A1A06', letterSpacing: 0.6 },
});
