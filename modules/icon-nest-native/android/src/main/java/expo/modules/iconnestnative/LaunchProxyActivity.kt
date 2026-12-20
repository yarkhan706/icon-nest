package expo.modules.iconnestnative

import android.app.Activity
import android.os.Bundle

/**
 * Invisible screen that a widget tap opens; it starts the chosen app and closes at once.
 * Launching through it stops the launcher from shrinking the closed app's black window
 * onto the whole widget when you come back.
 */
class LaunchProxyActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val pkg = intent?.getStringExtra(EXTRA_PACKAGE)
    if (pkg != null) {
      IconRenderer.launchIntent(this, pkg)?.let {
        try {
          startActivity(it)
        } catch (e: Exception) {
          android.util.Log.e("IconNest", "Could not open $pkg", e)
        }
      }
    }
    finish()
    overridePendingTransition(0, 0)
  }

  companion object {
    const val EXTRA_PACKAGE = "iconnest.package"
  }
}
