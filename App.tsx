import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NestEditor } from './src/screens/NestEditor';
import { NestList } from './src/screens/NestList';
import { createNest, loadConfig, saveConfig } from './src/storage';
import { colors } from './src/theme';
import { Nest } from './src/types';

export default function App() {
  const [nests, setNests] = useState<Nest[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadConfig().then((c) => setNests(c.nests));
  }, []);

  // Android back button: editor -> list
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (openId) {
        setOpenId(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [openId]);

  // Every change is saved (debounced) and pushed to the widgets on the home screen.
  const update = useCallback((next: Nest[]) => {
    setNests(next);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveConfig({ version: 1, nests: next }).catch(() => {});
    }, 250);
  }, []);

  const current = nests?.find((n) => n.id === openId) ?? null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        {!nests ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : current ? (
          <NestEditor
            nest={current}
            onBack={() => setOpenId(null)}
            onChange={(n) => update(nests.map((x) => (x.id === n.id ? n : x)))}
            onDelete={() => {
              update(nests.filter((x) => x.id !== current.id));
              setOpenId(null);
            }}
          />
        ) : (
          <NestList
            nests={nests}
            onOpen={setOpenId}
            onCreate={() => {
              const nest = createNest(`Nest ${nests.length + 1}`);
              update([...nests, nest]);
              setOpenId(nest.id);
            }}
          />
        )}
      </View>
    </SafeAreaProvider>
  );
}
