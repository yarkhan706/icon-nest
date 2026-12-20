import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Appbar, Button, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Nest } from '../types';
import { useAppLabels } from '../useAppLabels';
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
  const theme = useTheme();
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
      <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingBottom: insets.bottom + 12 }}>
        <Appbar.Header statusBarHeight={insets.top} style={{ backgroundColor: theme.colors.background }}>
          <Appbar.Content title="Assign apps" />
          <Button mode="text" onPress={onClose}>
            Done
          </Button>
        </Appbar.Header>
        <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 16 }}>
          <View style={styles.stage}>
            <NestPreview nest={nest} width={w} height={h} labels={labels} onPressSlot={setIndex} />
          </View>
          <Text variant="bodySmall" style={{ textAlign: 'center', marginTop: 14, color: theme.colors.outline }}>
            Tap a spot to choose an app. Tap a removed spot (small dot) to bring it back.
          </Text>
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
  // Greyish stage so a white, see-through widget stays visible.
  stage: { backgroundColor: colors.stage, borderRadius: 28, overflow: 'hidden' },
});
