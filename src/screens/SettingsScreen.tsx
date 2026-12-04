import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import {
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
import { buildBackupFile, readBackupFile } from '../lib/storage';
import { plural } from '../lib/text';
import { colors, space, type } from '../theme';
import type { Memory, Profile } from '../types';

/** Sicherungen brauchen das Dateisystem des Handys – im Browser gibt es das nicht. */
const SUPPORTS_BACKUP = Platform.OS !== 'web';

type Props = {
  profile: Profile;
  memories: Memory[];
  onRename: (name: string) => void;
  /** Bekommt die Erinnerungen aus der Sicherung; gibt zurück, wie viele neu waren. */
  onRestore: (restored: Memory[]) => number;
  onClose: () => void;
};

export default function SettingsScreen({ profile, memories, onRename, onRestore, onClose }: Props) {
  const [name, setName] = useState(profile.name);
  const [busy, setBusy] = useState(false);

  const trimmed = name.trim();
  const nameChanged = trimmed.length > 0 && trimmed !== profile.name;

  const saveName = () => {
    if (!nameChanged) return;
    onRename(trimmed);
  };

  const exportBackup = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (!(await Sharing.isAvailableAsync())) {
        showMessage(
          'Teilen nicht möglich',
          'Auf diesem Gerät steht kein Teilen-Dialog zur Verfügung.'
        );
        return;
      }
      const file = await buildBackupFile(profile, memories);
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/json',
        dialogTitle: 'Sicherung deiner Flasche',
        UTI: 'public.json',
      });
    } catch {
      showMessage('Das hat nicht geklappt', 'Die Sicherung konnte nicht erstellt werden.');
    } finally {
      setBusy(false);
    }
  };

  const importBackup = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (picked.canceled || !picked.assets?.length) return;

      const restored = await readBackupFile(picked.assets[0].uri);
      const added = onRestore(restored);
      showMessage(
        'Wiederhergestellt',
        added === 0
          ? 'Alle Erinnerungen aus der Sicherung sind schon in deiner Flasche.'
          : plural(
              added,
              'Eine Erinnerung ist zurück in deiner Flasche.',
              '# Erinnerungen sind zurück in deiner Flasche.'
            )
      );
    } catch {
      showMessage(
        'Das hat nicht geklappt',
        'Die Datei ist keine EchoJar-Sicherung oder konnte nicht gelesen werden.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topBar}>
        <Pressable onPress={onClose} hitSlop={12}>
          <Text style={styles.close}>Zurück</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.display, styles.headline]}>Einstellungen</Text>

        <Text style={[type.label, styles.fieldLabel]}>Dein Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Dein Name"
          placeholderTextColor={colors.mutedDim}
          style={styles.input}
          maxLength={30}
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={saveName}
        />
        {nameChanged && (
          <Pressable
            onPress={saveName}
            style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>Namen speichern</Text>
          </Pressable>
        )}

        <Text style={[type.label, styles.sectionLabel]}>Sicherung</Text>
        {SUPPORTS_BACKUP ? (
          <>
            <Text style={[type.hint, styles.sectionHint]}>
              Alles bleibt auf deinem Gerät. Damit nichts verloren geht, wenn das Handy wegkommt
              oder die App gelöscht wird, kannst du eine Sicherungsdatei exportieren – mit allen
              Bildern und Worten – und sie später wieder einlesen.
            </Text>

            <Pressable
              onPress={exportBackup}
              disabled={busy}
              style={({ pressed }) => [styles.card, (pressed || busy) && styles.pressed]}
            >
              <Text style={styles.cardTitle}>Sicherung exportieren</Text>
              <Text style={styles.cardHint}>
                {memories.length === 0
                  ? 'Deine Flasche ist noch leer – exportiert wird trotzdem.'
                  : plural(
                      memories.length,
                      'Eine Erinnerung als Datei teilen oder ablegen.',
                      '# Erinnerungen als Datei teilen oder ablegen.'
                    )}
              </Text>
            </Pressable>

            <Pressable
              onPress={importBackup}
              disabled={busy}
              style={({ pressed }) => [styles.card, (pressed || busy) && styles.pressed]}
            >
              <Text style={styles.cardTitle}>Sicherung wiederherstellen</Text>
              <Text style={styles.cardHint}>
                Eine Sicherungsdatei auswählen. Was schon in der Flasche ist, bleibt erhalten.
              </Text>
            </Pressable>
          </>
        ) : (
          <Text style={[type.hint, styles.sectionHint]}>
            In der Browser-Version bleiben deine Erinnerungen nur in diesem Browser gespeichert.
            Sicherungsdateien gibt es in der App auf dem Handy.
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.xs,
  },
  close: { fontSize: 15, color: colors.muted },
  body: { paddingHorizontal: space.lg, paddingBottom: space.xl },
  headline: { marginTop: space.sm, marginBottom: space.md },
  fieldLabel: { marginTop: space.md, marginBottom: space.xs },
  input: {
    fontSize: 20,
    color: colors.moon,
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassEdge,
  },
  primary: {
    marginTop: space.md,
    paddingVertical: 13,
    borderRadius: 30,
    alignItems: 'center',
    backgroundColor: colors.amber,
  },
  primaryText: { fontSize: 15, fontWeight: '600', color: '#2A1A06', letterSpacing: 0.6 },
  sectionLabel: { marginTop: space.xl, marginBottom: space.xs },
  sectionHint: { marginBottom: space.md },
  card: {
    paddingVertical: space.md,
    paddingHorizontal: space.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.glassEdge,
    backgroundColor: 'rgba(124, 104, 184, 0.10)',
    marginBottom: space.sm,
  },
  cardTitle: { fontFamily: type.title.fontFamily, fontSize: 18, color: colors.moon },
  cardHint: { fontSize: 13, color: colors.muted, marginTop: 3, lineHeight: 19 },
  pressed: { opacity: 0.72 },
});
