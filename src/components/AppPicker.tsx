import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconNestNative, { InstalledApp } from '../../modules/icon-nest-native';
import { colors } from '../theme';
import { useIcon } from '../useIcon';

let appsCache: InstalledApp[] | null = null;

function AppRow({ app, onPress }: { app: InstalledApp; onPress: () => void }) {
  const uri = useIcon(app.packageName, 'original', 96);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}>
      {uri ? <Image source={{ uri }} style={styles.icon} /> : <View style={styles.icon} />}
      <View style={{ flex: 1 }}>
        <Text style={styles.label} numberOfLines={1}>
          {app.label}
        </Text>
        <Text style={styles.pkg} numberOfLines={1}>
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
      <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom }]}>
        <View style={styles.header}>
          <Text style={styles.title}>Choose an app</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.close}>Cancel</Text>
          </Pressable>
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search apps"
          placeholderTextColor={colors.muted}
          style={styles.search}
          autoCorrect={false}
        />
        <View style={styles.actions}>
          <Pressable style={styles.action} onPress={onClear}>
            <Text style={styles.actionText}>Clear app</Text>
          </Pressable>
          <Pressable style={styles.action} onPress={onHide}>
            <Text style={[styles.actionText, { color: colors.danger }]}>Remove spot</Text>
          </Pressable>
        </View>
        {!apps ? (
          <ActivityIndicator color={colors.muted} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(a) => a.packageName}
            renderItem={({ item }) => <AppRow app={item} onPress={() => onPick(item.packageName)} />}
            initialNumToRender={14}
            windowSize={7}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={styles.empty}>No apps found</Text>}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 8 },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  close: { color: colors.text, fontSize: 16, fontWeight: '500' },
  search: {
    marginHorizontal: 16,
    marginVertical: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
  },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingBottom: 8 },
  action: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: colors.surface, alignItems: 'center' },
  actionText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 10 },
  icon: { width: 44, height: 44 },
  label: { color: colors.text, fontSize: 16 },
  pkg: { color: colors.muted, fontSize: 12 },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 40 },
});
