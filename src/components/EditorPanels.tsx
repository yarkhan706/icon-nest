import React from 'react';
import { View } from 'react-native';
import { applyPreset, PRESETS, resizeNest } from '../shapes';
import { LABEL_SWATCHES, SWATCHES } from '../theme';
import { ContainerShape, IconShape, MAX_SIZE, MIN_SIZE, Nest, PresetId } from '../types';
import { Chips, ColorPicker, Section, SliderRow, Stepper, Tabs, ToggleRow } from './Controls';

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
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
  { id: 'original', label: 'Original' },
];

/** Tab bar plus the controls of the selected tab. Every change is reported straight away (live). */
export function EditorPanels({
  nest,
  onChange,
  tab,
  onTab,
}: {
  nest: Nest;
  onChange: (n: Nest) => void;
  tab: TabId;
  onTab: (t: TabId) => void;
}) {
  return (
    <View>
      <Tabs tabs={TABS} value={tab} onChange={onTab} />

      {tab === 'icons' && (
        <View>
          <Section>
            <Stepper label="Rows" value={nest.rows} min={MIN_SIZE} max={MAX_SIZE} onChange={(rows) => onChange(resizeNest(nest, rows, nest.cols))} />
            <Stepper label="Columns" value={nest.cols} min={MIN_SIZE} max={MAX_SIZE} onChange={(cols) => onChange(resizeNest(nest, nest.rows, cols))} />
          </Section>
          <Section title="Arrangement">
            <Chips<PresetId> options={PRESETS} value={nest.preset} onChange={(preset) => onChange(applyPreset(nest, preset))} />
          </Section>
          <Section title="Icon shape">
            <Chips<IconShape> options={ICON_SHAPES} value={nest.iconShape} onChange={(iconShape) => onChange({ ...nest, iconShape })} />
          </Section>
          <Section>
            <SliderRow label="Icon size" value={nest.iconScale} min={30} max={100} suffix="%" onChange={(iconScale) => onChange({ ...nest, iconScale })} />
            <ToggleRow label="Show app names" value={nest.showLabels} onChange={(showLabels) => onChange({ ...nest, showLabels })} />
            {nest.showLabels && (
              <View>
                <SliderRow label="Name size" value={nest.labelSize} min={8} max={18} onChange={(labelSize) => onChange({ ...nest, labelSize })} />
                <View style={{ height: 8 }} />
                <ColorPicker swatches={LABEL_SWATCHES} value={nest.labelColor} onChange={(labelColor) => onChange({ ...nest, labelColor })} />
              </View>
            )}
          </Section>
        </View>
      )}

      {tab === 'spacing' && (
        <Section>
          <SliderRow label="Horizontal spacing" value={nest.gapX} min={0} max={40} onChange={(gapX) => onChange({ ...nest, gapX })} />
          <SliderRow label="Vertical spacing" value={nest.gapY} min={0} max={40} onChange={(gapY) => onChange({ ...nest, gapY })} />
          <SliderRow label="Top/Bottom padding" value={nest.padY} min={0} max={60} onChange={(padY) => onChange({ ...nest, padY })} />
          <SliderRow label="Left/Right padding" value={nest.padX} min={0} max={60} onChange={(padX) => onChange({ ...nest, padX })} />
        </Section>
      )}

      {tab === 'background' && (
        <View>
          <Section title="Shape">
            <Chips<ContainerShape> options={CONTAINERS} value={nest.container} onChange={(container) => onChange({ ...nest, container })} />
          </Section>
          {nest.container !== 'none' && (
            <Section title="Colour">
              <ColorPicker swatches={SWATCHES} value={nest.bgColor} onChange={(bgColor) => onChange({ ...nest, bgColor })} />
              <View style={{ height: 8 }} />
              <SliderRow label="Opacity" value={nest.bgOpacity} min={0} max={100} suffix="%" onChange={(bgOpacity) => onChange({ ...nest, bgOpacity })} />
            </Section>
          )}
        </View>
      )}
    </View>
  );
}
