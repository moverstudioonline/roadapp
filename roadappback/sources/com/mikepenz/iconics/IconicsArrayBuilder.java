package com.mikepenz.iconics;

import android.graphics.Typeface;
import com.mikepenz.iconics.typeface.IIcon;
import java.util.ArrayList;
import kotlin.Metadata;
import kotlin.Pair;
import kotlin.TypeCastException;
import kotlin.collections.CollectionsKt;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: IconicsArrayBuilder.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000>\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\u0010\f\n\u0000\n\u0002\u0010\u000e\n\u0000\n\u0002\u0010\u0011\n\u0002\b\u0002\u0018\u00002\u00020\u0001B\r\u0012\u0006\u0010\u0002\u001a\u00020\u0003¢\u0006\u0002\u0010\u0004J\u000e\u0010\n\u001a\u00020\u00002\u0006\u0010\u000b\u001a\u00020\fJ\u001a\u0010\n\u001a\u00020\u00002\u0006\u0010\u000b\u001a\u00020\r2\b\b\u0002\u0010\u000e\u001a\u00020\bH\u0007J\u001a\u0010\n\u001a\u00020\u00002\u0006\u0010\u000b\u001a\u00020\u000f2\b\b\u0002\u0010\u000e\u001a\u00020\bH\u0007J\u0011\u0010\u0010\u001a\b\u0012\u0004\u0012\u00020\u00030\u0011¢\u0006\u0002\u0010\u0012R\u000e\u0010\u0002\u001a\u00020\u0003X\u0082\u0004¢\u0006\u0002\n\u0000R:\u0010\u0005\u001a.\u0012\u0012\u0012\u0010\u0012\u0004\u0012\u00020\u0001\u0012\u0006\u0012\u0004\u0018\u00010\b0\u00070\u0006j\u0016\u0012\u0012\u0012\u0010\u0012\u0004\u0012\u00020\u0001\u0012\u0006\u0012\u0004\u0018\u00010\b0\u0007`\tX\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006\u0013"}, d2 = {"Lcom/mikepenz/iconics/IconicsArrayBuilder;", "", "iconBase", "Lcom/mikepenz/iconics/IconicsDrawable;", "(Lcom/mikepenz/iconics/IconicsDrawable;)V", "icons", "Ljava/util/ArrayList;", "Lkotlin/Pair;", "Landroid/graphics/Typeface;", "Lkotlin/collections/ArrayList;", "add", "icon", "Lcom/mikepenz/iconics/typeface/IIcon;", "", "typeface", "", "build", "", "()[Lcom/mikepenz/iconics/IconicsDrawable;", "iconics-core"}, k = 1, mv = {1, 1, 15})
public final class IconicsArrayBuilder {
    private final IconicsDrawable iconBase;
    private final ArrayList<Pair<Object, Typeface>> icons;

    public final IconicsArrayBuilder add(char c) {
        return add$default(this, c, (Typeface) null, 2, (Object) null);
    }

    public final IconicsArrayBuilder add(String str) {
        return add$default(this, str, (Typeface) null, 2, (Object) null);
    }

    public IconicsArrayBuilder(IconicsDrawable iconBase) {
        Intrinsics.checkParameterIsNotNull(iconBase, "iconBase");
        this.iconBase = iconBase;
        this.icons = new ArrayList<>();
    }

    public final IconicsArrayBuilder add(IIcon icon) {
        Intrinsics.checkParameterIsNotNull(icon, "icon");
        this.icons.add(new Pair<>(icon, null));
        return this;
    }

    public static /* synthetic */ IconicsArrayBuilder add$default(IconicsArrayBuilder iconicsArrayBuilder, String str, Typeface typeface, int i, Object obj) {
        if ((i & 2) != 0) {
            typeface = Typeface.DEFAULT;
            Intrinsics.checkExpressionValueIsNotNull(typeface, "Typeface.DEFAULT");
        }
        return iconicsArrayBuilder.add(str, typeface);
    }

    public final IconicsArrayBuilder add(String icon, Typeface typeface) {
        Intrinsics.checkParameterIsNotNull(icon, "icon");
        Intrinsics.checkParameterIsNotNull(typeface, "typeface");
        this.icons.add(new Pair<>(icon, typeface));
        return this;
    }

    public static /* synthetic */ IconicsArrayBuilder add$default(IconicsArrayBuilder iconicsArrayBuilder, char c, Typeface typeface, int i, Object obj) {
        if ((i & 2) != 0) {
            typeface = Typeface.DEFAULT;
            Intrinsics.checkExpressionValueIsNotNull(typeface, "Typeface.DEFAULT");
        }
        return iconicsArrayBuilder.add(c, typeface);
    }

    public final IconicsArrayBuilder add(char icon, Typeface typeface) {
        Intrinsics.checkParameterIsNotNull(typeface, "typeface");
        this.icons.add(new Pair<>(Character.valueOf(icon), typeface));
        return this;
    }

    public final IconicsDrawable[] build() {
        ArrayList arrayList = new ArrayList(this.icons.size());
        int i = 0;
        for (Object obj : this.icons) {
            int i2 = i + 1;
            if (i < 0) {
                CollectionsKt.throwIndexOverflow();
            }
            Pair pair = (Pair) obj;
            Object objComponent1 = pair.component1();
            Typeface typeface = (Typeface) pair.component2();
            if (objComponent1 instanceof IIcon) {
                arrayList.add(i, this.iconBase.clone().icon((IIcon) objComponent1));
            } else if (objComponent1 instanceof Character) {
                arrayList.add(i, this.iconBase.clone().icon(((Character) objComponent1).charValue(), typeface));
            } else if (objComponent1 instanceof String) {
                arrayList.add(i, this.iconBase.clone().iconText((String) objComponent1, typeface));
            }
            i = i2;
        }
        Object[] array = arrayList.toArray(new IconicsDrawable[0]);
        if (array != null) {
            return (IconicsDrawable[]) array;
        }
        throw new TypeCastException("null cannot be cast to non-null type kotlin.Array<T>");
    }
}
