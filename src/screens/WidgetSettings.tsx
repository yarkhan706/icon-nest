import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button as PaperButton, Surface, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AssignApps } from '../components/AssignApps';
import { Button } from '../components/Controls';
import { EditorPanels, TabId } from '../components/EditorPanels';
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
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabId>('icons');
  const [collapsed, setCollapsed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [assigning, setAssigning] = useState(false);

  return (
    <View style={styles.root} pointerEvents="box-none">
      {!hidden && (
        <Surface elevation={3} style={[styles.top, { marginTop: insets.top + 8, backgroundColor: theme.colors.surface }]}>
          <View style={styles.topHeader}>
            <Text variant="titleMedium" style={{ flex: 1 }} numberOfLines={1}>
              {nest.name}
            </Text>
            <PaperButton mode="text" compact onPress={() => setHidden(true)}>
              Hide
            </PaperButton>
          </View>
          {!collapsed && <EditorPanels nest={nest} onChange={onChange} tab={tab} onTab={setTab} />}
          <PaperButton mode="text" compact onPress={() => setCollapsed((c) => !c)} style={{ alignSelf: 'center', marginTop: 6 }}>
            {collapsed ? 'Show settings' : 'Collapse'}
          </PaperButton>
        </Surface>
      )}

      <View style={{ flex: 1 }} pointerEvents="none" />

      <Surface elevation={3} style={[styles.bottom, { marginBottom: insets.bottom + 12, backgroundColor: theme.colors.surface }]}>
        {hidden ? (
          <Button title="Show settings" onPress={() => setHidden(false)} style={{ flex: 1 }} />
        ) : (
          <>
            <Button title="Assign apps" kind="secondary" style={{ flex: 1.3 }} onPress={() => setAssigning(true)} />
            <Button title="Cancel" kind="secondary" style={{ flex: 1 }} onPress={onCancel} />
            <Button title="Save" style={{ flex: 1 }} onPress={onSave} />
          </>
        )}
      </Surface>

      <AssignApps visible={assigning} nest={nest} onChange={onChange} onClose={() => setAssigning(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent', paddingHorizontal: 12 },
  top: { borderRadius: 28, padding: 14 },
  topHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  bottom: { flexDirection: 'row', gap: 8, borderRadius: 28, padding: 10 },
});
