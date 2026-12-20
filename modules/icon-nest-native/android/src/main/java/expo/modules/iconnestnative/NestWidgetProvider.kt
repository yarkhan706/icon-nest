package expo.modules.iconnestnative

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.os.Bundle

class NestWidgetProvider : AppWidgetProvider() {

  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    for (id in appWidgetIds) update(context, appWidgetManager, id)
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
