import IconNestNative from '../modules/icon-nest-native';
import { applyPreset, maskFor } from './shapes';
import { Config, Nest, PresetId } from './types';

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function createNest(name: string, rows = 2, cols = 4): Nest {
  return {
    id: newId(),
    name,
    rows,
    cols,
    container: 'rounded',
    iconShape: 'original',
    bgColor: '#1C1B1F',
    bgOpacity: 50,
    gapX: 6,
    gapY: 6,
    padX: 10,
    padY: 10,
    iconScale: 100,
    showLabels: false,
    labelSize: 11,
    labelColor: '#FFFFFF',
    preset: 'grid',
    mask: maskFor('grid', rows, cols),
    apps: Array(rows * cols).fill(null),
  };
}

/** Fills in anything missing, so nests saved by an older version still open. */
export function normalizeNest(raw: any): Nest {
  const base = createNest(raw?.name ?? 'Nest', raw?.rows ?? 3, raw?.cols ?? 3);
  const legacyGap = typeof raw?.gap === 'number' ? raw.gap : undefined;
  const nest: Nest = {
    ...base,
    ...raw,
    gapX: raw?.gapX ?? legacyGap ?? base.gapX,
    gapY: raw?.gapY ?? legacyGap ?? base.gapY,
  };
  const n = nest.rows * nest.cols;
  nest.mask = Array.from({ length: n }, (_, i) => nest.mask?.[i] ?? true);
  nest.apps = Array.from({ length: n }, (_, i) => nest.apps?.[i] ?? null);
  return nest;
}

export async function loadConfig(): Promise<Config> {
  try {
    const parsed = JSON.parse(await IconNestNative.getConfig());
    if (parsed && Array.isArray(parsed.nests)) return { version: 1, nests: parsed.nests.map(normalizeNest) };
  } catch {
    // fall through to an empty config
  }
  return { version: 1, nests: [] };
}

export async function saveConfig(config: Config): Promise<void> {
  await IconNestNative.saveConfig(JSON.stringify(config));
}

const PREFERRED = [
  'com.google.android.dialer',
  'com.android.dialer',
  'com.samsung.android.dialer',
  'com.google.android.apps.messaging',
  'com.android.chrome',
  'com.google.android.GoogleCamera',
  'com.android.camera',
  'com.google.android.apps.photos',
  'com.google.android.gm',
  'com.google.android.youtube',
  'com.whatsapp',
  'com.instagram.android',
  'com.google.android.apps.maps',
  'com.google.android.calendar',
  'com.google.android.deskclock',
  'com.android.settings',
];

/** Common apps first, then whatever else is installed, so a new nest is never empty. */
export async function pickDefaultApps(count: number): Promise<string[]> {
  const apps = await IconNestNative.getInstalledApps();
  const installed = new Set(apps.map((a) => a.packageName));
  const chosen = PREFERRED.filter((p) => installed.has(p));
  for (const a of apps) {
    if (chosen.length >= count) break;
    if (a.packageName !== 'com.iconnest.app' && !chosen.includes(a.packageName)) chosen.push(a.packageName);
  }
  return chosen.slice(0, count);
}

/** A new nest in the chosen shape, already filled with real apps and their default icons. */
export async function createNestWithApps(name: string, rows = 2, cols = 4, preset: PresetId = 'grid'): Promise<Nest> {
  let nest = createNest(name, rows, cols);
  if (preset !== 'grid') nest = applyPreset(nest, preset);
  try {
    const active = nest.mask.filter(Boolean).length;
    const picked = await pickDefaultApps(active);
    let k = 0;
    nest.apps = nest.apps.map((_, i) => (nest.mask[i] ? picked[k++] ?? null : null));
  } catch {
    // leave the spots empty if the app list can't be read
  }
  return nest;
}
