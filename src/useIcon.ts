import { useEffect, useState } from 'react';
import IconNestNative from '../modules/icon-nest-native';
import { IconShape } from './types';

const cache = new Map<string, string | null>();
const inflight = new Map<string, Promise<string | null>>();

function load(pkg: string, shape: IconShape, size: number): Promise<string | null> {
  const key = `${pkg}|${shape}|${size}`;
  if (cache.has(key)) return Promise.resolve(cache.get(key) ?? null);
  let p = inflight.get(key);
  if (!p) {
    p = IconNestNative.getIconBase64(pkg, size, shape)
      .then((b64) => (b64 ? `data:image/png;base64,${b64}` : null))
      .catch(() => null)
      .then((uri) => {
        cache.set(key, uri);
        inflight.delete(key);
        return uri;
      });
    inflight.set(key, p);
  }
  return p;
}

/** The icon of an installed app as an image URI, cut to the given shape. */
export function useIcon(pkg: string | null, shape: IconShape, size = 96): string | null {
  const key = pkg ? `${pkg}|${shape}|${size}` : '';
  const [uri, setUri] = useState<string | null>(pkg && cache.has(key) ? cache.get(key) ?? null : null);

  useEffect(() => {
    if (!pkg) {
      setUri(null);
      return;
    }
    let alive = true;
    load(pkg, shape, size).then((u) => alive && setUri(u));
    return () => {
      alive = false;
    };
  }, [pkg, shape, size]);

  return uri;
}
