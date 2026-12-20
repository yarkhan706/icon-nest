package expo.modules.iconnestnative

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.graphics.drawable.AdaptiveIconDrawable
import android.graphics.drawable.Drawable
import android.os.Build

object IconRenderer {

  /** Outline of a shape inside a w x h box, or null for "no shape" (draw as-is). */
  fun shapePath(shape: String, w: Float, h: Float): Path? {
    val path = Path()
    val rect = RectF(0f, 0f, w, h)
    val m = minOf(w, h)
    when (shape) {
      "circle" -> path.addOval(rect, Path.Direction.CW)
      "rounded" -> path.addRoundRect(rect, m * 0.24f, m * 0.24f, Path.Direction.CW)
      "square" -> path.addRoundRect(rect, m * 0.06f, m * 0.06f, Path.Direction.CW)
      else -> return null
    }
    return path
  }

  private fun loadIcon(context: Context, packageName: String): Drawable? {
    val pm = context.packageManager
    return try {
      val launch = pm.getLaunchIntentForPackage(packageName)
      if (launch != null) pm.getActivityIcon(launch) else pm.getApplicationIcon(packageName)
    } catch (e: Exception) {
      try {
        pm.getApplicationIcon(packageName)
      } catch (e2: Exception) {
        null
      }
    }
  }

  /** Renders an app's icon as a size x size bitmap cut to [shape] (original|circle|rounded|square). */
  fun render(context: Context, packageName: String, size: Int, shape: String): Bitmap? {
    val drawable = loadIcon(context, packageName) ?: return null
    val s = size.coerceAtLeast(16)
    val bitmap = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)

    val outline = shapePath(shape, s.toFloat(), s.toFloat())
    if (outline == null) {
      drawable.setBounds(0, 0, s, s)
      drawable.draw(canvas)
      return bitmap
    }

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && drawable is AdaptiveIconDrawable) {
      // Adaptive icons are 108dp layers of which only the centre 72dp is the
      // visible icon. Scale the layers so that centre fills our shape.
      val off = (s * 0.25f).toInt()
      val bounds = intArrayOf(-off, -off, s + off, s + off)
      drawable.background?.let {
        it.setBounds(bounds[0], bounds[1], bounds[2], bounds[3])
        it.draw(canvas)
      }
      drawable.foreground?.let {
        it.setBounds(bounds[0], bounds[1], bounds[2], bounds[3])
        it.draw(canvas)
      }
    } else {
      drawable.setBounds(0, 0, s, s)
      drawable.draw(canvas)
    }

    // Cut to the shape with an anti-aliased mask.
    val mask = Paint(Paint.ANTI_ALIAS_FLAG)
    mask.xfermode = PorterDuffXfermode(PorterDuff.Mode.DST_IN)
    canvas.drawPath(outline, mask)
    return bitmap
  }

  /** A faint "+" tile shown where no app has been chosen yet. */
  fun placeholder(size: Int, shape: String): Bitmap {
    val s = size.coerceAtLeast(16)
    val bitmap = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    val fill = Paint(Paint.ANTI_ALIAS_FLAG)
    fill.color = 0x40FFFFFF
    val outline = shapePath(if (shape == "original") "rounded" else shape, s.toFloat(), s.toFloat())
    if (outline != null) canvas.drawPath(outline, fill)
    val plus = Paint(Paint.ANTI_ALIAS_FLAG)
    plus.color = 0xCCFFFFFF.toInt()
    plus.strokeWidth = s * 0.07f
    plus.strokeCap = Paint.Cap.ROUND
    val c = s / 2f
    val arm = s * 0.17f
    canvas.drawLine(c - arm, c, c + arm, c, plus)
    canvas.drawLine(c, c - arm, c, c + arm, plus)
    return bitmap
  }

  fun launchIntent(context: Context, packageName: String): Intent? =
    context.packageManager.getLaunchIntentForPackage(packageName)?.apply {
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)
    }
}
