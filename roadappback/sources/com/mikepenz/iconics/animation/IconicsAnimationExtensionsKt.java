package com.mikepenz.iconics.animation;

import android.view.View;
import com.mikepenz.iconics.IconicsDrawable;
import java.util.ArrayList;
import java.util.Iterator;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: IconicsAnimationExtensions.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000\u001a\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0002\n\u0000\n\u0002\u0010\u0011\n\u0002\b\u0002\u001a\u0016\u0010\u0000\u001a\u0004\u0018\u00010\u0001*\u00020\u00022\b\u0010\u0003\u001a\u0004\u0018\u00010\u0001\u001a'\u0010\u0000\u001a\u00020\u0004*\u00020\u00022\u0016\u0010\u0005\u001a\f\u0012\b\b\u0001\u0012\u0004\u0018\u00010\u00010\u0006\"\u0004\u0018\u00010\u0001¢\u0006\u0002\u0010\u0007¨\u0006\b"}, d2 = {"tryToEnableIconicsAnimation", "Lcom/mikepenz/iconics/IconicsDrawable;", "Landroid/view/View;", "drawable", "", "drawables", "", "(Landroid/view/View;[Lcom/mikepenz/iconics/IconicsDrawable;)V", "iconics-core"}, k = 2, mv = {1, 1, 15})
public final class IconicsAnimationExtensionsKt {
    public static final IconicsDrawable tryToEnableIconicsAnimation(View tryToEnableIconicsAnimation, IconicsDrawable iconicsDrawable) {
        Intrinsics.checkParameterIsNotNull(tryToEnableIconicsAnimation, "$this$tryToEnableIconicsAnimation");
        if (((IconicsAnimatedDrawable) (!(iconicsDrawable instanceof IconicsAnimatedDrawable) ? null : iconicsDrawable)) != null) {
            ((IconicsAnimatedDrawable) iconicsDrawable).animateIn(tryToEnableIconicsAnimation);
        }
        return iconicsDrawable;
    }

    public static final void tryToEnableIconicsAnimation(View tryToEnableIconicsAnimation, IconicsDrawable... drawables) {
        Intrinsics.checkParameterIsNotNull(tryToEnableIconicsAnimation, "$this$tryToEnableIconicsAnimation");
        Intrinsics.checkParameterIsNotNull(drawables, "drawables");
        ArrayList arrayList = new ArrayList();
        for (IconicsDrawable iconicsDrawable : drawables) {
            if (!(iconicsDrawable instanceof IconicsAnimatedDrawable)) {
                iconicsDrawable = null;
            }
            IconicsAnimatedDrawable iconicsAnimatedDrawable = (IconicsAnimatedDrawable) iconicsDrawable;
            if (iconicsAnimatedDrawable != null) {
                arrayList.add(iconicsAnimatedDrawable);
            }
        }
        Iterator it = arrayList.iterator();
        while (it.hasNext()) {
            ((IconicsAnimatedDrawable) it.next()).animateIn(tryToEnableIconicsAnimation);
        }
    }
}
