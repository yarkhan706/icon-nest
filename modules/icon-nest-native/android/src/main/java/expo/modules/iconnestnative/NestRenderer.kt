package expo.modules.iconnestnative

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.os.Build
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Turns one nest design into the RemoteViews shown by a home screen widget.
 * The layout maths is mirrored in src/shapes.ts (computeLayout) so the in-app preview matches.
 */
object NestRenderer {
  private const val DEFAULT_DP = 110f
  private const val MAX_BG_PX = 512f

  private fun parseColor(value: String, fallback: Int): Int = try {
    Color.parseColor(value)
  } catch (e: IllegalArgumentException) {
    fallback
  }

  fun render(context: Context, manager: AppWidgetManager, widgetId: Int): RemoteViews {
    val rv = RemoteViews(context.packageName, R.layout.iconnest_widget)
    rv.removeAllViews(R.id.iconnest_grid)

    val nest = NestStore.nestForWidget(context, widgetId)
    if (nest == null) {
      showEmptyState(context, rv)
      return rv
    }

    val rows = nest.optInt("rows", 3).coerceIn(1, 8)
    val cols = nest.optInt("cols", 3).coerceIn(1, 8)
    val container = nest.optString("container", "rounded")
    val iconShape = nest.optString("iconShape", "circle")
    val gapX = nest.optDouble("gapX", 6.0).toFloat().coerceIn(0f, 60f)
    val gapY = nest.optDouble("gapY", 6.0).toFloat().coerceIn(0f, 60f)
    val padX = nest.optDouble("padX", 8.0).toFloat().coerceIn(0f, 80f)
    val padY = nest.optDouble("padY", 8.0).toFloat().coerceIn(0f, 80f)
    val iconScale = (nest.optInt("iconScale", 100).coerceIn(30, 100)) / 100f
    val showLabels = nest.optBoolean("showLabels", false)
    val labelSize = nest.optDouble("labelSize", 11.0).toFloat().coerceIn(7f, 20f)
    val labelColor = parseColor(nest.optString("labelColor", "#FFFFFF"), Color.WHITE)

    // --- Widget size in dp (the launcher reports it per orientation).
    val options = manager.getAppWidgetOptions(widgetId)
    val density = context.resources.displayMetrics.density
    val landscape = context.resources.configuration.orientation == Configuration.ORIENTATION_LANDSCAPE
    var w = options.getInt(
      if (landscape) AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH else AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0
    ).toFloat()
    var h = options.getInt(
      if (landscape) AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT else AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0
    ).toFloat()
    if (w <= 0f) w = DEFAULT_DP
    if (h <= 0f) h = DEFAULT_DP

    // --- Content box inside the padding (everything below is in dp).
    var contentW = max(1f, w - 2 * padX)
    var contentH = max(1f, h - 2 * padY)
    if (container == "circle") {
      val limit = min(w, h) * 0.45f
      val half = hypot(contentW, contentH) / 2f
      val s = min(1f, limit / half)
      contentW *= s
      contentH *= s
    }
    val cellW = contentW / cols
    val cellH = contentH / rows
    val areaW = max(1f, cellW - gapX)
    val areaH = max(1f, cellH - gapY)
    val labelH = if (showLabels) labelSize * 1.4f else 0f
    val imgH = max(1f, areaH - labelH)
    val avail = min(areaW, imgH)
    val iconSide = avail * iconScale
    val iconInset = ((avail * (1f - iconScale)) / 2f * density).roundToInt()

    // --- Container background.
    if (container == "none") {
      rv.setViewVisibility(R.id.iconnest_bg, View.GONE)
    } else {
      rv.setImageViewBitmap(R.id.iconnest_bg, backgroundBitmap(nest, container, w, h))
      rv.setViewVisibility(R.id.iconnest_bg, View.VISIBLE)
    }

    // --- Centre the grid.
    val gridPadX = (max(0f, (w - contentW) / 2f) * density).roundToInt()
    val gridPadY = (max(0f, (h - contentH) / 2f) * density).roundToInt()
    rv.setViewPadding(R.id.iconnest_grid, gridPadX, gridPadY, gridPadX, gridPadY)

    // --- Icons.
    val cellPadX = (gapX / 2f * density).roundToInt()
    val cellPadY = (gapY / 2f * density).roundToInt()
    val bitmapPx = (iconSide * density).roundToInt().coerceIn(48, if (rows * cols > 25) 96 else 144)
    val mask = nest.optJSONArray("mask")
    val apps = nest.optJSONArray("apps")
    val bitmaps = HashMap<String, Bitmap?>()

    for (r in 0 until rows) {
      val rowViews = RemoteViews(context.packageName, R.layout.iconnest_row)
      for (c in 0 until cols) {
        val index = r * cols + c
        val cellViews = RemoteViews(context.packageName, R.layout.iconnest_cell)
        cellViews.setViewPadding(R.id.iconnest_cell, cellPadX, cellPadY, cellPadX, cellPadY)
        cellViews.setViewPadding(R.id.iconnest_icon, iconInset, iconInset, iconInset, iconInset)

        val active = mask == null || index >= mask.length() || mask.optBoolean(index, true)
        val pkg = if (apps != null && index < apps.length() && !apps.isNull(index)) apps.optString(index) else null

        if (!active) {
          cellViews.setViewVisibility(R.id.iconnest_icon, View.INVISIBLE)
        } else if (!pkg.isNullOrEmpty()) {
          val launch = IconRenderer.launchIntent(context, pkg)
          val bitmap = if (launch != null) bitmaps.getOrPut(pkg) { IconRenderer.render(context, pkg, bitmapPx, iconShape) } else null
          if (launch != null && bitmap != null) {
            cellViews.setImageViewBitmap(R.id.iconnest_icon, bitmap)
            val label = appLabel(context, pkg)
            cellViews.setContentDescription(R.id.iconnest_icon, label)
            if (showLabels) {
              cellViews.setTextViewText(R.id.iconnest_label, label)
              cellViews.setTextColor(R.id.iconnest_label, labelColor)
              cellViews.setTextViewTextSize(R.id.iconnest_label, TypedValue.COMPLEX_UNIT_DIP, labelSize)
              cellViews.setViewVisibility(R.id.iconnest_label, View.VISIBLE)
            }
            cellViews.setOnClickPendingIntent(R.id.iconnest_cell, launchThroughProxy(context, pkg, 31 * pkg.hashCode() + widgetId))
          } else {
            cellViews.setViewVisibility(R.id.iconnest_icon, View.INVISIBLE)
          }
        } else {
          // Spot with no app yet: show a "+" that opens Icon Nest.
          cellViews.setImageViewBitmap(R.id.iconnest_icon, IconRenderer.placeholder(bitmapPx, iconShape))
          cellViews.setOnClickPendingIntent(R.id.iconnest_cell, launchThroughProxy(context, context.packageName, 7))
        }
        rowViews.addView(R.id.iconnest_row, cellViews)
      }
      rv.addView(R.id.iconnest_grid, rowViews)
    }
    return rv
  }

  private fun showEmptyState(context: Context, rv: RemoteViews) {
    rv.setViewVisibility(R.id.iconnest_bg, View.GONE)
    rv.setViewVisibility(R.id.iconnest_empty, View.VISIBLE)
    rv.setOnClickPendingIntent(android.R.id.background, launchThroughProxy(context, context.packageName, 0))
  }

  /** Background shape in a widget-sized box (a circle is the largest circle that fits). */
  private fun backgroundBitmap(nest: JSONObject, container: String, wDp: Float, hDp: Float): Bitmap {
    val boxW: Float
    val boxH: Float
    if (container == "circle") {
      boxW = min(wDp, hDp)
      boxH = boxW
    } else {
      boxW = wDp
      boxH = hDp
    }
    val scale = min(1f, MAX_BG_PX / max(boxW, boxH))
    val bw = max(1, (boxW * scale).roundToInt())
    val bh = max(1, (boxH * scale).roundToInt())
    val bitmap = Bitmap.createBitmap(bw, bh, Bitmap.Config.ARGB_8888)

    val rgb = parseColor(nest.optString("bgColor", "#FFFFFF"), Color.WHITE) and 0xFFFFFF
    val alpha = nest.optInt("bgOpacity", 25).coerceIn(0, 100) * 255 / 100
    val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    paint.color = (alpha shl 24) or rgb

    IconRenderer.shapePath(container, bw.toFloat(), bh.toFloat())?.let {
      Canvas(bitmap).drawPath(it, paint)
    }
    return bitmap
  }

  private fun appLabel(context: Context, pkg: String): String = try {
    val pm = context.packageManager
    pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString()
  } catch (e: Exception) {
    pkg
  }

  /**
   * Opens an app through LaunchProxyActivity instead of directly.
   *
   * The launcher tags whatever a widget tap starts with the whole widget ("launch cookie"),
   * and when that app is closed later it shrinks back into the widget, showing as a dark box.
   * The tag lands on the short-lived proxy, so the real app's task never carries it.
   */
  private fun launchThroughProxy(context: Context, pkg: String, requestCode: Int): PendingIntent {
    val proxy = Intent(context, LaunchProxyActivity::class.java)
      .setData(Uri.parse("iconnest://launch/$pkg"))
      .putExtra(LaunchProxyActivity.EXTRA_PACKAGE, pkg)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION)
    return PendingIntent.getActivity(context, requestCode, proxy, PendingIntent.FLAG_UPDATE_CURRENT or immutableFlag())
  }

  private fun immutableFlag(): Int =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
}
