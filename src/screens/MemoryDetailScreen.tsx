import React, { useEffect, useRef } from 'react';
import {
  Alert,
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, space, type } from '../theme';
import type { Memory } from '../types';

type Props = {
  memory: Memory;
  onClose: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

function formatDate(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleDateString('de-DE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function MemoryDetailScreen({ memory, onClose, onEdit, onDelete }: Props) {
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 480, useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);

  const confirmDelete = () => {
    Alert.alert(
      'Aus der Flasche nehmen?',
      'Diese Erinnerung wird endgültig gelöscht.',
      [
        { text: 'Behalten', style: 'cancel' },
        { text: 'Löschen', style: 'destructive', onPress: () => onDelete(memory.id) },
      ],
      { cancelable: true }
    );
  };

  /** Reine Worte stehen mittig auf der Seite – man soll sie auf sich wirken lassen. */
  const isPureText = memory.type === 'text';

  return (
    <Animated.View style={[styles.root, { opacity: fade }]}>
      <View style={styles.topBar}>
        <Pressable onPress={onClose} hitSlop={12}>
          <Text style={styles.close}>Zurück</Text>
        </Pressable>
        <View style={styles.topActions}>
          <Pressable onPress={() => onEdit(memory.id)} hitSlop={12}>
            <Text style={styles.edit}>Bearbeiten</Text>
          </Pressable>
          <Pressable onPress={confirmDelete} hitSlop={12}>
            <Text style={styles.delete}>Löschen</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.body, isPureText && styles.bodyCentered]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ transform: [{ translateY: rise }] }}>
          {memory.type === 'photo' && memory.uri && (
            <Image source={{ uri: memory.uri }} style={styles.image} resizeMode="cover" />
          )}

          {memory.label ? (
            <Text style={[type.display, styles.title, isPureText && styles.centered]}>
              {memory.label}
            </Text>
          ) : null}

          {isPureText ? (
            <Text style={[styles.words, styles.centered]}>{memory.text}</Text>
          ) : memory.text ? (
            <Text style={[type.body, styles.caption]}>{memory.text}</Text>
          ) : null}

          <Text style={[styles.date, isPureText && styles.centered]}>
            Hineingelegt am {formatDate(memory.createdAt)}
          </Text>
        </Animated.View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.xs,
  },
  close: { fontSize: 15, color: colors.muted },
  topActions: { flexDirection: 'row', gap: space.lg },
  edit: { fontSize: 15, color: colors.amber },
  delete: { fontSize: 15, color: colors.danger },
  body: { paddingHorizontal: space.lg, paddingBottom: space.xl, paddingTop: space.sm },
  bodyCentered: { flexGrow: 1, justifyContent: 'center' },
  centered: { textAlign: 'center' },
  image: {
    width: '100%',
    height: 340,
    borderRadius: 20,
    backgroundColor: colors.nightSoft,
    marginBottom: space.lg,
  },
  title: { marginBottom: space.md },
  words: {
    fontFamily: type.title.fontFamily,
    fontSize: 30,
    lineHeight: 45,
    color: colors.moon,
  },
  caption: { color: colors.muted },
  date: { marginTop: space.xl, fontSize: 12, color: colors.mutedDim, letterSpacing: 0.4 },
});
