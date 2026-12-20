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

  /** The widget this screen was opened to configure, or 0 when opened normally. */
  getLaunchWidgetId(): Promise<number>;
  getWidgetNestId(widgetId: number): Promise<string | null>;
  /** The nest chosen with "Add to home screen", if that was requested moments ago. */
  consumePendingPin(): Promise<string | null>;
  bindWidget(widgetId: number, nestId: string): Promise<void>;
  /** Placed widgets that show this nest. */
  getWidgetIdsForNest(nestId: string): Promise<number[]>;
  /** Opens the see-through settings over the home screen for a placed widget. */
  openLiveEdit(widgetId: number): Promise<boolean>;
  /** Closes the widget settings screen. ok=false makes the launcher discard a widget being added. */
  finishWidgetSettings(widgetId: number, ok: boolean): Promise<void>;
}

export default requireNativeModule<IconNestNativeModule>('IconNestNative');
