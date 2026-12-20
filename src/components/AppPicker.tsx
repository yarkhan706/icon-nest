import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Image, Modal, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Button, List, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconNestNative, { InstalledApp } from '../../modules/icon-nest-native';
import { useIcon } from '../useIcon';

let appsCache: InstalledApp[] | null = null;

function AppRow({ app, onPress }: { app: InstalledApp; onPress: () => void }) {
  const uri = useIcon(app.packageName, 'original', 96);
  return (
    <List.Item
      title={app.label}
      description={app.packageName}
      onPress={onPress}
      left={() => (uri ? <Image source={{ uri }} style={styles.icon} /> : <View style={styles.icon} />)}
    />
  );
}

export function AppPicker({
  visible,
  onClose,
  onPick,
  onClear,
  onHide,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (packageName: string) => void;
  /** empty this spot but keep it in the shape */
  onClear: () => void;
  /** remove this spot from the shape */
  onHide: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [apps, setApps] = useState<InstalledApp[] | null>(appsCache);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!visible) return;
    setQuery('');
    if (appsCache) return;
    IconNestNative.getInstalledApps()
      .then((list) => {
        appsCache = list;
        setApps(list);
      })
      .catch(() => setApps([]));
  }, [visible]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!apps) return [];
    return q ? apps.filter((a) => a.label.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q)) : apps;
  }, [apps, query]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingBottom: insets.bottom }}>
        <Appbar.Header statusBarHeight={insets.top} style={{ backgroundColor: theme.colors.background }}>
          <Appbar.Action icon={() => <Text variant="titleLarge">✕</Text>} onPress={onClose} accessibilityLabel="Close" />
          <Appbar.Content title="Choose an app" />
        </Appbar.Header>
        <TextInput
          mode="outlined"
          label="Search apps"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          style={{ marginHorizontal: 16 }}
        />
        <View style={styles.actions}>
          <Button mode="outlined" onPress={onClear} style={{ flex: 1 }}>
            Clear app
          </Button>
          <Button mode="outlined" textColor={theme.colors.error} onPress={onHide} style={{ flex: 1 }}>
            Remove spot
          </Button>
        </View>
        {!apps ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(a) => a.packageName}
            renderItem={({ item }) => <AppRow app={item} onPress={() => onPick(item.packageName)} />}
            initialNumToRender={14}
            windowSize={7}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text variant="bodyMedium" style={{ textAlign: 'center', marginTop: 40, color: theme.colors.outline }}>
                No apps found
              </Text>
            }
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  icon: { width: 44, height: 44, marginLeft: 8, alignSelf: 'center' },
});
