import Slider from '@react-native-community/slider';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { colors, palette, Tone } from '../theme';

export function Label({ children, tone = 'light', style }: { children: React.ReactNode; tone?: Tone; style?: object }) {
  return <Text style={[styles.label, { color: palette(tone).muted }, style]}>{children}</Text>;
}

export function Btn({
  title,
  onPress,
  kind = 'primary',
  tone = 'light',
  style,
  small,
  icon: Icon,
}: {
  icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'tonal' | 'ghost' | 'danger';
  tone?: Tone;
  style?: ViewStyle;
  small?: boolean;
}) {
  const p = palette(tone);
  const bg = kind === 'primary' ? p.primary : kind === 'tonal' ? p.tonal : 'transparent';
  const fg = kind === 'primary' ? p.primaryText : kind === 'danger' ? (tone === 'light' ? '#B3261E' : colors.danger) : p.tonalText;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, height: small ? 40 : 56, borderRadius: small ? 20 : 28, opacity: pressed ? 0.8 : 1 },
        style,
      ]}>
      {Icon && <Icon size={small ? 18 : 20} color={fg} strokeWidth={2.2} />}
      <Text style={{ color: fg, fontSize: small ? 14 : 16, fontWeight: '600', marginLeft: Icon ? 8 : 0 }}>{title}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  tabs,
  value,
  onChange,
  tone = 'light',
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  tone?: Tone;
}) {
  const p = palette(tone);
  return (
    <View style={[styles.segmented, { backgroundColor: tone === 'light' ? colors.cream2 : colors.surface2 }]}>
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <Pressable key={t.id} onPress={() => onChange(t.id)} style={[styles.segment, on && { backgroundColor: p.chipOn }]}>
            <Text numberOfLines={1} style={{ color: on ? p.chipOnText : p.text, fontSize: 12.5, fontWeight: '600' }}>
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ChipRow<T extends string>({
  options,
  value,
  onChange,
  tone = 'light',
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  tone?: Tone;
}) {
  const p = palette(tone);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable key={o.id} onPress={() => onChange(o.id)} style={[styles.chip, { backgroundColor: on ? p.chipOn : p.chip }]}>
            <Text style={{ color: on ? p.chipOnText : p.chipText, fontSize: 13.5, fontWeight: '600' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function StepperPill({
  label,
  value,
  min,
  max,
  onChange,
  tone = 'light',
  style,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  tone?: Tone;
  style?: ViewStyle;
}) {
  const p = palette(tone);
  return (
    <View style={[{ flex: 1 }, style]}>
      <Label tone={tone} style={{ marginBottom: 6 }}>
        {label}
      </Label>
      <View style={[styles.stepper, { backgroundColor: p.tonal }]}>
        <Pressable
          accessibilityLabel={`Decrease ${label}`}
          disabled={value <= min}
          onPress={() => onChange(value - 1)}
          style={[styles.stepBtn, { backgroundColor: p.primary, opacity: value <= min ? 0.35 : 1 }]}>
          <Minus size={20} color={p.primaryText} strokeWidth={2.4} />
        </Pressable>
        <Text style={{ color: p.text, fontSize: 18, fontWeight: '600' }}>{value}</Text>
        <Pressable
          accessibilityLabel={`Increase ${label}`}
          disabled={value >= max}
          onPress={() => onChange(value + 1)}
          style={[styles.stepBtn, { backgroundColor: p.primary, opacity: value >= max ? 0.35 : 1 }]}>
          <Plus size={20} color={p.primaryText} strokeWidth={2.4} />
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
  suffix = '',
  onChange,
  tone = 'light',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (v: number) => void;
  tone?: Tone;
}) {
  const p = palette(tone);
  return (
    <View style={styles.sliderRow}>
      <Text style={{ width: 104, color: p.text, fontSize: 13.5, fontWeight: '500' }} numberOfLines={2}>
        {label}
      </Text>
      <Slider
        style={{ flex: 1, height: 38 }}
        minimumValue={min}
        maximumValue={max}
        step={1}
        value={value}
        onValueChange={(v) => onChange(Math.round(v))}
        minimumTrackTintColor={p.fill}
        maximumTrackTintColor={p.track}
        thumbTintColor={colors.terra}
      />
      <Text style={{ width: 46, textAlign: 'right', color: p.text, fontSize: 13.5, fontWeight: '600' }}>
        {Math.round(value)}
        {suffix}
      </Text>
    </View>
  );
}

export function SwitchRow({ label, value, onChange, tone = 'light' }: { label: string; value: boolean; onChange: (v: boolean) => void; tone?: Tone }) {
  const p = palette(tone);
  return (
    <Pressable onPress={() => onChange(!value)} accessibilityRole="switch" accessibilityState={{ checked: value }} style={styles.switchRow}>
      <Text style={{ color: p.text, fontSize: 15, fontWeight: '500' }}>{label}</Text>
      <View style={[styles.switchTrack, { backgroundColor: value ? p.switchOn : p.switchOff }]}>
        <View style={[styles.switchKnob, { left: value ? 26 : 4, backgroundColor: value ? (tone === 'light' ? colors.cream : colors.ink) : '#fff' }]} />
      </View>
    </Pressable>
  );
}

const HEX = /^#[0-9a-fA-F]{6}$/;

export function ColorField({
  swatches,
  value,
  onChange,
  tone = 'light',
  showHex = true,
}: {
  swatches: string[];
  value: string;
  onChange: (c: string) => void;
  tone?: Tone;
  showHex?: boolean;
}) {
  const p = palette(tone);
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
              accessibilityLabel={`Colour ${c}`}
              onPress={() => onChange(c)}
              style={[styles.swatch, { backgroundColor: c, borderColor: on ? p.text : 'rgba(0,0,0,0.18)', borderWidth: on ? 3 : 1 }]}
            />
          );
        })}
      </View>
      {showHex && (
        <View style={[styles.field, { borderColor: p.border, marginTop: 14 }]}>
          <Text style={{ color: p.muted, fontSize: 11, fontWeight: '600' }}>Custom colour</Text>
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
            placeholder="#RRGGBB"
            placeholderTextColor={p.muted}
            style={{ color: p.text, fontSize: 16, fontWeight: '500', padding: 0, marginTop: 2 }}
          />
        </View>
      )}
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  tone = 'light',
  maxLength,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  tone?: Tone;
  maxLength?: number;
}) {
  const p = palette(tone);
  return (
    <View style={[styles.field, { borderColor: p.border }]}>
      <Text style={{ color: p.muted, fontSize: 11, fontWeight: '600' }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        placeholderTextColor={p.muted}
        style={{ color: p.text, fontSize: 16, fontWeight: '500', padding: 0, marginTop: 2 }}
      />
    </View>
  );
}

/** Centered dark dialog with text actions (delete confirmation etc.). */
export function Dialog({
  visible,
  title,
  body,
  actions,
  onClose,
}: {
  visible: boolean;
  title: string;
  body: string;
  actions: { label: string; onPress: () => void; kind?: 'primary' | 'danger' | 'text' }[];
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose}>
        <Pressable style={styles.dialog} onPress={() => {}}>
          <Text style={{ color: '#E6E0E9', fontSize: 22, fontWeight: '500' }}>{title}</Text>
          <Text style={{ color: '#CAC4D0', fontSize: 14.5, lineHeight: 21, marginTop: 12 }}>{body}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 24, flexWrap: 'wrap' }}>
            {actions.map((a) => (
              <Pressable
                key={a.label}
                onPress={a.onPress}
                style={[styles.dialogBtn, a.kind === 'primary' && { backgroundColor: '#D0BCFF' }]}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: a.kind === 'primary' ? '#381E72' : a.kind === 'danger' ? '#FFB4AB' : '#D0BCFF',
                  }}>
                  {a.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11.5, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  segmented: { flexDirection: 'row', borderRadius: 24, padding: 4 },
  segment: { flex: 1, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  chip: { height: 38, paddingHorizontal: 16, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  stepper: { height: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 4 },
  stepBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  switchTrack: { width: 52, height: 30, borderRadius: 15 },
  switchKnob: { position: 'absolute', top: 4, width: 22, height: 22, borderRadius: 11 },
  swatch: { width: 34, height: 34, borderRadius: 17 },
  field: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  dialog: { width: '100%', backgroundColor: '#2B2930', borderRadius: 28, padding: 24 },
  dialogBtn: { height: 44, paddingHorizontal: 18, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
