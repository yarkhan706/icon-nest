import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Nest } from '../types';
import { useAppLabels } from '../useAppLabels';
import { AppPicker } from './AppPicker';
import { NestPreview } from './NestPreview';
import { Btn } from './ui';

/** Full-screen grid: tap a spot, then change its app or remove it. Edits are reported live. */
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
  const [selected, setSelected] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);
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

  const pkg = selected !== null ? nest.apps[selected] : null;
  const active = selected !== null && nest.mask[selected] !== false;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top, paddingBottom: insets.bottom + 12 }}>
        <View style={{ height: 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 }}>
          <Text style={{ flex: 1, color: colors.cream, fontSize: 22, fontWeight: '600' }}>Assign apps</Text>
        </View>
        <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 16 }}>
          <View style={{ backgroundColor: colors.wall, borderRadius: 28, overflow: 'hidden' }}>
            <NestPreview nest={nest} width={w} height={h} labels={labels} onPressSlot={setSelected} />
          </View>

          <View style={{ width: w, marginTop: 18, backgroundColor: colors.surface, borderRadius: 24, padding: 18 }}>
            {selected === null ? (
              <Text style={{ color: colors.muteDark, fontSize: 14, lineHeight: 20, textAlign: 'center' }}>
                Tap a spot to choose its app. Tap a removed spot (small dot) to bring it back.
              </Text>
            ) : (
              <View>
                <Text style={{ color: colors.cream, fontSize: 16, fontWeight: '600' }}>Spot {selected + 1} selected</Text>
                <Text style={{ color: colors.muteDark, fontSize: 13, marginTop: 3 }}>
                  {!active ? 'Removed from the shape' : pkg ? labels[pkg] ?? pkg : 'Empty'}
                </Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <Btn title={active ? 'Change app' : 'Add app'} tone="dark" small style={{ flex: 1 }} onPress={() => setPicking(true)} />
                  {active && <Btn title="Remove spot" kind="tonal" tone="dark" small style={{ flex: 1 }} onPress={() => hide(selected)} />}
                </View>
              </View>
            )}
          </View>
        </ScrollView>
        <View style={{ paddingHorizontal: 16 }}>
          <Btn title="Done" onPress={onClose} tone="dark" />
        </View>
      </View>
      <AppPicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(p) => {
          if (selected !== null) setApp(selected, p);
          setPicking(false);
        }}
        onClear={() => {
          if (selected !== null) setApp(selected, null);
          setPicking(false);
        }}
        onHide={() => {
          if (selected !== null) hide(selected);
          setPicking(false);
        }}
      />
    </Modal>
  );
}
