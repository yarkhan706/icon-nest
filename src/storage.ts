import IconNestNative from '../modules/icon-nest-native';
import { maskFor } from './shapes';
import { Config, Nest } from './types';

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function createNest(name: string): Nest {
  return {
    id: newId(),
    name,
    rows: 2,
    cols: 2,
    container: 'circle',
    iconShape: 'circle',
    bgColor: '#1C1C1E',
    bgOpacity: 85,
    gap: 4,
    preset: 'grid',
    mask: maskFor('grid', 2, 2),
    apps: [null, null, null, null],
  };
}

export async function loadConfig(): Promise<Config> {
  try {
    const parsed = JSON.parse(await IconNestNative.getConfig());
    if (parsed && Array.isArray(parsed.nests)) return { version: 1, nests: parsed.nests };
  } catch {
    // fall through to an empty config
  }
  return { version: 1, nests: [] };
}

export async function saveConfig(config: Config): Promise<void> {
  await IconNestNative.saveConfig(JSON.stringify(config));
}
