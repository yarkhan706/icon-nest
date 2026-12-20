import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AssignApps } from '../components/AssignApps';
import { EditorPanels, TabId } from '../components/EditorPanels';
import { Btn } from '../components/ui';
import { colors } from '../theme';
import { Nest } from '../types';

/**
 * The editor that floats over the home screen when you add a widget or tap "Settings" on it.
 * The middle of the screen is see-through, so every change shows live on the real widget.
 */
export function WidgetSettings({
  nest,
  onChange,
  onSave,
  onCancel,
}: {
  nest: Nest;
  onChange: (n: Nest) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabId>('icons');
  const [collapsed, setCollapsed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [assigning, setAssigning] = useState(false);

  return (
    <View style={styles.root} pointerEvents="box-none">
      {!hidden && (
        <View style={[styles.top, { marginTop: insets.top + 8 }]}>
          <View style={styles.topHeader}>
            <Text style={{ flex: 1, color: colors.cream, fontSize: 17, fontWeight: '600' }} numberOfLines={1}>
              {nest.name}
            </Text>
            <Btn title="Hide" kind="tonal" tone="dark" small onPress={() => setHidden(true)} />
          </View>
          {!collapsed && (
            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              <EditorPanels nest={nest} onChange={onChange} tab={tab} onTab={setTab} tone="dark" />
            </ScrollView>
          )}
          <Btn
            title={collapsed ? 'Show settings' : 'Collapse'}
            kind="ghost"
            tone="dark"
            small
            onPress={() => setCollapsed((c) => !c)}
            style={{ alignSelf: 'center', marginTop: 6 }}
          />
        </View>
      )}

      <View style={{ flex: 1 }} pointerEvents="none" />

      <View style={[styles.bottom, { marginBottom: insets.bottom + 12 }]}>
        {hidden ? (
          <Btn title="Show settings" onPress={() => setHidden(false)} style={{ flex: 1 }} />
        ) : (
          <>
            <Btn title="Assign apps" kind="tonal" small style={{ flex: 1.3, height: 48 }} onPress={() => setAssigning(true)} />
            <Btn title="Cancel" kind="tonal" small style={{ flex: 1, height: 48 }} onPress={onCancel} />
            <Btn title="Save" small style={{ flex: 1, height: 48 }} onPress={onSave} />
          </>
        )}
      </View>

      <AssignApps visible={assigning} nest={nest} onChange={onChange} onClose={() => setAssigning(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent', paddingHorizontal: 12 },
  top: { borderRadius: 28, padding: 14, backgroundColor: 'rgba(29,29,31,0.96)' },
  topHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  bottom: { flexDirection: 'row', gap: 8, borderRadius: 32, padding: 10, backgroundColor: colors.cream },
});
