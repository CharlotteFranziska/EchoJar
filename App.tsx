import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Starfield from './src/components/Starfield';
import AddItemScreen from './src/screens/AddItemScreen';
import BottleScreen from './src/screens/BottleScreen';
import ItemDetailScreen from './src/screens/ItemDetailScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import {
  deleteImage,
  loadItems,
  loadProfile,
  makeId,
  persistImage,
  saveItems,
  saveProfile,
} from './src/storage';
import { colors } from './src/theme';
import type { BottleItem, Profile } from './src/types';

type View_ =
  | { name: 'bottle' }
  | { name: 'add' }
  | { name: 'detail'; id: string }
  | { name: 'edit'; id: string }
  | { name: 'settings' };

type Draft = { type: BottleItem['type']; uri?: string; text: string; label: string };

export default function App() {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [items, setItems] = useState<BottleItem[]>([]);
  const [view, setView] = useState<View_>({ name: 'bottle' });

  useEffect(() => {
    (async () => {
      const [storedProfile, storedItems] = await Promise.all([loadProfile(), loadItems()]);
      setProfile(storedProfile);
      setItems(storedItems);
      setReady(true);
    })();
  }, []);

  /** Android-Zurueck-Geste: erst zur Flasche zurueck, dann erst die App verlassen. */
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view.name === 'edit') {
        setView({ name: 'detail', id: view.id });
        return true;
      }
      if (view.name !== 'bottle') {
        setView({ name: 'bottle' });
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [view]);

  const handleOnboarding = useCallback(async (name: string) => {
    const next: Profile = { name, createdAt: Date.now() };
    setProfile(next);
    await saveProfile(next);
  }, []);

  const handleRename = useCallback(
    async (name: string) => {
      if (!profile) return;
      const next: Profile = { ...profile, name };
      setProfile(next);
      setView({ name: 'bottle' });
      await saveProfile(next);
    },
    [profile]
  );

  const handleSave = useCallback(
    async (draft: Draft) => {
      const id = makeId();
      const item: BottleItem = {
        id,
        type: draft.type,
        uri: draft.uri ? persistImage(draft.uri, id) : undefined,
        text: draft.text,
        label: draft.label,
        createdAt: Date.now(),
      };
      const next = [...items, item];
      setItems(next);
      setView({ name: 'bottle' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      await saveItems(next);
    },
    [items]
  );

  const handleUpdate = useCallback(
    async (id: string, draft: Draft) => {
      const prev = items.find((i) => i.id === id);
      if (!prev) return;
      let uri = prev.uri;
      if (draft.uri && draft.uri !== prev.uri) {
        deleteImage(prev.uri);
        uri = persistImage(draft.uri, id);
      }
      const next = items.map((i) =>
        i.id === id ? { ...i, type: draft.type, uri, text: draft.text, label: draft.label } : i
      );
      setItems(next);
      setView({ name: 'detail', id });
      await saveItems(next);
    },
    [items]
  );

  /** Eintraege aus einer Sicherung dazulegen; vorhandene bleiben unberuehrt. */
  const handleRestore = useCallback(
    async (restored: BottleItem[]) => {
      const known = new Set(items.map((i) => i.id));
      const added = restored.filter((i) => i && i.id && !known.has(i.id));
      if (added.length) {
        const next = [...items, ...added];
        setItems(next);
        await saveItems(next);
      }
      return added.length;
    },
    [items]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      const target = items.find((i) => i.id === id);
      const next = items.filter((i) => i.id !== id);
      setItems(next);
      setView({ name: 'bottle' });
      deleteImage(target?.uri);
      await saveItems(next);
    },
    [items]
  );

  const selected =
    view.name === 'detail' || view.name === 'edit'
      ? items.find((i) => i.id === view.id)
      : undefined;

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <LinearGradient
          colors={[colors.nightDeep, colors.night, '#1B1039', '#2A1246']}
          locations={[0, 0.4, 0.75, 1]}
          style={StyleSheet.absoluteFill}
        />
        <Starfield />
        <StatusBar style="light" />

        <SafeAreaView style={styles.safe}>
          {!ready ? null : !profile ? (
            <OnboardingScreen onDone={handleOnboarding} />
          ) : view.name === 'add' ? (
            <AddItemScreen onCancel={() => setView({ name: 'bottle' })} onSave={handleSave} />
          ) : view.name === 'edit' && selected ? (
            <AddItemScreen
              initial={selected}
              onCancel={() => setView({ name: 'detail', id: selected.id })}
              onSave={(draft) => handleUpdate(selected.id, draft)}
            />
          ) : view.name === 'settings' ? (
            <SettingsScreen
              profile={profile}
              items={items}
              onRename={handleRename}
              onRestore={handleRestore}
              onClose={() => setView({ name: 'bottle' })}
            />
          ) : selected ? (
            <ItemDetailScreen
              item={selected}
              onClose={() => setView({ name: 'bottle' })}
              onEdit={(id) => setView({ name: 'edit', id })}
              onDelete={handleDelete}
            />
          ) : (
            <BottleScreen
              name={profile.name}
              items={items}
              onAdd={() => setView({ name: 'add' })}
              onOpen={(item) => setView({ name: 'detail', id: item.id })}
              onSettings={() => setView({ name: 'settings' })}
            />
          )}
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.nightDeep },
  safe: { flex: 1 },
});
