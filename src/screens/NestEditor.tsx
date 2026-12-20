import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, ToastAndroid, useWindowDimensions, View } from 'react-native';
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

  const confirmDelete = () =>
    Alert.alert('Delete this nest?', `“${nest.name}” will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={14}>
          <Text style={styles.back}>←</Text>
        </Pressable>
        <TextInput
          value={nest.name}
          onChangeText={(name) => onChange({ ...nest, name })}
          style={styles.name}
          placeholder="Name"
          placeholderTextColor={colors.muted}
          maxLength={30}
        />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.stage}>
          <NestPreview nest={nest} width={w} height={h} labels={labels} />
        </View>
        <Text style={styles.hint}>Live preview. Changes also update widgets on your home screen.</Text>

        <Button title="Assign apps" kind="secondary" style={{ marginTop: 14, marginBottom: 18 }} onPress={() => setAssigning(true)} />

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
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 10 },
  back: { color: colors.text, fontSize: 26 },
  name: { flex: 1, color: colors.text, fontSize: 20, fontWeight: '700', padding: 0 },
  stage: { alignSelf: 'center', backgroundColor: '#8E8E98', borderRadius: 22, overflow: 'hidden' },
  hint: { color: colors.muted, textAlign: 'center', marginTop: 10, fontSize: 12 },
});
