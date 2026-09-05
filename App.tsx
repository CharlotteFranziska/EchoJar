import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Starfield from './src/components/Starfield';
import AddItemScreen from './src/screens/AddItemScreen';
import BottleScreen from './src/screens/BottleScreen';
import ItemDetailScreen from './src/screens/ItemDetailScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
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

type View_ = { name: 'bottle' } | { name: 'add' } | { name: 'detail'; id: string };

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

  const handleOnboarding = useCallback(async (name: string) => {
    const next: Profile = { name, createdAt: Date.now() };
    setProfile(next);
    await saveProfile(next);
  }, []);

  const handleSave = useCallback(
    async (draft: { type: BottleItem['type']; uri?: string; text: string; label: string }) => {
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
      await saveItems(next);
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

  const selected = view.name === 'detail' ? items.find((i) => i.id === view.id) : undefined;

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
          ) : selected ? (
            <ItemDetailScreen
              item={selected}
              onClose={() => setView({ name: 'bottle' })}
              onDelete={handleDelete}
            />
          ) : (
            <BottleScreen
              name={profile.name}
              items={items}
              onAdd={() => setView({ name: 'add' })}
              onOpen={(item) => setView({ name: 'detail', id: item.id })}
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
