import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppLabels } from '../useAppLabels';
import { colors } from '../theme';
import { Nest } from '../types';
import { AppPicker } from './AppPicker';
import { NestPreview } from './NestPreview';

/** Full-screen grid: tap a spot, choose its app. Edits are reported live. */
export function AssignApps({
  visible,
  nest,
  onChange,
  onClose,
}: {
  visible: boolean;
  nest: Nest;
  onChange: (n: Nest) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const labels = useAppLabels();
  const [index, setIndex] = useState<number | null>(null);
  const w = Math.min(width - 32, 400);
  const h = Math.max(160, Math.min(w, (w * (nest.rows + 0.4)) / (nest.cols + 0.4)));

  const setApp = (i: number, pkg: string | null) => {
    const apps = nest.apps.slice();
    const mask = nest.mask.slice();
    apps[i] = pkg;
    const wasHidden = mask[i] === false;
    mask[i] = true;
    onChange({ ...nest, apps, mask, preset: wasHidden ? 'custom' : nest.preset });
  };
  const hide = (i: number) => {
    const mask = nest.mask.slice();
    mask[i] = false;
    onChange({ ...nest, mask, preset: 'custom' });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.header}>
          <Text style={styles.title}>Assign apps</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.done}>Done</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 16 }}>
          <View style={styles.stage}>
            <NestPreview nest={{ ...nest, container: nest.container === 'none' ? 'none' : nest.container }} width={w} height={h} labels={labels} onPressSlot={setIndex} />
          </View>
          <Text style={styles.hint}>Tap a spot to choose an app. Tap a removed spot (small dot) to bring it back.</Text>
        </ScrollView>
      </View>
      <AppPicker
        visible={index !== null}
        onClose={() => setIndex(null)}
        onPick={(pkg) => {
          if (index !== null) setApp(index, pkg);
          setIndex(null);
        }}
        onClear={() => {
          if (index !== null) setApp(index, null);
          setIndex(null);
        }}
        onHide={() => {
          if (index !== null) hide(index);
          setIndex(null);
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 8 },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  done: { color: colors.text, fontSize: 16, fontWeight: '600' },
  // Greyish stage so a white, see-through widget stays visible.
  stage: { backgroundColor: '#8E8E98', borderRadius: 22, overflow: 'hidden' },
  hint: { color: colors.muted, textAlign: 'center', marginTop: 14, fontSize: 13 },
});
