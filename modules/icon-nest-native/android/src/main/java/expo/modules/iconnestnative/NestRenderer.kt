package expo.modules.iconnestnative

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.os.Build
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/** Turns one nest design into the RemoteViews shown by a home screen widget. */
object NestRenderer {
  private const val DEFAULT_DP = 110f
  private const val MAX_BG_PX = 512f

  fun render(context: Context, manager: AppWidgetManager, widgetId: Int): RemoteViews {
    val rv = RemoteViews(context.packageName, R.layout.iconnest_widget)
    rv.removeAllViews(R.id.iconnest_grid)

    val nest = NestStore.nestForWidget(context, widgetId)
    if (nest == null) {
      showEmptyState(context, rv)
      return rv
    }

    val rows = nest.optInt("rows", 2).coerceIn(1, 6)
    val cols = nest.optInt("cols", 2).coerceIn(1, 6)
    val container = nest.optString("container", "circle")
    val iconShape = nest.optString("iconShape", "circle")

    // --- Widget size in px (the launcher reports it in dp, per orientation).
    val options = manager.getAppWidgetOptions(widgetId)
    val density = context.resources.displayMetrics.density
    val landscape = context.resources.configuration.orientation == Configuration.ORIENTATION_LANDSCAPE
    var wDp = options.getInt(
      if (landscape) AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH else AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0
    ).toFloat()
    var hDp = options.getInt(
      if (landscape) AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT else AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0
    ).toFloat()
    if (wDp <= 0f) wDp = DEFAULT_DP
    if (hDp <= 0f) hDp = DEFAULT_DP
    val widthPx = wDp * density
    val heightPx = hDp * density

    // --- Fit rows x cols (plus container padding) into the widget.
    val cell: Float
    val outerW: Float
    val outerH: Float
    if (container == "circle") {
      val pad = 0.12f
      val diag = hypot(cols.toFloat(), rows.toFloat())
      cell = min(widthPx, heightPx) / (diag + 2 * pad)
      outerW = (diag + 2 * pad) * cell
      outerH = outerW
    } else {
      val pad = when (container) {
        "none" -> 0f
        "square" -> 0.12f
        else -> 0.2f
      }
      cell = min(widthPx / (cols + 2 * pad), heightPx / (rows + 2 * pad))
      outerW = (cols + 2 * pad) * cell
      outerH = (rows + 2 * pad) * cell
    }

    // --- Container background.
    if (container == "none") {
      rv.setViewVisibility(R.id.iconnest_bg, View.GONE)
    } else {
      rv.setImageViewBitmap(R.id.iconnest_bg, backgroundBitmap(nest, container, outerW, outerH))
      rv.setViewVisibility(R.id.iconnest_bg, View.VISIBLE)
    }

    // --- Centre the grid.
    val gridW = cols * cell
    val gridH = rows * cell
    val padX = max(0f, (widthPx - gridW) / 2f).roundToInt()
    val padY = max(0f, (heightPx - gridH) / 2f).roundToInt()
    rv.setViewPadding(R.id.iconnest_grid, padX, padY, padX, padY)

    // --- Icons.
    val gapPx = (nest.optInt("gap", 4).coerceIn(0, 24) * density / 2f).roundToInt()
    val iconPx = (cell - gapPx * 2).roundToInt().coerceIn(48, 128)
    val mask = nest.optJSONArray("mask")
    val apps = nest.optJSONArray("apps")
    val bitmaps = HashMap<String, Bitmap?>()

    for (r in 0 until rows) {
      val rowViews = RemoteViews(context.packageName, R.layout.iconnest_row)
      for (c in 0 until cols) {
        val index = r * cols + c
        val cellViews = RemoteViews(context.packageName, R.layout.iconnest_cell)
        cellViews.setViewPadding(R.id.iconnest_cell, gapPx, gapPx, gapPx, gapPx)

        val active = mask == null || index >= mask.length() || mask.optBoolean(index, true)
        val pkg = if (apps != null && index < apps.length() && !apps.isNull(index)) apps.optString(index) else null
        val launch = if (active && !pkg.isNullOrEmpty()) IconRenderer.launchIntent(context, pkg) else null
        val bitmap = if (launch != null && pkg != null) {
          bitmaps.getOrPut(pkg) { IconRenderer.render(context, pkg, iconPx, iconShape) }
        } else null

        if (bitmap != null && launch != null && pkg != null) {
          cellViews.setImageViewBitmap(R.id.iconnest_icon, bitmap)
          cellViews.setContentDescription(R.id.iconnest_icon, appLabel(context, pkg))
          val pending = PendingIntent.getActivity(
            context, 31 * pkg.hashCode() + widgetId, launch,
            PendingIntent.FLAG_UPDATE_CURRENT or immutableFlag()
          )
          cellViews.setOnClickPendingIntent(R.id.iconnest_cell, pending)
        } else {
          cellViews.setViewVisibility(R.id.iconnest_icon, View.INVISIBLE)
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
    val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
    if (open != null) {
      val pending = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_UPDATE_CURRENT or immutableFlag())
      rv.setOnClickPendingIntent(R.id.iconnest_root, pending)
    }
  }

  private fun backgroundBitmap(nest: JSONObject, container: String, outerW: Float, outerH: Float): Bitmap {
    val scale = min(1f, MAX_BG_PX / max(outerW, outerH))
    val w = max(1, (outerW * scale).roundToInt())
    val h = max(1, (outerH * scale).roundToInt())
    val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)

    val rgb = try {
      Color.parseColor(nest.optString("bgColor", "#1C1C1E")) and 0xFFFFFF
    } catch (e: IllegalArgumentException) {
      0x1C1C1E
    }
    val alpha = (nest.optInt("bgOpacity", 85).coerceIn(0, 100) * 255 / 100)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    paint.color = (alpha shl 24) or rgb

    IconRenderer.shapePath(container, w.toFloat(), h.toFloat())?.let {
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

  private fun immutableFlag(): Int =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
}
