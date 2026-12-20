package expo.modules.iconnestnative

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject

/**
 * Persists the nest designs (one JSON document written by the React Native app)
 * and remembers which nest each placed widget shows.
 */
object NestStore {
  private const val PREFS = "icon_nest"
  private const val KEY_CONFIG = "config"
  private const val EMPTY_CONFIG = "{\"version\":1,\"nests\":[]}"

  private fun prefs(context: Context): SharedPreferences =
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun readConfig(context: Context): String =
    prefs(context).getString(KEY_CONFIG, null) ?: EMPTY_CONFIG

  fun writeConfig(context: Context, json: String) {
    prefs(context).edit().putString(KEY_CONFIG, json).apply()
  }

  fun bindWidget(context: Context, widgetId: Int, nestId: String) {
    prefs(context).edit().putString("widget_$widgetId", nestId).apply()
  }

  fun unbindWidget(context: Context, widgetId: Int) {
    prefs(context).edit().remove("widget_$widgetId").apply()
  }

  /** The nest a widget should show: the one it was pinned with, else the first nest. */
  fun nestForWidget(context: Context, widgetId: Int): JSONObject? {
    val nests = try {
      JSONObject(readConfig(context)).optJSONArray("nests")
    } catch (e: Exception) {
      null
    } ?: return null
    if (nests.length() == 0) return null

    val boundId = prefs(context).getString("widget_$widgetId", null)
    if (boundId != null) {
      findById(nests, boundId)?.let { return it }
    }
    return nests.optJSONObject(0)
  }

  private fun findById(nests: JSONArray, id: String): JSONObject? {
    for (i in 0 until nests.length()) {
      val nest = nests.optJSONObject(i) ?: continue
      if (nest.optString("id") == id) return nest
    }
    return null
  }
}
