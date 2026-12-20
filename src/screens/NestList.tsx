import React, { useState } from 'react';
import { ChevronRight, Plus } from 'lucide-react-native';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NestPreview } from '../components/NestPreview';
import { ShapeTile } from '../components/ShapeTile';
import { Btn, Field, StepperPill } from '../components/ui';
import { PRESETS } from '../shapes';
import { colors } from '../theme';
import { MAX_SIZE, MIN_SIZE, Nest, PresetId } from '../types';
import { useAppLabels } from '../useAppLabels';

export function NestList({
  nests,
  onOpen,
  onCreate,
}: {
  nests: Nest[];
  onOpen: (id: string) => void;
  onCreate: (name: string, rows: number, cols: number, preset: PresetId) => Promise<void> | void;
}) {
  const insets = useSafeAreaInsets();
  const labels = useAppLabels();
  const [sheet, setSheet] = useState(false);
  const [name, setName] = useState('');
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(4);
  const [preset, setPreset] = useState<PresetId>('grid');
  const [busy, setBusy] = useState(false);

  const openSheet = () => {
    setName(`Nest ${nests.length + 1}`);
    setSheet(true);
  };
  const create = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onCreate(name.trim() || `Nest ${nests.length + 1}`, rows, cols, preset);
      setSheet(false);
    } finally {
      setBusy(false);
    }
  };

  const hero = nests[0];
  const rest = nests.slice(1);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 120 }}>
        <Text style={styles.title}>Icon Nest</Text>
        <Text style={styles.sub}>Design a cluster of app icons and put it on your home screen.</Text>

        {nests.length === 0 ? (
          <View style={styles.empty}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={styles.ghost} />
              ))}
            </View>
            <Text style={{ color: colors.cream, fontSize: 20, fontWeight: '600', marginTop: 26 }}>No nests yet</Text>
            <Text style={{ color: colors.muteDark, fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 8 }}>
              Pick a shape, choose rows and columns, and we fill it with your apps.
            </Text>
            <Btn title="New nest" icon={Plus} onPress={openSheet} tone="dark" style={{ marginTop: 24, alignSelf: 'stretch' }} />
          </View>
        ) : (
          <View>
            <Pressable onPress={() => onOpen(hero.id)} style={styles.hero}>
              <View style={styles.heroStage}>
                <NestPreview nest={hero} width={230} height={150} labels={labels} />
              </View>
              <Text style={{ color: colors.cream, fontSize: 18, fontWeight: '600', marginTop: 14 }}>{hero.name}</Text>
              <Text style={{ color: colors.muteDark, fontSize: 13, marginTop: 2 }}>
                {hero.rows} × {hero.cols} · tap to edit
              </Text>
            </Pressable>

            {rest.length > 0 && (
              <View style={styles.sheet}>
                {rest.map((n) => (
                  <Pressable key={n.id} onPress={() => onOpen(n.id)} style={styles.rowItem}>
                    <View style={styles.thumb}>
                      <NestPreview nest={n} width={64} height={64} labels={labels} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.ink, fontSize: 16, fontWeight: '600' }} numberOfLines={1}>
                        {n.name}
                      </Text>
                      <Text style={{ color: colors.muteLight, fontSize: 13, marginTop: 2 }}>
                        {n.rows} × {n.cols} · {n.apps.filter((a, i) => a && n.mask[i] !== false).length} apps
                      </Text>
                    </View>
                    <ChevronRight size={22} color={colors.muteLight} />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {nests.length > 0 && (
        <View style={[styles.fabWrap, { bottom: insets.bottom + 20 }]}>
          <Btn title="New nest" icon={Plus} onPress={openSheet} tone="dark" style={{ paddingHorizontal: 34 }} />
        </View>
      )}

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable style={styles.scrim} onPress={() => setSheet(false)}>
          <Pressable onPress={() => {}} style={[styles.newSheet, { paddingBottom: insets.bottom + 20 }]}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={{ color: colors.ink, fontSize: 22, fontWeight: '700' }}>New nest</Text>
              <View style={{ marginTop: 16 }}>
                <Field label="Name" value={name} onChangeText={setName} maxLength={30} />
              </View>
              <Text style={styles.cap}>Shape</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {PRESETS.map((p) => (
                  <ShapeTile key={p.id} id={p.id} label={p.label} selected={preset === p.id} onPress={() => setPreset(p.id)} />
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
                <StepperPill label="Rows" value={rows} min={MIN_SIZE} max={MAX_SIZE} onChange={setRows} />
                <StepperPill label="Columns" value={cols} min={MIN_SIZE} max={MAX_SIZE} onChange={setCols} />
              </View>
              <Btn title={busy ? 'Creating…' : 'Create nest'} onPress={create} style={{ marginTop: 22 }} />
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.cream, fontSize: 34, fontWeight: '700', marginTop: 14 },
  sub: { color: colors.muteDark, fontSize: 15, lineHeight: 22, marginTop: 6, marginBottom: 22 },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 32, padding: 28, paddingTop: 34 },
  ghost: { width: 64, height: 64, borderRadius: 20, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.borderDark },
  hero: { backgroundColor: colors.surface, borderRadius: 32, padding: 18, alignItems: 'center' },
  heroStage: { width: '100%', backgroundColor: colors.wall, borderRadius: 24, alignItems: 'center', paddingVertical: 14, overflow: 'hidden' },
  sheet: { backgroundColor: colors.cream, borderRadius: 32, padding: 10, marginTop: 16 },
  rowItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: 22 },
  thumb: { width: 64, height: 64, borderRadius: 18, backgroundColor: colors.wall, overflow: 'hidden' },
  fabWrap: { position: 'absolute', alignSelf: 'center' },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  newSheet: { maxHeight: '88%', backgroundColor: colors.cream, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 22 },
  cap: { color: colors.muteLight, fontSize: 11.5, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginTop: 20, marginBottom: 10 },
});
