/**
 * Adds a second, see-through activity ("WidgetSettingsActivity") to the Android app.
 *
 * The home screen widget points at it as its configuration screen, which gives us:
 *  - the editor that appears when you add the widget, and
 *  - "Settings" in the widget's long-press menu,
 * both drawn over your real home screen so edits show live on the widget.
 *
 * It runs the same React Native app as MainActivity (the JS checks which widget it was opened for).
 */
const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withAndroidStyles,
  withDangerousMod,
  AndroidConfig,
} = require('expo/config-plugins');

const ACTIVITY = 'WidgetSettingsActivity';
const THEME = 'Theme.WidgetSettings';

function withActivityClass(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const pkg = AndroidConfig.Package.getPackage(cfg);
      const dir = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/java', ...pkg.split('.'));
      const main = path.join(dir, 'MainActivity.kt');
      if (!fs.existsSync(main)) throw new Error(`withWidgetSettings: ${main} not found`);
      let src = fs.readFileSync(main, 'utf8');
      if (!/class MainActivity\b/.test(src) || !/setTheme\(R\.style\.AppTheme\)/.test(src)) {
        throw new Error('withWidgetSettings: MainActivity.kt has an unexpected shape; update the plugin.');
      }
      src = src
        .replace(/class MainActivity\b/, `class ${ACTIVITY}`)
        .replace(/setTheme\(R\.style\.AppTheme\)/, `setTheme(R.style.${THEME.replace(/\./g, '_')})`);
      // When another app is opened from the widget (or Home is pressed) the overlay must close,
      // otherwise coming back leaves an empty see-through screen behind. Edits are already saved live.
      const closeOnStop = `
  override fun onStop() {
    super.onStop()
    if (!isFinishing) {
      val id = intent?.getIntExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, 0) ?: 0
      setResult(RESULT_OK, android.content.Intent().putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, id))
      finish()
    }
  }
`;
      const end = src.lastIndexOf('}');
      src = src.slice(0, end) + closeOnStop + src.slice(end);
      fs.writeFileSync(path.join(dir, `${ACTIVITY}.kt`), src);
      return cfg;
    },
  ]);
}

function withStyles(config) {
  return withAndroidStyles(config, (cfg) => {
    const styles = cfg.modResults.resources.style ?? [];
    if (!styles.some((s) => s.$.name === THEME)) {
      styles.push({
        $: { name: THEME, parent: 'AppTheme' },
        item: [
          { $: { name: 'android:windowIsTranslucent' }, _: 'true' },
          { $: { name: 'android:windowBackground' }, _: '@android:color/transparent' },
          { $: { name: 'android:colorBackgroundCacheHint' }, _: '@null' },
          { $: { name: 'android:windowNoTitle' }, _: 'true' },
          { $: { name: 'android:backgroundDimEnabled' }, _: 'false' },
          { $: { name: 'android:statusBarColor' }, _: '@android:color/transparent' },
          { $: { name: 'android:navigationBarColor' }, _: '@android:color/transparent' },
        ],
      });
    }
    cfg.modResults.resources.style = styles;
    return cfg;
  });
}

function withManifest(config) {
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application[0];
    app.activity = app.activity ?? [];
    if (!app.activity.some((a) => a.$['android:name'] === `.${ACTIVITY}`)) {
      app.activity.push({
        $: {
          'android:name': `.${ACTIVITY}`,
          'android:exported': 'true',
          'android:theme': `@style/${THEME}`,
          'android:label': 'Widget settings',
          'android:configChanges': 'keyboard|keyboardHidden|orientation|screenSize|screenLayout|uiMode',
          'android:windowSoftInputMode': 'adjustResize',
          'android:excludeFromRecents': 'true',
          'android:taskAffinity': '',
        },
        'intent-filter': [{ action: [{ $: { 'android:name': 'android.appwidget.action.APPWIDGET_CONFIGURE' } }] }],
      });
    }
    return cfg;
  });
}

module.exports = (config) => withManifest(withStyles(withActivityClass(config)));
