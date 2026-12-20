package expo.modules.iconnestnative

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle

class NestWidgetProvider : AppWidgetProvider() {

  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action == ACTION_PINNED) {
      val widgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
      val nestId = intent.getStringExtra(EXTRA_NEST_ID)
      if (widgetId != AppWidgetManager.INVALID_APPWIDGET_ID && nestId != null) {
        NestStore.consumePendingPin(context)
        NestStore.bindWidget(context, widgetId, nestId)
        update(context, AppWidgetManager.getInstance(context), widgetId)
      }
      return
    }
    super.onReceive(context, intent)
  }

  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    for (id in appWidgetIds) {
      // A widget that was just placed with "Add to home screen" belongs to the nest that was chosen.
      if (NestStore.nestIdForWidget(context, id) == null) {
        NestStore.consumePendingPin(context)?.let { NestStore.bindWidget(context, id, it) }
      }
      update(context, appWidgetManager, id)
    }
  }

  override fun onAppWidgetOptionsChanged(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: Int,
    newOptions: Bundle
  ) {
    update(context, appWidgetManager, appWidgetId)
  }

  override fun onDeleted(context: Context, appWidgetIds: IntArray) {
    for (id in appWidgetIds) NestStore.unbindWidget(context, id)
  }

  companion object {
    const val ACTION_PINNED = "expo.modules.iconnestnative.WIDGET_PINNED"
    const val EXTRA_NEST_ID = "nestId"

    fun update(context: Context, manager: AppWidgetManager, widgetId: Int) {
      try {
        manager.updateAppWidget(widgetId, NestRenderer.render(context, manager, widgetId))
      } catch (e: Exception) {
        android.util.Log.e("IconNest", "Could not render widget $widgetId", e)
      }
    }

    /** Re-renders every placed widget (call after the config changed). */
    fun updateAll(context: Context) {
      val manager = AppWidgetManager.getInstance(context)
      val ids = manager.getAppWidgetIds(ComponentName(context, NestWidgetProvider::class.java))
      for (id in ids) update(context, manager, id)
    }
  }
}
