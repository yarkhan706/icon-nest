import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react-native';
import { Modal, Pressable, Text, View } from 'react-native';
import { applyPreset, PRESETS, resizeNest } from '../shapes';
import { colors, LABEL_SWATCHES, palette, SWATCHES, Tone } from '../theme';
import { ContainerShape, IconShape, MAX_SIZE, MIN_SIZE, Nest, PresetId } from '../types';
import { Btn, ChipRow, ColorField, Label, Segmented, SliderRow, StepperPill, SwitchRow } from './ui';
import { ShapeTile } from './ShapeTile';

export type TabId = 'icons' | 'spacing' | 'background';

export const TABS: { id: TabId; label: string }[] = [
  { id: 'icons', label: 'Icons & Labels' },
  { id: 'spacing', label: 'Spacing' },
  { id: 'background', label: 'Background' },
];

const CONTAINERS: { id: ContainerShape; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
  { id: 'none', label: 'None' },
];
const ICON_SHAPES: { id: IconShape; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
];

/** Tab bar plus the controls of the selected tab. Every change is reported straight away (live). */
export function EditorPanels({
  nest,
  onChange,
  tab,
  onTab,
  tone = 'light',
}: {
  nest: Nest;
  onChange: (n: Nest) => void;
  tab: TabId;
  onTab: (t: TabId) => void;
  tone?: Tone;
}) {
  const p = palette(tone);
  const [arranging, setArranging] = useState(false);
  const presetLabel = PRESETS.find((x) => x.id === nest.preset)?.label ?? 'Custom';
  const gap = { marginTop: 18 };

  return (
    <View>
      <Segmented tabs={TABS} value={tab} onChange={onTab} tone={tone} />

      {tab === 'icons' && (
        <View style={{ marginTop: 16 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <StepperPill label="Rows" value={nest.rows} min={MIN_SIZE} max={MAX_SIZE} tone={tone} onChange={(rows) => onChange(resizeNest(nest, rows, nest.cols))} />
            <StepperPill label="Columns" value={nest.cols} min={MIN_SIZE} max={MAX_SIZE} tone={tone} onChange={(cols) => onChange(resizeNest(nest, nest.rows, cols))} />
          </View>

          <Pressable onPress={() => setArranging(true)} style={[{ marginTop: 14, height: 52, borderRadius: 26, backgroundColor: p.tonal, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 }]}>
            <Text style={{ flex: 1, color: p.text, fontSize: 15, fontWeight: '500' }}>Arrangement</Text>
            <Text style={{ color: p.muted, fontSize: 14, fontWeight: '600', marginRight: 4 }}>{presetLabel}</Text>
            <ChevronRight size={18} color={p.muted} />
          </Pressable>

          <Label tone={tone} style={gap}>
            Icon shape
          </Label>
          <View style={{ marginTop: 8 }}>
            <ChipRow<IconShape> options={ICON_SHAPES} value={nest.iconShape} tone={tone} onChange={(iconShape) => onChange({ ...nest, iconShape })} />
          </View>

          <View style={{ marginTop: 10 }}>
            <SliderRow label="Icon size" value={nest.iconScale} min={30} max={100} suffix="%" tone={tone} onChange={(iconScale) => onChange({ ...nest, iconScale })} />
            <SwitchRow label="Show app names" value={nest.showLabels} tone={tone} onChange={(showLabels) => onChange({ ...nest, showLabels })} />
            {nest.showLabels && (
              <View style={{ marginTop: 6 }}>
                <SliderRow label="Name size" value={nest.labelSize} min={8} max={18} tone={tone} onChange={(labelSize) => onChange({ ...nest, labelSize })} />
                <View style={{ marginTop: 10 }}>
                  <ColorField swatches={LABEL_SWATCHES} value={nest.labelColor} tone={tone} showHex={false} onChange={(labelColor) => onChange({ ...nest, labelColor })} />
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      {tab === 'spacing' && (
        <View style={{ marginTop: 12 }}>
          <SliderRow label="Horizontal spacing" value={nest.gapX} min={0} max={40} tone={tone} onChange={(gapX) => onChange({ ...nest, gapX })} />
          <SliderRow label="Vertical spacing" value={nest.gapY} min={0} max={40} tone={tone} onChange={(gapY) => onChange({ ...nest, gapY })} />
          <SliderRow label="Top / bottom padding" value={nest.padY} min={0} max={60} tone={tone} onChange={(padY) => onChange({ ...nest, padY })} />
          <SliderRow label="Left / right padding" value={nest.padX} min={0} max={60} tone={tone} onChange={(padX) => onChange({ ...nest, padX })} />
          <Btn
            title="Reset spacing"
            kind="tonal"
            small
            tone={tone}
            style={{ alignSelf: 'flex-start', marginTop: 8 }}
            onPress={() => onChange({ ...nest, gapX: 6, gapY: 6, padX: 10, padY: 10 })}
          />
        </View>
      )}

      {tab === 'background' && (
        <View style={{ marginTop: 16 }}>
          <Label tone={tone}>Shape</Label>
          <View style={{ marginTop: 8 }}>
            <ChipRow<ContainerShape> options={CONTAINERS} value={nest.container} tone={tone} onChange={(container) => onChange({ ...nest, container })} />
          </View>
          {nest.container !== 'none' && (
            <View>
              <Label tone={tone} style={gap}>
                Colour
              </Label>
              <View style={{ marginTop: 10 }}>
                <ColorField swatches={SWATCHES} value={nest.bgColor} tone={tone} onChange={(bgColor) => onChange({ ...nest, bgColor })} />
              </View>
              <View style={{ marginTop: 8 }}>
                <SliderRow label="Opacity" value={nest.bgOpacity} min={0} max={100} suffix="%" tone={tone} onChange={(bgOpacity) => onChange({ ...nest, bgOpacity })} />
              </View>
            </View>
          )}
        </View>
      )}

      <Modal visible={arranging} transparent animationType="slide" onRequestClose={() => setArranging(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }} onPress={() => setArranging(false)}>
          <Pressable onPress={() => {}} style={{ backgroundColor: colors.cream, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 22, paddingBottom: 30 }}>
            <Text style={{ color: colors.ink, fontSize: 20, fontWeight: '600', marginBottom: 14 }}>Arrangement</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {PRESETS.map((x) => (
                <ShapeTile
                  key={x.id}
                  id={x.id}
                  label={x.label}
                  selected={nest.preset === x.id}
                  onPress={() => {
                    onChange(applyPreset(nest, x.id as PresetId));
                    setArranging(false);
                  }}
                />
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
