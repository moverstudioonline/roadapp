package com.application.radriver.utils;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.util.Log;
import android.widget.Toast;
import com.google.common.base.CaseFormat;
import com.google.common.collect.Lists;
import java.util.Objects;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class Functions {
    public static void setTimeout(final Runnable runnable, final int i) {
        new Thread(new Runnable() { // from class: com.application.radriver.utils.Functions$$ExternalSyntheticLambda0
            @Override // java.lang.Runnable
            public final void run() {
                Functions.lambda$setTimeout$0(i, runnable);
            }
        }).start();
    }

    static /* synthetic */ void lambda$setTimeout$0(int i, Runnable runnable) {
        try {
            Thread.sleep(i);
            runnable.run();
        } catch (Exception e) {
            Log.e("RoadAssistance", (String) Objects.requireNonNull(e.getMessage()));
        }
    }

    public static JSONObject getCamelCaseKeyObject(JSONObject jSONObject) throws JSONException {
        for (String str : Lists.newArrayList(jSONObject.keys())) {
            jSONObject.put(CaseFormat.UPPER_UNDERSCORE.to(CaseFormat.LOWER_CAMEL, str), jSONObject.get(str));
            if (str.contains("_")) {
                jSONObject.remove(str);
            }
        }
        return jSONObject;
    }

    public static JSONArray getCamelCaseKeyObject(JSONArray jSONArray) throws JSONException {
        JSONArray jSONArray2 = new JSONArray();
        for (int i = 0; i < jSONArray.length(); i++) {
            jSONArray2.put(getCamelCaseKeyObject(jSONArray.getJSONObject(i)));
        }
        return jSONArray2;
    }

    public static boolean isNetworkAvailable(Context context) {
        ConnectivityManager connectivityManager = (ConnectivityManager) context.getSystemService("connectivity");
        NetworkInfo activeNetworkInfo = connectivityManager != null ? connectivityManager.getActiveNetworkInfo() : null;
        return activeNetworkInfo != null && activeNetworkInfo.isConnected();
    }

    public static void showShortMsg(Context context, String str) {
        Toast.makeText(context, str, 0).show();
    }

    public static void showShortMsg(Context context, int i) {
        Toast.makeText(context, context.getResources().getString(i), 0).show();
    }

    public static void showLongMsg(Context context, String str) {
        Toast.makeText(context, str, 1).show();
    }

    public static void showLongMsg(Context context, int i) {
        Toast.makeText(context, context.getResources().getString(i), 1).show();
    }
}
