import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, View } from 'react-native';
import { ActivityIndicator, PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import IconNestNative from './modules/icon-nest-native';
import { NestEditor } from './src/screens/NestEditor';
import { NestList } from './src/screens/NestList';
import { WidgetSettings } from './src/screens/WidgetSettings';
import { createNestWithApps, loadConfig, saveConfig } from './src/storage';
import { paperTheme } from './src/theme';
import { Nest } from './src/types';

/** Set when this screen was opened by a home screen widget (adding it, or its "Settings"). */
type WidgetSession = { widgetId: number; nestId: string; isNew: boolean; original: Nest | null };

export default function App() {
  const [nests, setNests] = useState<Nest[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [session, setSession] = useState<WidgetSession | null>(null);
  const [closing, setClosing] = useState(false);
  const nestsRef = useRef<Nest[]>([]);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Saves (debounced) and pushes the change to every widget, so edits appear live on the home screen.
  const update = useCallback((next: Nest[]) => {
    nestsRef.current = next;
    setNests(next);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveConfig({ version: 1, nests: nestsRef.current }).catch(() => {});
    }, 120);
  }, []);

  const flush = useCallback(async () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    await saveConfig({ version: 1, nests: nestsRef.current });
  }, []);

  useEffect(() => {
    (async () => {
      const [config, widgetId] = await Promise.all([loadConfig(), IconNestNative.getLaunchWidgetId().catch(() => 0)]);
      let list = config.nests;

      if (widgetId > 0) {
        const boundId = await IconNestNative.getWidgetNestId(widgetId);
        const bound = boundId ? list.find((n) => n.id === boundId) : undefined;
        if (bound) {
          // "Settings" on an existing widget
          nestsRef.current = list;
          setNests(list);
          setSession({ widgetId, nestId: bound.id, isNew: false, original: bound });
          return;
        }

        // A widget being added.
        const pendingId = await IconNestNative.consumePendingPin();
        const pending = pendingId ? list.find((n) => n.id === pendingId) : undefined;
        if (pending) {
          // Added with "Add to home screen": attach its design and open the live editor over the home screen.
          await IconNestNative.bindWidget(widgetId, pending.id);
          nestsRef.current = list;
          setNests(list);
          setSession({ widgetId, nestId: pending.id, isNew: false, original: pending });
          return;
        }
        const fresh = await createNestWithApps(`Widget ${list.length + 1}`);
        list = [...list, fresh];
        nestsRef.current = list;
        setNests(list);
        await saveConfig({ version: 1, nests: list });
        await IconNestNative.bindWidget(widgetId, fresh.id);
        setSession({ widgetId, nestId: fresh.id, isNew: true, original: null });
        return;
      }

      nestsRef.current = list;
      setNests(list);
    })().catch(() => {
      nestsRef.current = [];
      setNests([]);
    });
  }, []);

  // The live editor runs in its own screen; pick up its changes when the user comes back.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || session) return;
      loadConfig().then((c) => {
        nestsRef.current = c.nests;
        setNests(c.nests);
      });
    });
    return () => sub.remove();
  }, [session]);

  const cancelSession = useCallback(async () => {
    if (!session) return;
    setClosing(true);
    if (session.isNew) {
      nestsRef.current = nestsRef.current.filter((n) => n.id !== session.nestId);
    } else if (session.original) {
      nestsRef.current = nestsRef.current.map((n) => (n.id === session.nestId ? session.original! : n));
    }
    await flush().catch(() => {});
    await IconNestNative.finishWidgetSettings(session.widgetId, false);
  }, [session, flush]);

  const saveSession = useCallback(async () => {
    if (!session) return;
    setClosing(true);
    await flush().catch(() => {});
    await IconNestNative.finishWidgetSettings(session.widgetId, true);
  }, [session, flush]);

  // Android back button
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (session) {
        cancelSession();
        return true;
      }
      if (openId) {
        setOpenId(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [openId, session, cancelSession]);

  const inWidget = !!session || closing;
  const current = nests?.find((n) => n.id === (session ? session.nestId : openId)) ?? null;
  const change = (n: Nest) => update((nestsRef.current).map((x) => (x.id === n.id ? n : x)));

  return (
    <SafeAreaProvider>
     <PaperProvider theme={paperTheme}>
      <StatusBar style={inWidget ? 'auto' : 'dark'} />
      <View style={{ flex: 1, backgroundColor: inWidget ? 'transparent' : paperTheme.colors.background }}>
        {closing ? null : !nests ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator />
          </View>
        ) : session && current ? (
          <WidgetSettings nest={current} onChange={change} onSave={saveSession} onCancel={cancelSession} />
        ) : current ? (
          <NestEditor
            nest={current}
            onBack={() => setOpenId(null)}
            onChange={change}
            onDelete={() => {
              update(nestsRef.current.filter((x) => x.id !== current.id));
              setOpenId(null);
            }}
          />
        ) : (
          <NestList
            nests={nests}
            onOpen={setOpenId}
            onCreate={async () => {
              const nest = await createNestWithApps(`Nest ${nestsRef.current.length + 1}`);
              update([...nestsRef.current, nest]);
              setOpenId(nest.id);
            }}
          />
        )}
      </View>
     </PaperProvider>
    </SafeAreaProvider>
  );
}
