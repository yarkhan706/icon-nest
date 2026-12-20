import Slider from '@react-native-community/slider';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

export function Section({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

/** Segmented tab bar. */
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
    <View style={styles.tabs}>
      {tabs.map((t) => (
        <Pressable key={t.id} onPress={() => onChange(t.id)} style={[styles.tab, t.id === value && styles.tabOn]}>
          <Text style={[styles.tabText, t.id === value && { color: colors.text }]} numberOfLines={1}>
            {t.label}
          </Text>
        </Pressable>
      ))}
    </View>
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
      <Text style={styles.label}>{label}</Text>
      <View style={styles.stepControls}>
        <Pressable
          style={[styles.stepBtn, value <= min && styles.disabled]}
          disabled={value <= min}
          onPress={() => onChange(value - 1)}>
          <Text style={styles.stepBtnText}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>{value}</Text>
        <Pressable
          style={[styles.stepBtn, value >= max && styles.disabled]}
          disabled={value >= max}
          onPress={() => onChange(value + 1)}>
          <Text style={styles.stepBtnText}>+</Text>
        </Pressable>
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
  return (
    <View style={styles.sliderRow}>
      <Text style={[styles.label, { width: 112 }]} numberOfLines={2}>
        {label}
      </Text>
      <Slider
        style={{ flex: 1, height: 36 }}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={(v) => onChange(Math.round(v))}
        minimumTrackTintColor={colors.accent}
        maximumTrackTintColor={colors.surfaceAlt}
        thumbTintColor={colors.accent}
      />
      <Text style={styles.sliderValue}>
        {Math.round(value)}
        {suffix}
      </Text>
    </View>
  );
}

export function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.surfaceAlt, true: colors.accent }}
        thumbColor="#fff"
      />
    </View>
  );
}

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
        <Pressable key={o.id} onPress={() => onChange(o.id)} style={[styles.chip, o.id === value && styles.chipOn]}>
          <Text style={[styles.chipText, o.id === value && { color: colors.onAccent }]}>{o.label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const HEX = /^#[0-9a-fA-F]{6}$/;

export function ColorPicker({ swatches, value, onChange }: { swatches: string[]; value: string; onChange: (c: string) => void }) {
  const [text, setText] = useState(value);
  React.useEffect(() => setText(value), [value]);
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {swatches.map((c) => (
          <Pressable
            key={c}
            onPress={() => onChange(c)}
            style={[styles.swatch, { backgroundColor: c }, c.toLowerCase() === value.toLowerCase() && styles.swatchOn]}
          />
        ))}
      </View>
      <View style={styles.hexRow}>
        <Text style={styles.label}>Custom</Text>
        <TextInput
          value={text}
          onChangeText={(t) => {
            const v = t.startsWith('#') ? t : `#${t}`;
            setText(v);
            if (HEX.test(v)) onChange(v.toUpperCase());
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={7}
          style={styles.hexInput}
          placeholder="#RRGGBB"
          placeholderTextColor={colors.muted}
        />
      </View>
    </View>
  );
}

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
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        kind === 'primary' && { backgroundColor: colors.accent },
        kind === 'secondary' && { backgroundColor: colors.surface },
        kind === 'danger' && { backgroundColor: 'transparent' },
        pressed && { opacity: 0.75 },
        style,
      ]}>
      <Text
        style={[
          styles.buttonText,
          kind === 'primary' && { color: colors.onAccent },
          kind === 'secondary' && { color: colors.text },
          kind === 'danger' && { color: colors.danger },
        ]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 18 },
  sectionTitle: { color: colors.muted, fontSize: 12, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 10 },
  tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 12, padding: 3 },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  tabOn: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  tabText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  label: { color: colors.text, fontSize: 15 },
  stepControls: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { color: colors.text, fontSize: 20, lineHeight: 24 },
  stepValue: { color: colors.text, fontSize: 16, fontWeight: '600', minWidth: 34, textAlign: 'center' },
  disabled: { opacity: 0.3 },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sliderValue: { color: colors.text, fontSize: 14, fontWeight: '600', width: 48, textAlign: 'right' },
  chip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.accent },
  chipText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: colors.border },
  swatchOn: { borderColor: colors.accent, borderWidth: 2.5 },
  hexRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  hexInput: { backgroundColor: colors.surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, minWidth: 110, color: colors.text, fontSize: 15, textAlign: 'center' },
  button: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 15, fontWeight: '600' },
});
