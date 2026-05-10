package com.mikepenz.iconics.utils;

import android.content.res.ColorStateList;
import androidx.core.graphics.drawable.IconCompat;
import com.mikepenz.iconics.IconicsColor;
import com.mikepenz.iconics.IconicsDrawable;
import com.mikepenz.iconics.IconicsSize;
import kotlin.Deprecated;
import kotlin.Metadata;
import kotlin.ReplaceWith;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: IconicsConverters.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u00006\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\b\n\u0002\b\u0004\n\u0002\u0010\u000e\n\u0002\b\u0013\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\u0010\u0004\n\u0002\b\u0003\u001a\u0017\u0010\u0000\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0002\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0004\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0005\u001a\u00020\u0003H\u0086\b\u001a\u0015\u0010\u0006\u001a\u00020\u0001*\u00020\u00012\u0006\u0010\u0007\u001a\u00020\bH\u0086\b\u001a\u0017\u0010\t\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0002\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\n\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0005\u001a\u00020\u0003H\u0086\b\u001a\u0015\u0010\u000b\u001a\u00020\u0001*\u00020\u00012\u0006\u0010\u0007\u001a\u00020\bH\u0086\b\u001a\u0017\u0010\u0002\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0002\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0005\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0005\u001a\u00020\u0003H\u0086\b\u001a\u0015\u0010\u0007\u001a\u00020\u0001*\u00020\u00012\u0006\u0010\u0007\u001a\u00020\bH\u0086\b\u001a\u0017\u0010\f\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0002\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\r\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0005\u001a\u00020\u0003H\u0086\b\u001a\u0015\u0010\u000e\u001a\u00020\u0001*\u00020\u00012\u0006\u0010\u0007\u001a\u00020\bH\u0086\b\u001a\u0017\u0010\u000f\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0010\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0011\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0012\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0013\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0014\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0015\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0010\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0016\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0012\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0017\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0014\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0018\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0010\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0019\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0012\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u001a\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0014\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0010\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0010\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0012\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0012\u001a\u00020\u0003H\u0086\b\u001a\u0017\u0010\u0014\u001a\u00020\u0001*\u00020\u00012\b\b\u0001\u0010\u0014\u001a\u00020\u0003H\u0086\b\u001a\r\u0010\u001b\u001a\u00020\u001c*\u00020\u0001H\u0086\b\u001a\r\u0010\u001d\u001a\u00020\u001e*\u00020\u001fH\u0087\b\u001a\r\u0010\u001d\u001a\u00020\u001e*\u00020\u0003H\u0087\b\u001a\r\u0010\u001d\u001a\u00020\u001e*\u00020\bH\u0087\b\u001a\r\u0010 \u001a\u00020\u001e*\u00020\u0003H\u0087\b\u001a\r\u0010!\u001a\u00020\"*\u00020#H\u0087\b\u001a\r\u0010$\u001a\u00020\"*\u00020#H\u0087\b\u001a\r\u0010%\u001a\u00020\"*\u00020\u0003H\u0087\b¨\u0006&"}, d2 = {"backgroundColorInt", "Lcom/mikepenz/iconics/IconicsDrawable;", "colorInt", "", "backgroundColorRes", "colorRes", "backgroundColorString", "colorString", "", "backgroundContourColorInt", "backgroundContourColorRes", "backgroundContourColorString", "contourColorInt", "contourColorRes", "contourColorString", "contourWidthDp", "sizeDp", "contourWidthPx", "sizePx", "contourWidthRes", "sizeRes", "paddingDp", "paddingPx", "paddingRes", "roundedCornersDp", "roundedCornersPx", "roundedCornersRes", "toAndroidIconCompat", "Landroidx/core/graphics/drawable/IconCompat;", "toIconicsColor", "Lcom/mikepenz/iconics/IconicsColor;", "Landroid/content/res/ColorStateList;", "toIconicsColorRes", "toIconicsSizeDp", "Lcom/mikepenz/iconics/IconicsSize;", "", "toIconicsSizePx", "toIconicsSizeRes", "iconics-core"}, k = 2, mv = {1, 1, 15})
public final class IconicsConvertersKt {
    public static final IconicsDrawable colorString(IconicsDrawable colorString, String colorString2) {
        Intrinsics.checkParameterIsNotNull(colorString, "$this$colorString");
        Intrinsics.checkParameterIsNotNull(colorString2, "colorString");
        return colorString.color(IconicsColor.INSTANCE.parse(colorString2));
    }

    public static final IconicsDrawable colorRes(IconicsDrawable colorRes, int i) {
        Intrinsics.checkParameterIsNotNull(colorRes, "$this$colorRes");
        return colorRes.color(IconicsColor.INSTANCE.colorRes(i));
    }

    public static final IconicsDrawable colorInt(IconicsDrawable colorInt, int i) {
        Intrinsics.checkParameterIsNotNull(colorInt, "$this$colorInt");
        return colorInt.color(IconicsColor.INSTANCE.colorInt(i));
    }

    public static final IconicsDrawable contourColorString(IconicsDrawable contourColorString, String colorString) {
        Intrinsics.checkParameterIsNotNull(contourColorString, "$this$contourColorString");
        Intrinsics.checkParameterIsNotNull(colorString, "colorString");
        return contourColorString.contourColor(IconicsColor.INSTANCE.parse(colorString));
    }

    public static final IconicsDrawable contourColorRes(IconicsDrawable contourColorRes, int i) {
        Intrinsics.checkParameterIsNotNull(contourColorRes, "$this$contourColorRes");
        return contourColorRes.contourColor(IconicsColor.INSTANCE.colorRes(i));
    }

    public static final IconicsDrawable contourColorInt(IconicsDrawable contourColorInt, int i) {
        Intrinsics.checkParameterIsNotNull(contourColorInt, "$this$contourColorInt");
        return contourColorInt.contourColor(IconicsColor.INSTANCE.colorInt(i));
    }

    public static final IconicsDrawable backgroundColorString(IconicsDrawable backgroundColorString, String colorString) {
        Intrinsics.checkParameterIsNotNull(backgroundColorString, "$this$backgroundColorString");
        Intrinsics.checkParameterIsNotNull(colorString, "colorString");
        return backgroundColorString.backgroundColor(IconicsColor.INSTANCE.parse(colorString));
    }

    public static final IconicsDrawable backgroundColorRes(IconicsDrawable backgroundColorRes, int i) {
        Intrinsics.checkParameterIsNotNull(backgroundColorRes, "$this$backgroundColorRes");
        return backgroundColorRes.backgroundColor(IconicsColor.INSTANCE.colorRes(i));
    }

    public static final IconicsDrawable backgroundColorInt(IconicsDrawable backgroundColorInt, int i) {
        Intrinsics.checkParameterIsNotNull(backgroundColorInt, "$this$backgroundColorInt");
        return backgroundColorInt.backgroundColor(IconicsColor.INSTANCE.colorInt(i));
    }

    public static final IconicsDrawable backgroundContourColorString(IconicsDrawable backgroundContourColorString, String colorString) {
        Intrinsics.checkParameterIsNotNull(backgroundContourColorString, "$this$backgroundContourColorString");
        Intrinsics.checkParameterIsNotNull(colorString, "colorString");
        return backgroundContourColorString.backgroundContourColor(IconicsColor.INSTANCE.parse(colorString));
    }

    public static final IconicsDrawable backgroundContourColorRes(IconicsDrawable backgroundContourColorRes, int i) {
        Intrinsics.checkParameterIsNotNull(backgroundContourColorRes, "$this$backgroundContourColorRes");
        return backgroundContourColorRes.backgroundContourColor(IconicsColor.INSTANCE.colorRes(i));
    }

    public static final IconicsDrawable backgroundContourColorInt(IconicsDrawable backgroundContourColorInt, int i) {
        Intrinsics.checkParameterIsNotNull(backgroundContourColorInt, "$this$backgroundContourColorInt");
        return backgroundContourColorInt.backgroundContourColor(IconicsColor.INSTANCE.colorInt(i));
    }

    public static final IconicsDrawable sizeDp(IconicsDrawable sizeDp, int i) {
        Intrinsics.checkParameterIsNotNull(sizeDp, "$this$sizeDp");
        return sizeDp.size(IconicsSize.INSTANCE.dp(Integer.valueOf(i)));
    }

    public static final IconicsDrawable sizePx(IconicsDrawable sizePx, int i) {
        Intrinsics.checkParameterIsNotNull(sizePx, "$this$sizePx");
        return sizePx.size(IconicsSize.INSTANCE.px(Integer.valueOf(i)));
    }

    public static final IconicsDrawable sizeRes(IconicsDrawable sizeRes, int i) {
        Intrinsics.checkParameterIsNotNull(sizeRes, "$this$sizeRes");
        return sizeRes.size(IconicsSize.INSTANCE.res(i));
    }

    public static final IconicsDrawable paddingDp(IconicsDrawable paddingDp, int i) {
        Intrinsics.checkParameterIsNotNull(paddingDp, "$this$paddingDp");
        return paddingDp.padding(IconicsSize.INSTANCE.dp(Integer.valueOf(i)));
    }

    public static final IconicsDrawable paddingPx(IconicsDrawable paddingPx, int i) {
        Intrinsics.checkParameterIsNotNull(paddingPx, "$this$paddingPx");
        return paddingPx.padding(IconicsSize.INSTANCE.px(Integer.valueOf(i)));
    }

    public static final IconicsDrawable paddingRes(IconicsDrawable paddingRes, int i) {
        Intrinsics.checkParameterIsNotNull(paddingRes, "$this$paddingRes");
        return paddingRes.padding(IconicsSize.INSTANCE.res(i));
    }

    public static final IconicsDrawable roundedCornersDp(IconicsDrawable roundedCornersDp, int i) {
        Intrinsics.checkParameterIsNotNull(roundedCornersDp, "$this$roundedCornersDp");
        return roundedCornersDp.roundedCorners(IconicsSize.INSTANCE.dp(Integer.valueOf(i)));
    }

    public static final IconicsDrawable roundedCornersPx(IconicsDrawable roundedCornersPx, int i) {
        Intrinsics.checkParameterIsNotNull(roundedCornersPx, "$this$roundedCornersPx");
        return roundedCornersPx.roundedCorners(IconicsSize.INSTANCE.px(Integer.valueOf(i)));
    }

    public static final IconicsDrawable roundedCornersRes(IconicsDrawable roundedCornersRes, int i) {
        Intrinsics.checkParameterIsNotNull(roundedCornersRes, "$this$roundedCornersRes");
        return roundedCornersRes.roundedCorners(IconicsSize.INSTANCE.res(i));
    }

    public static final IconicsDrawable contourWidthDp(IconicsDrawable contourWidthDp, int i) {
        Intrinsics.checkParameterIsNotNull(contourWidthDp, "$this$contourWidthDp");
        return contourWidthDp.contourWidth(IconicsSize.INSTANCE.dp(Integer.valueOf(i)));
    }

    public static final IconicsDrawable contourWidthPx(IconicsDrawable contourWidthPx, int i) {
        Intrinsics.checkParameterIsNotNull(contourWidthPx, "$this$contourWidthPx");
        return contourWidthPx.contourWidth(IconicsSize.INSTANCE.px(Integer.valueOf(i)));
    }

    public static final IconicsDrawable contourWidthRes(IconicsDrawable contourWidthRes, int i) {
        Intrinsics.checkParameterIsNotNull(contourWidthRes, "$this$contourWidthRes");
        return contourWidthRes.contourWidth(IconicsSize.INSTANCE.res(i));
    }

    public static final IconCompat toAndroidIconCompat(IconicsDrawable toAndroidIconCompat) {
        Intrinsics.checkParameterIsNotNull(toAndroidIconCompat, "$this$toAndroidIconCompat");
        IconCompat iconCompatCreateWithBitmap = IconCompat.createWithBitmap(toAndroidIconCompat.toBitmap());
        Intrinsics.checkExpressionValueIsNotNull(iconCompatCreateWithBitmap, "IconCompat.createWithBitmap(toBitmap())");
        return iconCompatCreateWithBitmap;
    }

    @Deprecated(message = "Use IconicsSize.dp() instead", replaceWith = @ReplaceWith(expression = "IconicsSize.dp(x)", imports = {"com.mikepenz.iconics.IconicsSize"}))
    public static final IconicsSize toIconicsSizeDp(Number toIconicsSizeDp) {
        Intrinsics.checkParameterIsNotNull(toIconicsSizeDp, "$this$toIconicsSizeDp");
        return IconicsSize.INSTANCE.dp(toIconicsSizeDp);
    }

    @Deprecated(message = "Use IconicsSize.px() instead", replaceWith = @ReplaceWith(expression = "IconicsSize.px(x)", imports = {"com.mikepenz.iconics.IconicsSize"}))
    public static final IconicsSize toIconicsSizePx(Number toIconicsSizePx) {
        Intrinsics.checkParameterIsNotNull(toIconicsSizePx, "$this$toIconicsSizePx");
        return IconicsSize.INSTANCE.px(toIconicsSizePx);
    }

    @Deprecated(message = "Use IconicsSize.res() instead", replaceWith = @ReplaceWith(expression = "IconicsSize.res(x)", imports = {"com.mikepenz.iconics.IconicsSize"}))
    public static final IconicsSize toIconicsSizeRes(int i) {
        return IconicsSize.INSTANCE.res(i);
    }

    @Deprecated(message = "Use IconicsColor.colorInt() instead", replaceWith = @ReplaceWith(expression = "IconicsColor.colorInt(x)", imports = {"com.mikepenz.iconics.IconicsColor"}))
    public static final IconicsColor toIconicsColor(int i) {
        return IconicsColor.INSTANCE.colorInt(i);
    }

    @Deprecated(message = "Use IconicsColor.parse() instead", replaceWith = @ReplaceWith(expression = "IconicsColor.parse(x)", imports = {"com.mikepenz.iconics.IconicsColor"}))
    public static final IconicsColor toIconicsColor(String toIconicsColor) {
        Intrinsics.checkParameterIsNotNull(toIconicsColor, "$this$toIconicsColor");
        return IconicsColor.INSTANCE.parse(toIconicsColor);
    }

    @Deprecated(message = "Use IconicsColor.colorList() instead", replaceWith = @ReplaceWith(expression = "IconicsColor.colorList(x)", imports = {"com.mikepenz.iconics.IconicsColor"}))
    public static final IconicsColor toIconicsColor(ColorStateList toIconicsColor) {
        Intrinsics.checkParameterIsNotNull(toIconicsColor, "$this$toIconicsColor");
        return IconicsColor.INSTANCE.colorList(toIconicsColor);
    }

    @Deprecated(message = "Use IconicsColor.colorRes() instead", replaceWith = @ReplaceWith(expression = "IconicsColor.colorRes(x)", imports = {"com.mikepenz.iconics.IconicsColor"}))
    public static final IconicsColor toIconicsColorRes(int i) {
        return IconicsColor.INSTANCE.colorRes(i);
    }
}
