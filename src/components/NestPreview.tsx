import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { computeLayout } from '../shapes';
import { IconShape, Nest } from '../types';
import { useIcon } from '../useIcon';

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
  label,
  nest,
  iconSide,
  imgH,
  labelH,
  areaW,
}: {
  pkg: string | null;
  label?: string;
  nest: Nest;
  iconSide: number;
  imgH: number;
  labelH: number;
  areaW: number;
}) {
  const uri = useIcon(pkg, nest.iconShape, 128);
  const shape = nest.iconShape === 'original' ? 'rounded' : nest.iconShape;
  return (
    <View style={{ width: areaW }}>
      <View style={{ height: imgH, alignItems: 'center', justifyContent: 'center' }}>
        {uri ? (
          <Image source={{ uri }} style={{ width: iconSide, height: iconSide }} />
        ) : (
          <View
            style={{
              width: iconSide,
              height: iconSide,
              borderRadius: radiusFor(shape, iconSide, iconSide),
              backgroundColor: '#FFFFFF40',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text style={{ color: '#FFFFFFCC', fontSize: Math.max(10, iconSide * 0.4), lineHeight: Math.max(12, iconSide * 0.5) }}>+</Text>
          </View>
        )}
      </View>
      {labelH > 0 && (
        <Text
          numberOfLines={1}
          style={{ height: labelH, color: nest.labelColor, fontSize: nest.labelSize, textAlign: 'center', textShadowColor: '#00000080', textShadowRadius: 3, textShadowOffset: { width: 0, height: 1 } }}>
          {pkg ? label ?? '' : ''}
        </Text>
      )}
    </View>
  );
}

/**
 * On-screen version of the widget (1 px = 1 dp). Pass onPressSlot to make slots tappable.
 * `labels` maps package name -> app name.
 */
export function NestPreview({
  nest,
  width,
  height,
  labels,
  onPressSlot,
}: {
  nest: Nest;
  width: number;
  height: number;
  labels?: Record<string, string>;
  onPressSlot?: (index: number) => void;
}) {
  const m = computeLayout(nest, width, height);
  const boxW = nest.container === 'circle' ? Math.min(width, height) : width;
  const boxH = nest.container === 'circle' ? Math.min(width, height) : height;
  const imgH = Math.max(1, m.areaH - m.labelH);

  return (
    <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
      {nest.container !== 'none' && (
        <View
          style={{
            position: 'absolute',
            width: boxW,
            height: boxH,
            borderRadius: radiusFor(nest.container, boxW, boxH),
            backgroundColor: withAlpha(nest.bgColor, nest.bgOpacity),
          }}
        />
      )}
      <View style={{ width: m.contentW, height: m.contentH }}>
        {Array.from({ length: nest.rows }, (_, r) => (
          <View key={r} style={styles.row}>
            {Array.from({ length: nest.cols }, (_, c) => {
              const i = r * nest.cols + c;
              const active = nest.mask[i] !== false;
              const pkg = nest.apps[i] ?? null;
              return (
                <Pressable
                  key={c}
                  disabled={!onPressSlot}
                  onPress={() => onPressSlot?.(i)}
                  style={{ width: m.cellW, height: m.cellH, alignItems: 'center', justifyContent: 'center' }}>
                  {active ? (
                    <Slot
                      pkg={pkg}
                      label={pkg ? labels?.[pkg] : undefined}
                      nest={nest}
                      iconSide={m.iconSide}
                      imgH={imgH}
                      labelH={m.labelH}
                      areaW={m.areaW}
                    />
                  ) : onPressSlot ? (
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#00000022' }} />
                  ) : null}
                </Pressable>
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
