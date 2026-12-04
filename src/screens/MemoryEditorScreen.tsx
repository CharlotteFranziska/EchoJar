import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { showMessage } from '../lib/dialogs';
import { toStorableWebImage } from '../lib/webImage';
import { colors, space, type } from '../theme';
import type { Memory, MemoryDraft, MemoryType } from '../types';

/** Im Browser gibt es keine verlässliche Kamera – dort nur die Dateiauswahl anbieten. */
const CAN_USE_CAMERA = Platform.OS !== 'web';

type Props = {
  onCancel: () => void;
  onSave: (draft: MemoryDraft) => void;
  /** Wenn gesetzt: eine bestehende Erinnerung wird bearbeitet statt neu angelegt. */
  initial?: Memory;
};

export default function MemoryEditorScreen({ onCancel, onSave, initial }: Props) {
  const [mode, setMode] = useState<MemoryType | null>(initial ? initial.type : null);
  const [draft, setDraft] = useState<MemoryDraft>(
    initial
      ? { type: initial.type, uri: initial.uri, text: initial.text ?? '', label: initial.label }
      : { type: 'text', text: '', label: '' }
  );

  const selectPhoto = async (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled || !result.assets?.length) return;
    const { uri } = result.assets[0];
    const storableUri = Platform.OS === 'web' ? await toStorableWebImage(uri) : uri;
    setMode('photo');
    setDraft((d) => ({ ...d, type: 'photo', uri: storableUri }));
  };

  /**
   * Der moderne System-Picker braucht keine Foto-Berechtigung mehr –
   * eine Abfrage würde nur Leute aussperren, die den Vollzugriff mal
   * abgelehnt haben. allowsEditing: so bestimmt man selbst, welcher
   * quadratische Ausschnitt später in der runden Kugel leuchtet.
   */
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
      allowsEditing: true,
      aspect: [1, 1],
    });
    await selectPhoto(result);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showMessage(
        'Kamera nicht erlaubt',
        'Damit du direkt ein Foto in die Flasche legen kannst, braucht die App Zugriff auf die Kamera.'
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.85,
      allowsEditing: true,
      aspect: [1, 1],
    });
    await selectPhoto(result);
  };

  const canSave =
    (mode === 'photo' && Boolean(draft.uri)) || (mode === 'text' && draft.text.trim().length > 0);

  const save = () => {
    if (!canSave || !mode) return;
    const text = draft.text.trim();
    // Kein Ersatz-Titel: sonst stünde im Detail derselbe Text doppelt.
    const label = draft.label.trim();
    onSave({ type: mode, uri: draft.uri, text, label });
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topBar}>
        <Pressable onPress={onCancel} hitSlop={12}>
          <Text style={styles.close}>Abbrechen</Text>
        </Pressable>
        <Pressable onPress={save} disabled={!canSave} hitSlop={12}>
          <Text style={[styles.save, !canSave && styles.saveOff]}>
            {initial ? 'Speichern' : 'Hineinlegen'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.display, styles.headline]}>
          {initial ? 'Etwas ändern?' : `Was legst du${'\n'}hinein?`}
        </Text>

        {mode === null && (
          <View style={styles.choices}>
            <Pressable
              onPress={pickImage}
              style={({ pressed }) => [styles.choice, pressed && styles.pressed]}
            >
              <Text style={styles.choiceIcon}>❋</Text>
              <Text style={styles.choiceTitle}>Ein Bild</Text>
              <Text style={styles.choiceHint}>Ein Foto aus deiner Galerie</Text>
            </Pressable>

            {CAN_USE_CAMERA && (
              <Pressable
                onPress={takePhoto}
                style={({ pressed }) => [styles.choice, pressed && styles.pressed]}
              >
                <Text style={styles.choiceIcon}>☾</Text>
                <Text style={styles.choiceTitle}>Ein neues Foto</Text>
                <Text style={styles.choiceHint}>Jetzt mit der Kamera aufnehmen</Text>
              </Pressable>
            )}

            <Pressable
              onPress={() => setMode('text')}
              style={({ pressed }) => [styles.choice, pressed && styles.pressed]}
            >
              <Text style={styles.choiceIcon}>✦</Text>
              <Text style={styles.choiceTitle}>Worte</Text>
              <Text style={styles.choiceHint}>Ein Wort, ein Satz, ein Ziel</Text>
            </Pressable>
          </View>
        )}

        {mode === 'photo' && draft.uri && (
          <View style={styles.form}>
            <Image source={{ uri: draft.uri }} style={styles.preview} resizeMode="cover" />
            <View style={styles.linkRow}>
              <Pressable onPress={pickImage} hitSlop={8}>
                <Text style={styles.link}>Anderes Bild wählen</Text>
              </Pressable>
              {CAN_USE_CAMERA && (
                <Pressable onPress={takePhoto} hitSlop={8}>
                  <Text style={styles.link}>Neues Foto aufnehmen</Text>
                </Pressable>
              )}
            </View>

            <Text style={[type.label, styles.fieldLabel]}>Titel</Text>
            <TextInput
              value={draft.label}
              onChangeText={(label) => setDraft((d) => ({ ...d, label }))}
              placeholder="z. B. Sommer am See"
              placeholderTextColor={colors.mutedDim}
              style={styles.input}
              maxLength={40}
            />

            <Text style={[type.label, styles.fieldLabel]}>Warum ist es dir wichtig?</Text>
            <TextInput
              value={draft.text}
              onChangeText={(text) => setDraft((d) => ({ ...d, text }))}
              placeholder="Optional – ein paar Zeilen für später"
              placeholderTextColor={colors.mutedDim}
              style={[styles.input, styles.multiline]}
              multiline
            />
          </View>
        )}

        {mode === 'text' && (
          <View style={styles.form}>
            <Text style={[type.label, styles.fieldLabel]}>Deine Worte</Text>
            <TextInput
              value={draft.text}
              onChangeText={(text) => setDraft((d) => ({ ...d, text }))}
              placeholder="Was möchtest du dir merken?"
              placeholderTextColor={colors.mutedDim}
              style={[styles.input, styles.multiline, styles.multilineBig]}
              multiline
              autoFocus
            />

            <Text style={[type.label, styles.fieldLabel]}>Ein Wort fürs Glas</Text>
            <TextInput
              value={draft.label}
              onChangeText={(label) => setDraft((d) => ({ ...d, label }))}
              placeholder="Optional – sonst das erste Wort"
              placeholderTextColor={colors.mutedDim}
              style={styles.input}
              maxLength={40}
            />
          </View>
        )}

        {mode !== null && !initial && (
          <Pressable onPress={() => setMode(null)} hitSlop={8} style={styles.backRow}>
            <Text style={styles.link}>← Andere Art wählen</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.xs,
  },
  close: { fontSize: 15, color: colors.muted },
  save: { fontSize: 15, color: colors.amber, fontWeight: '600' },
  saveOff: { color: 'rgba(242, 180, 87, 0.3)' },
  body: { paddingHorizontal: space.lg, paddingBottom: space.xl },
  headline: { marginTop: space.sm, marginBottom: space.lg, lineHeight: 40 },
  choices: { gap: space.md },
  choice: {
    paddingVertical: space.lg,
    paddingHorizontal: space.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.glassEdge,
    backgroundColor: 'rgba(124, 104, 184, 0.10)',
  },
  choiceIcon: { fontSize: 24, color: colors.amber, marginBottom: space.xs },
  choiceTitle: { fontFamily: type.title.fontFamily, fontSize: 20, color: colors.moon },
  choiceHint: { fontSize: 13, color: colors.muted, marginTop: 3 },
  form: { gap: space.xs },
  preview: {
    width: '100%',
    height: 230,
    borderRadius: 16,
    backgroundColor: colors.nightSoft,
    marginBottom: space.sm,
  },
  fieldLabel: { marginTop: space.md, marginBottom: space.xs },
  input: {
    fontSize: 17,
    color: colors.moon,
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassEdge,
  },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  multilineBig: { minHeight: 130, fontSize: 19, lineHeight: 27 },
  link: { fontSize: 14, color: colors.muted, marginTop: space.xs },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between' },
  backRow: { marginTop: space.xl, alignItems: 'center' },
  pressed: { opacity: 0.72 },
});
