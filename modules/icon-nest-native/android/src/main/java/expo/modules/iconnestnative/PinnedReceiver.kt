package expo.modules.iconnestnative

import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Receives the "widget was placed" callback so the new widget shows the nest it was pinned for. */
class PinnedReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val widgetId = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
    val nestId = intent.getStringExtra(EXTRA_NEST_ID)
    if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID || nestId == null) return
    NestStore.bindWidget(context, widgetId, nestId)
    NestWidgetProvider.update(context, AppWidgetManager.getInstance(context), widgetId)
  }

  companion object {
    const val EXTRA_NEST_ID = "expo.modules.iconnestnative.NEST_ID"
  }
}
