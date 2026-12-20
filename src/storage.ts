import IconNestNative from '../modules/icon-nest-native';
import { maskFor } from './shapes';
import { Config, Nest } from './types';

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function createNest(name: string, rows = 3, cols = 3): Nest {
  return {
    id: newId(),
    name,
    rows,
    cols,
    container: 'rounded',
    iconShape: 'circle',
    bgColor: '#FFFFFF',
    bgOpacity: 25,
    gapX: 6,
    gapY: 6,
    padX: 8,
    padY: 8,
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
