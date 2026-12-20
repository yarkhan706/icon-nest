import { requireNativeModule } from 'expo';

export type InstalledApp = { packageName: string; label: string };
export type NativeIconShape = 'original' | 'circle' | 'rounded' | 'square';

interface IconNestNativeModule {
  /** Every app with a launcher icon, sorted by name. */
  getInstalledApps(): Promise<InstalledApp[]>;
  /** Base64 PNG of an app icon, cut to a shape. Null if the app is gone. */
  getIconBase64(packageName: string, size: number, shape: NativeIconShape): Promise<string | null>;
  /** The saved designs, as the JSON string written by saveConfig. */
  getConfig(): Promise<string>;
  /** Saves the designs and refreshes widgets that are already on the home screen. */
  saveConfig(json: string): Promise<void>;
  /** Asks the launcher to add a widget for this nest. Resolves false if unsupported. */
  pinWidget(nestId: string): Promise<boolean>;
}

export default requireNativeModule<IconNestNativeModule>('IconNestNative');
