import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { layoutMetrics } from '../shapes';
import { useIcon } from '../useIcon';
import { IconShape, Nest } from '../types';

function radiusFor(shape: Nest['container'] | IconShape, w: number, h: number): number {
  const m = Math.min(w, h);
  if (shape === 'circle') return m / 2;
  if (shape === 'rounded') return m * 0.24;
  if (shape === 'square') return m * 0.06;
  return 0;
}

function withAlpha(hex: string, opacity: number): string {
  const a = Math.round((Math.max(0, Math.min(100, opacity)) / 100) * 255);
  return hex + a.toString(16).padStart(2, '0');
}

function Slot({
  pkg,
  size,
  shape,
  editable,
  onPress,
}: {
  pkg: string | null;
  size: number;
  shape: IconShape;
  editable: boolean;
  onPress?: () => void;
}) {
  const uri = useIcon(pkg, shape, 128);
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} />
      ) : editable ? (
        <View
          style={{
            width: size * 0.7,
            height: size * 0.7,
            borderRadius: radiusFor(shape === 'original' ? 'rounded' : shape, size, size) * 0.7,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: '#ffffff66',
          }}
        />
      ) : null}
    </Pressable>
  );
}

/** On-screen version of the widget. Pass onPressSlot to make slots tappable (editor). */
export function NestPreview({
  nest,
  width,
  height,
  onPressSlot,
}: {
  nest: Nest;
  width: number;
  height: number;
  onPressSlot?: (index: number) => void;
}) {
  const m = layoutMetrics(nest, width, height);
  const gap = Math.min(nest.gap, 24) / 2;
  const iconSize = Math.max(8, m.cell - gap * 2);
  const editable = !!onPressSlot;

  return (
    <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
      {nest.container !== 'none' && (
        <View
          style={{
            position: 'absolute',
            width: m.outerW,
            height: m.outerH,
            borderRadius: radiusFor(nest.container, m.outerW, m.outerH),
            backgroundColor: withAlpha(nest.bgColor, nest.bgOpacity),
          }}
        />
      )}
      <View style={{ width: m.gridW, height: m.gridH }}>
        {Array.from({ length: nest.rows }, (_, r) => (
          <View key={r} style={styles.row}>
            {Array.from({ length: nest.cols }, (_, c) => {
              const i = r * nest.cols + c;
              const active = nest.mask[i] !== false;
              return (
                <View key={c} style={{ width: m.cell, height: m.cell, alignItems: 'center', justifyContent: 'center' }}>
                  {active && (
                    <Slot
                      pkg={nest.apps[i] ?? null}
                      size={iconSize}
                      shape={nest.iconShape}
                      editable={editable}
                      onPress={onPressSlot ? () => onPressSlot(i) : undefined}
                    />
                  )}
                  {!active && editable && (
                    <Pressable
                      onPress={() => onPressSlot?.(i)}
                      style={{ width: iconSize * 0.4, height: iconSize * 0.4, borderRadius: 99, backgroundColor: '#ffffff22' }}
                    />
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
});
