package com.mikepenz.iconics;

import android.content.Context;
import android.content.res.ColorStateList;
import androidx.core.content.ContextCompat;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: IconicsColor.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000\"\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\b\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0002\u0018\u00002\u00020\u0001B\u0011\b\u0000\u0012\b\b\u0001\u0010\u0002\u001a\u00020\u0003¢\u0006\u0002\u0010\u0004J\u0015\u0010\u0005\u001a\u00020\u00032\u0006\u0010\u0006\u001a\u00020\u0007H\u0010¢\u0006\u0002\b\bJ\u0017\u0010\t\u001a\u0004\u0018\u00010\n2\u0006\u0010\u0006\u001a\u00020\u0007H\u0010¢\u0006\u0002\b\u000bR\u000e\u0010\u0002\u001a\u00020\u0003X\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006\f"}, d2 = {"Lcom/mikepenz/iconics/IconicsColorRes;", "Lcom/mikepenz/iconics/IconicsColor;", "colorRes", "", "(I)V", "extract", "context", "Landroid/content/Context;", "extract$iconics_core", "extractList", "Landroid/content/res/ColorStateList;", "extractList$iconics_core", "iconics-core"}, k = 1, mv = {1, 1, 15})
public final class IconicsColorRes extends IconicsColor {
    private final int colorRes;

    public IconicsColorRes(int i) {
        super(null);
        this.colorRes = i;
    }

    @Override // com.mikepenz.iconics.IconicsColor
    public ColorStateList extractList$iconics_core(Context context) {
        Intrinsics.checkParameterIsNotNull(context, "context");
        return ContextCompat.getColorStateList(context, this.colorRes);
    }

    @Override // com.mikepenz.iconics.IconicsColor
    public int extract$iconics_core(Context context) {
        Intrinsics.checkParameterIsNotNull(context, "context");
        return ContextCompat.getColor(context, this.colorRes);
    }
}
