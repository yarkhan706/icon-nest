import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react-native';
import { ActivityIndicator, FlatList, Image, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconNestNative, { InstalledApp } from '../../modules/icon-nest-native';
import { colors } from '../theme';
import { useIcon } from '../useIcon';
import { Btn } from './ui';

let appsCache: InstalledApp[] | null = null;

function AppRow({ app, onPress }: { app: InstalledApp; onPress: () => void }) {
  const uri = useIcon(app.packageName, 'original', 96);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}>
      {uri ? <Image source={{ uri }} style={styles.icon} /> : <View style={styles.icon} />}
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.cream, fontSize: 16, fontWeight: '500' }} numberOfLines={1}>
          {app.label}
        </Text>
        <Text style={{ color: colors.muteDark, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
          {app.packageName}
        </Text>
      </View>
    </Pressable>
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
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View style={styles.bar}>
          <Pressable onPress={onClose} accessibilityLabel="Close" style={styles.close}>
            <X size={24} color={colors.cream} />
          </Pressable>
          <Text style={{ color: colors.cream, fontSize: 20, fontWeight: '600' }}>Choose an app</Text>
        </View>
        <View style={styles.search}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            placeholder="Search apps"
            placeholderTextColor={colors.muteDark}
            style={{ color: colors.cream, fontSize: 16, padding: 0 }}
          />
        </View>
        <View style={styles.actions}>
          <Btn title="Clear app" kind="tonal" tone="dark" small style={{ flex: 1 }} onPress={onClear} />
          <Btn title="Remove spot" kind="tonal" tone="dark" small style={{ flex: 1 }} onPress={onHide} />
        </View>
        {!apps ? (
          <ActivityIndicator color={colors.cream} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(a) => a.packageName}
            renderItem={({ item }) => <AppRow app={item} onPress={() => onPick(item.packageName)} />}
            initialNumToRender={14}
            windowSize={7}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 40, color: colors.muteDark }}>No apps found</Text>}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 8, gap: 6 },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  search: { marginHorizontal: 16, height: 50, borderRadius: 25, backgroundColor: colors.surface, paddingHorizontal: 20, justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 8 },
  icon: { width: 44, height: 44 },
});
