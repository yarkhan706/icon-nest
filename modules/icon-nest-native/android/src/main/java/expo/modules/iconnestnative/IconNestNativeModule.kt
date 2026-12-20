package expo.modules.iconnestnative

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.os.Build
import android.util.Base64
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream

class IconNestNativeModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("IconNestNative")

    // Every app that has a launcher icon, sorted by name.
    AsyncFunction("getInstalledApps") {
      val pm = context.packageManager
      val query = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
      pm.queryIntentActivities(query, 0)
        .map { mapOf("packageName" to it.activityInfo.packageName, "label" to it.loadLabel(pm).toString()) }
        .distinctBy { it["packageName"] }
        .sortedBy { it["label"]?.lowercase() }
    }

    // Base64 PNG of an app icon cut to a shape: original | circle | rounded | square.
    AsyncFunction("getIconBase64") { packageName: String, size: Int, shape: String ->
      val bitmap = IconRenderer.render(context, packageName, size, shape) ?: return@AsyncFunction null
      val out = ByteArrayOutputStream()
      bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
      Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
    }

    AsyncFunction("getConfig") {
      NestStore.readConfig(context)
    }

    // Stores the designs and refreshes every widget already on the home screen.
    AsyncFunction("saveConfig") { json: String ->
      NestStore.writeConfig(context, json)
      NestWidgetProvider.updateAll(context)
    }

    // Asks the launcher to place a widget that shows the given nest.
    AsyncFunction("pinWidget") { nestId: String ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return@AsyncFunction false
      val manager = AppWidgetManager.getInstance(context)
      if (!manager.isRequestPinAppWidgetSupported) return@AsyncFunction false

      val callback = Intent(context, PinnedReceiver::class.java)
        .putExtra(PinnedReceiver.EXTRA_NEST_ID, nestId)
      val flags = PendingIntent.FLAG_UPDATE_CURRENT or
        (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0)
      val pending = PendingIntent.getBroadcast(context, nestId.hashCode(), callback, flags)
      manager.requestPinAppWidget(ComponentName(context, NestWidgetProvider::class.java), null, pending)
    }
  }
}
