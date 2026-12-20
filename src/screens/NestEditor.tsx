import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, ToastAndroid, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconNestNative from '../../modules/icon-nest-native';
import { AppPicker } from '../components/AppPicker';
import { Button, Chips, Section, Stepper, Swatches } from '../components/Controls';
import { NestPreview } from '../components/NestPreview';
import { applyPreset, PRESETS, resizeNest } from '../shapes';
import { colors, SWATCHES } from '../theme';
import { ContainerShape, IconShape, MAX_SIZE, MIN_SIZE, Nest, PresetId } from '../types';

const CONTAINERS: { id: ContainerShape; label: string }[] = [
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
  { id: 'none', label: 'No background' },
];
const ICON_SHAPES: { id: IconShape; label: string }[] = [
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
  { id: 'original', label: 'Original' },
];

export function NestEditor({
  nest,
  onChange,
  onDelete,
  onBack,
}: {
  nest: Nest;
  onChange: (n: Nest) => void;
  onDelete: () => void;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const previewSize = Math.min(width - 32, 340);

  const setApp = (index: number, pkg: string | null) => {
    const apps = nest.apps.slice();
    const mask = nest.mask.slice();
    apps[index] = pkg;
    mask[index] = true;
    onChange({ ...nest, apps, mask, preset: nest.mask[index] ? nest.preset : 'custom' });
  };

  const hideSpot = (index: number) => {
    const mask = nest.mask.slice();
    mask[index] = false;
    onChange({ ...nest, mask, preset: 'custom' });
  };

  const pin = async () => {
    try {
      const ok = await IconNestNative.pinWidget(nest.id);
      if (!ok) {
        Alert.alert(
          'Add it yourself',
          'Your launcher can’t add widgets from an app. Long-press your home screen, tap Widgets, and pick “Icon Nest”.'
        );
      } else {
        ToastAndroid.show('Confirm in the popup to add the widget', ToastAndroid.SHORT);
      }
    } catch {
      Alert.alert('Could not add widget', 'Long-press your home screen, tap Widgets, and pick “Icon Nest”.');
    }
  };

  const confirmDelete = () =>
    Alert.alert('Delete this nest?', `“${nest.name}” will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={12}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <TextInput
          value={nest.name}
          onChangeText={(name) => onChange({ ...nest, name })}
          style={styles.name}
          placeholder="Name"
          placeholderTextColor={colors.muted}
          maxLength={30}
        />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.previewBox}>
          <NestPreview nest={nest} width={previewSize} height={previewSize} onPressSlot={setPickerIndex} />
        </View>
        <Text style={styles.hint}>Tap a spot to choose an app. Changes update your widgets instantly.</Text>

        <Section title="Layout">
          <Stepper label="Rows" value={nest.rows} min={MIN_SIZE} max={MAX_SIZE} onChange={(rows) => onChange(resizeNest(nest, rows, nest.cols))} />
          <Stepper label="Columns" value={nest.cols} min={MIN_SIZE} max={MAX_SIZE} onChange={(cols) => onChange(resizeNest(nest, nest.rows, cols))} />
        </Section>

        <Section title="Arrangement shape">
          <Chips<PresetId>
            options={PRESETS}
            value={nest.preset}
            onChange={(preset) => onChange(applyPreset(nest, preset))}
          />
        </Section>

        <Section title="Background shape">
          <Chips<ContainerShape> options={CONTAINERS} value={nest.container} onChange={(container) => onChange({ ...nest, container })} />
        </Section>

        <Section title="Icon shape">
          <Chips<IconShape> options={ICON_SHAPES} value={nest.iconShape} onChange={(iconShape) => onChange({ ...nest, iconShape })} />
        </Section>

        {nest.container !== 'none' && (
          <Section title="Background colour">
            <Swatches colorsList={SWATCHES} value={nest.bgColor} onChange={(bgColor) => onChange({ ...nest, bgColor })} />
            <Stepper label="Opacity" value={nest.bgOpacity} min={0} max={100} step={10} suffix="%" onChange={(bgOpacity) => onChange({ ...nest, bgOpacity })} />
          </Section>
        )}

        <Section title="Spacing">
          <Stepper label="Gap between icons" value={nest.gap} min={0} max={16} step={2} suffix=" dp" onChange={(gap) => onChange({ ...nest, gap })} />
        </Section>

        <View style={{ height: 28 }} />
        <Button title="Add to home screen" onPress={pin} />
        <View style={{ height: 12 }} />
        <Button title="Delete nest" kind="danger" onPress={confirmDelete} />
      </ScrollView>

      <AppPicker
        visible={pickerIndex !== null}
        onClose={() => setPickerIndex(null)}
        onPick={(pkg) => {
          if (pickerIndex !== null) setApp(pickerIndex, pkg);
          setPickerIndex(null);
        }}
        onClear={() => {
          if (pickerIndex !== null) setApp(pickerIndex, null);
          setPickerIndex(null);
        }}
        onHide={() => {
          if (pickerIndex !== null) hideSpot(pickerIndex);
          setPickerIndex(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 10 },
  back: { color: colors.accent, fontSize: 17 },
  name: { flex: 1, color: colors.text, fontSize: 20, fontWeight: '700', padding: 0 },
  previewBox: { alignSelf: 'center', backgroundColor: '#3A3A44', borderRadius: 24, overflow: 'hidden' },
  hint: { color: colors.muted, textAlign: 'center', marginTop: 10, fontSize: 13 },
});
