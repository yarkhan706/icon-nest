import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { maskFor } from '../shapes';
import { colors } from '../theme';
import { PresetId } from '../types';

/** A little dot-grid drawing of an arrangement, used in the New nest sheet and Arrangement picker. */
export function ShapeTile({ id, label, selected, onPress, dark }: { id: PresetId; label: string; selected: boolean; onPress: () => void; dark?: boolean }) {
  const n = 5;
  const mask = maskFor(id, n, n);
  const fg = selected ? (dark ? colors.ink : colors.cream) : dark ? colors.cream : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      style={{
        width: '22%',
        minWidth: 70,
        flexGrow: 1,
        alignItems: 'center',
        paddingVertical: 10,
        borderRadius: 18,
        backgroundColor: selected ? (dark ? colors.cream : colors.ink) : dark ? colors.surface2 : colors.cream2,
      }}>
      <View style={{ width: 40, height: 40 }}>
        {Array.from({ length: n }, (_, r) => (
          <View key={r} style={{ flexDirection: 'row', flex: 1 }}>
            {Array.from({ length: n }, (_, c) => (
              <View key={c} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                {mask[r * n + c] && <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: fg }} />}
              </View>
            ))}
          </View>
        ))}
      </View>
      <Text style={{ marginTop: 6, fontSize: 11.5, fontWeight: '600', color: fg }}>{label}</Text>
    </Pressable>
  );
}
