import { useEffect, useState } from 'react';
import IconNestNative from '../modules/icon-nest-native';

let cache: Record<string, string> | null = null;
let loading: Promise<Record<string, string>> | null = null;

export function loadAppLabels(): Promise<Record<string, string>> {
  if (cache) return Promise.resolve(cache);
  if (!loading) {
    loading = IconNestNative.getInstalledApps()
      .then((apps) => {
        cache = Object.fromEntries(apps.map((a) => [a.packageName, a.label]));
        return cache;
      })
      .catch(() => ({}));
  }
  return loading;
}

/** package name -> app name, used for the label preview. */
export function useAppLabels(): Record<string, string> {
  const [labels, setLabels] = useState<Record<string, string>>(cache ?? {});
  useEffect(() => {
    let alive = true;
    loadAppLabels().then((l) => alive && setLabels(l));
    return () => {
      alive = false;
    };
  }, []);
  return labels;
}
