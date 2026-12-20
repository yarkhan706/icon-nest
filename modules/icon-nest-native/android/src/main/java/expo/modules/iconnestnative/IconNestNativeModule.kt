package expo.modules.iconnestnative

import android.app.Activity
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.os.Build
import android.os.Handler
import android.os.Looper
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
      NestStore.setPendingPin(context, nestId)
      // The launcher reports the new widget's id here, so it is tied to this nest even if it never opens settings.
      val callback = Intent(context, NestWidgetProvider::class.java)
        .setAction(NestWidgetProvider.ACTION_PINNED)
        .putExtra(NestWidgetProvider.EXTRA_NEST_ID, nestId)
      val mutable = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0
      val success = PendingIntent.getBroadcast(context, nestId.hashCode(), callback, PendingIntent.FLAG_UPDATE_CURRENT or mutable)
      manager.requestPinAppWidget(ComponentName(context, NestWidgetProvider::class.java), null, success)
    }

    // --- Widget settings screen (opened from the widget's long-press "Settings" or when adding one) ---

    // The widget id the current screen was opened for, or 0 when opened normally.
    AsyncFunction("getLaunchWidgetId") {
      appContext.currentActivity?.intent
        ?.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        ?.takeIf { it != AppWidgetManager.INVALID_APPWIDGET_ID } ?: 0
    }

    AsyncFunction("getWidgetNestId") { widgetId: Int ->
      NestStore.nestIdForWidget(context, widgetId)
    }

    AsyncFunction("consumePendingPin") {
      NestStore.consumePendingPin(context)
    }

    AsyncFunction("bindWidget") { widgetId: Int, nestId: String ->
      NestStore.bindWidget(context, widgetId, nestId)
      NestWidgetProvider.updateAll(context)
    }

    // Widgets currently on the home screen that show this nest.
    AsyncFunction("getWidgetIdsForNest") { nestId: String ->
      val manager = AppWidgetManager.getInstance(context)
      val live = manager.getAppWidgetIds(ComponentName(context, NestWidgetProvider::class.java)).toSet()
      NestStore.widgetIdsFor(context, nestId).filter { it in live }
    }

    // Opens the see-through settings screen over the home screen for a widget that is already placed.
    AsyncFunction("openLiveEdit") { widgetId: Int ->
      val activity = appContext.currentActivity ?: return@AsyncFunction false
      activity.runOnUiThread {
        val intent = Intent(AppWidgetManager.ACTION_APPWIDGET_CONFIGURE)
          .setClassName(activity.packageName, "com.iconnest.app.WidgetSettingsActivity")
          .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
          .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        activity.startActivity(intent)
        // Send this app behind the launcher so the home screen shows through the overlay.
        Handler(Looper.getMainLooper()).postDelayed({ activity.moveTaskToBack(true) }, 200)
      }
      true
    }

    // Closes the settings screen, telling the launcher whether to keep the widget.
    AsyncFunction("finishWidgetSettings") { widgetId: Int, ok: Boolean ->
      val activity = appContext.currentActivity ?: return@AsyncFunction
      activity.runOnUiThread {
        val result = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
        activity.setResult(if (ok) Activity.RESULT_OK else Activity.RESULT_CANCELED, result)
        activity.finish()
      }
      if (ok) NestWidgetProvider.updateAll(context)
    }
  }
}
