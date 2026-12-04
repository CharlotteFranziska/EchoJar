import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import DesktopFrame from './src/components/DesktopFrame';
import Starfield from './src/components/Starfield';
import { useMemories } from './src/hooks/useMemories';
import { useProfile } from './src/hooks/useProfile';
import BottleScreen from './src/screens/BottleScreen';
import MemoryDetailScreen from './src/screens/MemoryDetailScreen';
import MemoryEditorScreen from './src/screens/MemoryEditorScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { colors } from './src/theme';
import type { MemoryDraft } from './src/types';

/** Welche Ansicht gerade zu sehen ist. Die App kommt bewusst ohne Navigations-Bibliothek aus. */
type Screen =
  | { name: 'bottle' }
  | { name: 'add' }
  | { name: 'detail'; id: string }
  | { name: 'edit'; id: string }
  | { name: 'settings' };

const HOME: Screen = { name: 'bottle' };

export default function App() {
  const { profile, loaded: profileLoaded, setName } = useProfile();
  const { memories, loaded: memoriesLoaded, add, update, remove, restore } = useMemories();
  const [screen, setScreen] = useState<Screen>(HOME);

  /** Android-Zurück-Geste: erst zurück zur Flasche, dann erst die App verlassen. */
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen.name === 'bottle') return false;
      setScreen(screen.name === 'edit' ? { name: 'detail', id: screen.id } : HOME);
      return true;
    });
    return () => subscription.remove();
  }, [screen]);

  const handleAdd = (draft: MemoryDraft) => {
    add(draft);
    setScreen(HOME);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  const handleUpdate = (id: string, draft: MemoryDraft) => {
    update(id, draft);
    setScreen({ name: 'detail', id });
  };

  const handleDelete = (id: string) => {
    remove(id);
    setScreen(HOME);
  };

  const handleRename = (name: string) => {
    setName(name);
    setScreen(HOME);
  };

  function renderScreen() {
    if (!profileLoaded || !memoriesLoaded) return null;
    if (!profile) return <OnboardingScreen onDone={setName} />;

    switch (screen.name) {
      case 'add':
        return <MemoryEditorScreen onCancel={() => setScreen(HOME)} onSave={handleAdd} />;

      case 'edit': {
        const memory = memories.find((m) => m.id === screen.id);
        if (!memory) break;
        return (
          <MemoryEditorScreen
            initial={memory}
            onCancel={() => setScreen({ name: 'detail', id: memory.id })}
            onSave={(draft) => handleUpdate(memory.id, draft)}
          />
        );
      }

      case 'detail': {
        const memory = memories.find((m) => m.id === screen.id);
        if (!memory) break;
        return (
          <MemoryDetailScreen
            memory={memory}
            onClose={() => setScreen(HOME)}
            onEdit={(id) => setScreen({ name: 'edit', id })}
            onDelete={handleDelete}
          />
        );
      }

      case 'settings':
        return (
          <SettingsScreen
            profile={profile}
            memories={memories}
            onRename={handleRename}
            onRestore={restore}
            onClose={() => setScreen(HOME)}
          />
        );
    }

    return (
      <BottleScreen
        name={profile.name}
        memories={memories}
        onAdd={() => setScreen({ name: 'add' })}
        onOpen={(memory) => setScreen({ name: 'detail', id: memory.id })}
        onSettings={() => setScreen({ name: 'settings' })}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <DesktopFrame>
        <View style={styles.root}>
          <LinearGradient
            colors={[colors.nightDeep, colors.night, '#1B1039', '#2A1246']}
            locations={[0, 0.4, 0.75, 1]}
            style={StyleSheet.absoluteFill}
          />
          <Starfield />
          <StatusBar style="light" />
          <SafeAreaView style={styles.safe}>{renderScreen()}</SafeAreaView>
        </View>
      </DesktopFrame>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.nightDeep },
  safe: { flex: 1 },
});
