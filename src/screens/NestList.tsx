import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Controls';
import { NestPreview } from '../components/NestPreview';
import { colors } from '../theme';
import { Nest } from '../types';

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
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }}>
        <Text style={styles.title}>Icon Nest</Text>
        <Text style={styles.subtitle}>Design a cluster of app icons, then drop it on your home screen as a widget.</Text>

        {nests.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No nests yet</Text>
            <Text style={styles.emptyText}>Create one, pick its rows, columns and shape, and choose the apps inside.</Text>
          </View>
        ) : (
          nests.map((n) => (
            <Pressable key={n.id} onPress={() => onOpen(n.id)} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
              <View style={styles.thumb}>
                <NestPreview nest={n} width={96} height={96} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {n.name}
                </Text>
                <Text style={styles.cardMeta}>
                  {n.rows} × {n.cols} · {n.mask.filter(Boolean).length} spots
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))
        )}

        <View style={{ height: 16 }} />
        <Button title="+ New nest" onPress={onCreate} />

        <Text style={styles.help}>
          To place a widget: open a nest and tap “Add to home screen”, or long-press your home screen → Widgets → Icon Nest.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: 12 },
  subtitle: { color: colors.muted, fontSize: 15, marginTop: 6, marginBottom: 20 },
  empty: { backgroundColor: colors.card, borderRadius: 18, padding: 22, alignItems: 'center' },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  emptyText: { color: colors.muted, textAlign: 'center', marginTop: 6 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, borderRadius: 18, padding: 12, marginBottom: 12 },
  thumb: { width: 96, height: 96, backgroundColor: '#3A3A44', borderRadius: 14, overflow: 'hidden' },
  cardTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  cardMeta: { color: colors.muted, marginTop: 4 },
  chevron: { color: colors.muted, fontSize: 28, paddingRight: 6 },
  help: { color: colors.muted, textAlign: 'center', marginTop: 22, fontSize: 13, lineHeight: 19 },
});
