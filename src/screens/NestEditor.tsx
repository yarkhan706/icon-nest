import React, { useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, StyleSheet, Text, ToastAndroid, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconNestNative from '../../modules/icon-nest-native';
import { AssignApps } from '../components/AssignApps';
import { EditorPanels, TabId } from '../components/EditorPanels';
import { NestPreview } from '../components/NestPreview';
import { Btn, Dialog } from '../components/ui';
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
  const [needWidget, setNeedWidget] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const w = Math.min(width - 32, 400);
  const h = Math.max(140, Math.min(220, (w * (nest.rows + 0.4)) / (nest.cols + 0.4)));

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
        setNeedWidget(true);
        return;
      }
      await IconNestNative.openLiveEdit(ids[0]);
    } catch {
      Alert.alert('Could not open live edit', 'Long-press the widget on your home screen and tap Settings instead.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.bar, { paddingTop: insets.top, height: 60 + insets.top }]}>
        <Pressable onPress={onBack} accessibilityLabel="Back" style={styles.iconBtn}>
          <ArrowLeft size={24} color={colors.cream} />
        </Pressable>
        <Text style={{ flex: 1, color: colors.cream, fontSize: 20, fontWeight: '600' }} numberOfLines={1}>
          {nest.name || 'Nest'}
        </Text>
        <Pressable onPress={liveEdit} style={styles.live}>
          <View style={styles.dot} />
          <Text style={{ color: colors.ink, fontSize: 13.5, fontWeight: '700' }}>Live</Text>
        </Pressable>
        <Pressable onPress={() => setDeleting(true)} accessibilityLabel="Delete nest" style={styles.iconBtn}>
          <Trash2 size={22} color={colors.muteDark} />
        </Pressable>
      </View>

      <View style={[styles.stage, { height: h + 36 }]}>
        <NestPreview nest={nest} width={w} height={h} labels={labels} />
      </View>

      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 12 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <EditorPanels nest={nest} onChange={onChange} tab={tab} onTab={setTab} />
        </ScrollView>
        <View style={[styles.actions, { paddingBottom: insets.bottom + 14 }]}>
          <Btn title="Assign apps" kind="tonal" style={{ flex: 1 }} onPress={() => setAssigning(true)} />
          <Btn title="Add to home" style={{ flex: 1 }} onPress={pin} />
        </View>
      </View>

      <AssignApps visible={assigning} nest={nest} onChange={onChange} onClose={() => setAssigning(false)} />

      <Dialog
        visible={needWidget}
        title="Add it to your home screen first"
        body="Place this nest as a widget, then you can edit it live right on your home screen."
        onClose={() => setNeedWidget(false)}
        actions={[
          { label: 'Not now', onPress: () => setNeedWidget(false) },
          {
            label: 'Add to home screen',
            kind: 'primary',
            onPress: () => {
              setNeedWidget(false);
              pin();
            },
          },
        ]}
      />
      <Dialog
        visible={deleting}
        title="Delete this nest?"
        body={`“${nest.name}” will be removed.`}
        onClose={() => setDeleting(false)}
        actions={[
          { label: 'Cancel', onPress: () => setDeleting(false) },
          {
            label: 'Delete',
            kind: 'danger',
            onPress: () => {
              setDeleting(false);
              onDelete();
            },
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, gap: 4 },
  iconBtn: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  live: { height: 36, borderRadius: 18, paddingHorizontal: 14, backgroundColor: colors.cream, flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.terra },
  stage: { marginHorizontal: 12, borderRadius: 28, backgroundColor: colors.wall, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  sheet: { flex: 1, marginTop: 12, backgroundColor: colors.cream, borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' },
  actions: { flexDirection: 'row', gap: 12, paddingHorizontal: 18, paddingTop: 10, backgroundColor: colors.cream },
});
