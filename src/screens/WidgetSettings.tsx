import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AssignApps } from '../components/AssignApps';
import { Button } from '../components/Controls';
import { EditorPanels, TabId } from '../components/EditorPanels';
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
            <Text style={styles.title} numberOfLines={1}>
              {nest.name}
            </Text>
            <Pressable onPress={() => setHidden(true)} style={styles.iconBtn} hitSlop={8}>
              <Text style={styles.iconBtnText}>Hide</Text>
            </Pressable>
          </View>
          {!collapsed && <EditorPanels nest={nest} onChange={onChange} tab={tab} onTab={setTab} />}
          <Pressable onPress={() => setCollapsed((c) => !c)} style={styles.chevron} hitSlop={10}>
            <Text style={styles.chevronText}>{collapsed ? '⌄  Show settings' : '⌃  Collapse'}</Text>
          </Pressable>
        </View>
      )}

      <View style={{ flex: 1 }} pointerEvents="none" />

      {hidden ? (
        <View style={[styles.bottom, { marginBottom: insets.bottom + 12 }]}>
          <Button title="Show settings" onPress={() => setHidden(false)} style={{ flex: 1 }} />
        </View>
      ) : (
        <View style={[styles.bottom, { marginBottom: insets.bottom + 12 }]}>
          <Button title="Assign apps" kind="secondary" style={{ flex: 1.2 }} onPress={() => setAssigning(true)} />
          <Button title="Cancel" kind="secondary" style={{ flex: 1 }} onPress={onCancel} />
          <Button title="Save" style={{ flex: 1 }} onPress={onSave} />
        </View>
      )}

      <AssignApps visible={assigning} nest={nest} onChange={onChange} onClose={() => setAssigning(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent', paddingHorizontal: 12 },
  top: {
    backgroundColor: '#FFFFFFF2',
    borderRadius: 24,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  topHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { color: colors.text, fontSize: 16, fontWeight: '700', flex: 1 },
  iconBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: colors.surface },
  iconBtnText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  chevron: { alignSelf: 'center', marginTop: 10, paddingVertical: 4 },
  chevronText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  bottom: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FFFFFFF2',
    borderRadius: 24,
    padding: 10,
    elevation: 8,
  },
});
