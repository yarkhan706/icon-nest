import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, FAB, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const labels = useAppLabels();
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 110 }}>
        <Text variant="displaySmall" style={{ marginTop: 16, fontWeight: '700' }}>
          Icon Nest
        </Text>
        <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant, marginTop: 6, marginBottom: 24 }}>
          Design a cluster of app icons and put it on your home screen.
        </Text>

        {nests.length === 0 ? (
          <Card mode="contained" style={{ backgroundColor: theme.colors.surfaceVariant }}>
            <Card.Content style={{ alignItems: 'center', paddingVertical: 28 }}>
              <Text variant="titleMedium">No nests yet</Text>
              <Text variant="bodyMedium" style={{ textAlign: 'center', marginTop: 6, color: theme.colors.onSurfaceVariant }}>
                Create one, choose rows, columns and shape, then pick the apps inside.
              </Text>
            </Card.Content>
          </Card>
        ) : (
          nests.map((n) => (
            <Card key={n.id} mode="contained" onPress={() => onOpen(n.id)} style={{ marginBottom: 12, backgroundColor: theme.colors.surfaceVariant }}>
              <Card.Content style={styles.cardRow}>
                <View style={styles.thumb}>
                  <NestPreview nest={n} width={84} height={84} labels={labels} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="titleMedium" numberOfLines={1}>
                    {n.name}
                  </Text>
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
                    {n.rows} × {n.cols} · {n.apps.filter((a, i) => a && n.mask[i] !== false).length} apps
                  </Text>
                </View>
              </Card.Content>
            </Card>
          ))
        )}

        <Text variant="bodySmall" style={{ textAlign: 'center', marginTop: 20, color: theme.colors.outline, lineHeight: 19 }}>
          Add a widget: open a nest and tap “Add to home screen”, or long-press your home screen → Widgets → Icon Nest. Long-press the widget → Settings to edit it live.
        </Text>
      </ScrollView>

      <FAB
        label="New nest"
        icon={() => (
          <Text variant="titleLarge" style={{ color: theme.colors.onPrimaryContainer }}>
            +
          </Text>
        )}
        onPress={onCreate}
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  thumb: { width: 84, height: 84, backgroundColor: colors.stage, borderRadius: 16, overflow: 'hidden' },
  fab: { position: 'absolute', right: 20 },
});
