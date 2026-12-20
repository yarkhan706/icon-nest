import Slider from '@react-native-community/slider';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button as PaperButton, Chip, SegmentedButtons, Switch, Text, TextInput, useTheme } from 'react-native-paper';

export function Section({ title, children }: { title?: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      {title ? (
        <Text variant="labelLarge" style={{ color: theme.colors.primary, marginBottom: 8 }}>
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

/** Material segmented button used as the tab bar. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <SegmentedButtons
      value={value}
      onValueChange={(v) => onChange(v as T)}
      density="small"
      buttons={tabs.map((t) => ({ value: t.id, label: t.label, showSelectedCheck: false, labelStyle: { fontSize: 12 } }))}
    />
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.row}>
      <Text variant="bodyLarge">{label}</Text>
      <View style={styles.stepControls}>
        <PaperButton mode="contained-tonal" compact disabled={value <= min} onPress={() => onChange(value - 1)} contentStyle={styles.stepBtn}>
          −
        </PaperButton>
        <Text variant="titleMedium" style={styles.stepValue}>
          {value}
        </Text>
        <PaperButton mode="contained-tonal" compact disabled={value >= max} onPress={() => onChange(value + 1)} contentStyle={styles.stepBtn}>
          +
        </PaperButton>
      </View>
    </View>
  );
}

export function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.sliderRow}>
      <Text variant="bodyMedium" style={{ width: 104 }} numberOfLines={2}>
        {label}
      </Text>
      <Slider
        style={{ flex: 1, height: 36 }}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={(v) => onChange(Math.round(v))}
        minimumTrackTintColor={theme.colors.primary}
        maximumTrackTintColor={theme.colors.surfaceVariant}
        thumbTintColor={theme.colors.primary}
      />
      <Text variant="labelLarge" style={{ width: 46, textAlign: 'right' }}>
        {Math.round(value)}
        {suffix}
      </Text>
    </View>
  );
}

export function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.row}>
      <Text variant="bodyLarge">{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

/** Material filter chips in a scrolling row. */
export function Chips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {options.map((o) => (
        <Chip key={o.id} selected={o.id === value} showSelectedCheck={false} onPress={() => onChange(o.id)}>
          {o.label}
        </Chip>
      ))}
    </ScrollView>
  );
}

const HEX = /^#[0-9a-fA-F]{6}$/;

export function ColorPicker({ swatches, value, onChange }: { swatches: string[]; value: string; onChange: (c: string) => void }) {
  const theme = useTheme();
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {swatches.map((c) => {
          const on = c.toLowerCase() === value.toLowerCase();
          return (
            <Pressable
              key={c}
              onPress={() => onChange(c)}
              style={[
                styles.swatch,
                { backgroundColor: c, borderColor: on ? theme.colors.primary : theme.colors.outlineVariant, borderWidth: on ? 3 : 1 },
              ]}
            />
          );
        })}
      </View>
      <TextInput
        mode="outlined"
        dense
        label="Custom colour"
        value={text}
        onChangeText={(t) => {
          const v = t.startsWith('#') ? t : `#${t}`;
          setText(v);
          if (HEX.test(v)) onChange(v.toUpperCase());
        }}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={7}
        placeholder="#RRGGBB"
        style={{ marginTop: 14 }}
      />
    </View>
  );
}

/** Material button. kind: primary = filled, secondary = tonal, danger = text in error colour. */
export function Button({
  title,
  onPress,
  kind = 'primary',
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
  style?: object;
}) {
  const theme = useTheme();
  return (
    <PaperButton
      mode={kind === 'primary' ? 'contained' : kind === 'secondary' ? 'contained-tonal' : 'text'}
      textColor={kind === 'danger' ? theme.colors.error : undefined}
      onPress={onPress}
      style={[{ borderRadius: 20 }, style]}
      contentStyle={{ paddingVertical: 4 }}>
      {title}
    </PaperButton>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 18 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  stepControls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepBtn: { width: 44, height: 40 },
  stepValue: { minWidth: 36, textAlign: 'center' },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 36, height: 36, borderRadius: 18 },
});
