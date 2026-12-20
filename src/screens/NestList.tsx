import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Controls';
import { NestPreview } from '../components/NestPreview';
import { colors } from '../theme';
import { Nest } from '../types';
import { useAppLabels } from '../useAppLabels';

export function NestList({
  nests,
  onOpen,
  onCreate,
}: {
  nests: Nest[];
  onOpen: (id: string) => void;
  onCreate: () => void;
}) {
  const insets = useSafeAreaInsets();
  const labels = useAppLabels();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32 }}>
        <Text style={styles.title}>Icon Nest</Text>
        <Text style={styles.subtitle}>Design a cluster of app icons and put it on your home screen.</Text>

        {nests.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No nests yet</Text>
            <Text style={styles.emptyText}>Create one, choose rows, columns and shape, then pick the apps inside.</Text>
          </View>
        ) : (
          nests.map((n) => (
            <Pressable key={n.id} onPress={() => onOpen(n.id)} style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}>
              <View style={styles.thumb}>
                <NestPreview nest={n} width={88} height={88} labels={labels} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {n.name}
                </Text>
                <Text style={styles.cardMeta}>
                  {n.rows} × {n.cols} · {n.apps.filter((a, i) => a && n.mask[i] !== false).length} apps
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))
        )}

        <View style={{ height: 12 }} />
        <Button title="New nest" onPress={onCreate} />

        <Text style={styles.help}>
          Add a widget: open a nest and tap “Add to home screen”, or long-press your home screen → Widgets → Icon Nest. Long-press the widget → Settings to edit it live.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: 34, fontWeight: '800', marginTop: 12, letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 15, marginTop: 6, marginBottom: 24, lineHeight: 21 },
  empty: { backgroundColor: colors.surface, borderRadius: 20, padding: 24, alignItems: 'center' },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  emptyText: { color: colors.muted, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.surface, borderRadius: 20, padding: 12, marginBottom: 12 },
  thumb: { width: 88, height: 88, backgroundColor: '#8E8E98', borderRadius: 16, overflow: 'hidden' },
  cardTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  cardMeta: { color: colors.muted, marginTop: 4, fontSize: 14 },
  chevron: { color: colors.muted, fontSize: 26, paddingRight: 6 },
  help: { color: colors.muted, textAlign: 'center', marginTop: 24, fontSize: 13, lineHeight: 19 },
});
