package com.mikepenz.materialize.util;

import android.content.res.Resources;

/* JADX INFO: loaded from: classes2.dex */
public class SystemUtils {
    public static int getScreenOrientation() {
        return Resources.getSystem().getConfiguration().orientation;
    }
}
