import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, ToastAndroid, useWindowDimensions, View } from 'react-native';
import { Appbar, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconNestNative from '../../modules/icon-nest-native';
import { AssignApps } from '../components/AssignApps';
import { Button } from '../components/Controls';
import { EditorPanels, TabId } from '../components/EditorPanels';
import { NestPreview } from '../components/NestPreview';
import { colors } from '../theme';
import { Nest } from '../types';
import { useAppLabels } from '../useAppLabels';

export function NestEditor({
  nest,
  onChange,
  onDelete,
  onBack,
}: {
  nest: Nest;
  onChange: (n: Nest) => void;
  onDelete: () => void;
  onBack: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const labels = useAppLabels();
  const [tab, setTab] = useState<TabId>('icons');
  const [assigning, setAssigning] = useState(false);

  const w = Math.min(width - 32, 400);
  const h = Math.max(150, Math.min(w, (w * (nest.rows + 0.4)) / (nest.cols + 0.4)));

  const pin = async () => {
    try {
      const ok = await IconNestNative.pinWidget(nest.id);
      if (!ok) {
        Alert.alert('Add it yourself', 'Your launcher can’t add widgets from an app. Long-press your home screen, tap Widgets, and pick “Icon Nest”.');
      } else {
        ToastAndroid.show('Confirm in the popup to add the widget', ToastAndroid.SHORT);
      }
    } catch {
      Alert.alert('Could not add widget', 'Long-press your home screen, tap Widgets, and pick “Icon Nest”.');
    }
  };

  const liveEdit = async () => {
    try {
      const ids = await IconNestNative.getWidgetIdsForNest(nest.id);
      if (ids.length === 0) {
        Alert.alert('Add it to your home screen first', 'Place this nest as a widget, then you can edit it live right on your home screen.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Add to home screen', onPress: pin },
        ]);
        return;
      }
      await IconNestNative.openLiveEdit(ids[0]);
    } catch {
      Alert.alert('Could not open live edit', 'Long-press the widget on your home screen and tap Settings instead.');
    }
  };

  const confirmDelete = () =>
    Alert.alert('Delete this nest?', `“${nest.name}” will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Appbar.Header statusBarHeight={insets.top} style={{ backgroundColor: theme.colors.background }}>
        <Appbar.Action icon={() => <Text variant="titleLarge">←</Text>} onPress={onBack} accessibilityLabel="Back" />
        <Appbar.Content title={nest.name || 'Nest'} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.stage}>
          <NestPreview nest={nest} width={w} height={h} labels={labels} />
        </View>
        <Text variant="bodySmall" style={{ textAlign: 'center', marginTop: 10, color: theme.colors.outline }}>
          Live preview. Changes also update widgets on your home screen.
        </Text>

        <TextInput
          mode="outlined"
          label="Name"
          value={nest.name}
          onChangeText={(name) => onChange({ ...nest, name })}
          maxLength={30}
          style={{ marginTop: 16 }}
        />

        <Button title="Edit live on home screen" style={{ marginTop: 14 }} onPress={liveEdit} />
        <Button title="Assign apps" kind="secondary" style={{ marginTop: 8, marginBottom: 18 }} onPress={() => setAssigning(true)} />

        <EditorPanels nest={nest} onChange={onChange} tab={tab} onTab={setTab} />

        <View style={{ height: 28 }} />
        <Button title="Add to home screen" onPress={pin} />
        <Button title="Delete nest" kind="danger" style={{ marginTop: 4 }} onPress={confirmDelete} />
      </ScrollView>

      <AssignApps visible={assigning} nest={nest} onChange={onChange} onClose={() => setAssigning(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignSelf: 'center', backgroundColor: colors.stage, borderRadius: 28, overflow: 'hidden' },
});
