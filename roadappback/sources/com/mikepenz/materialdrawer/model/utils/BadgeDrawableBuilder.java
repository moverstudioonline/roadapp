package com.mikepenz.materialdrawer.model.utils;

import android.R;
import android.content.Context;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.util.StateSet;
import androidx.appcompat.content.res.AppCompatResources;
import com.mikepenz.materialdrawer.holder.BadgeStyle;
import com.mikepenz.materialize.holder.ColorHolder;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: BadgeDrawableBuilder.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000\u001e\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\u0018\u00002\u00020\u0001B\r\u0012\u0006\u0010\u0002\u001a\u00020\u0003¢\u0006\u0002\u0010\u0004J\u000e\u0010\u0005\u001a\u00020\u00062\u0006\u0010\u0007\u001a\u00020\bR\u000e\u0010\u0002\u001a\u00020\u0003X\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006\t"}, d2 = {"Lcom/mikepenz/materialdrawer/model/utils/BadgeDrawableBuilder;", "", "mStyle", "Lcom/mikepenz/materialdrawer/holder/BadgeStyle;", "(Lcom/mikepenz/materialdrawer/holder/BadgeStyle;)V", "build", "Landroid/graphics/drawable/StateListDrawable;", "ctx", "Landroid/content/Context;", "materialdrawer"}, k = 1, mv = {1, 1, 16})
public final class BadgeDrawableBuilder {
    private final BadgeStyle mStyle;

    public BadgeDrawableBuilder(BadgeStyle mStyle) {
        Intrinsics.checkParameterIsNotNull(mStyle, "mStyle");
        this.mStyle = mStyle;
    }

    public final StateListDrawable build(Context ctx) {
        Drawable.ConstantState constantState;
        Drawable drawableNewDrawable;
        Intrinsics.checkParameterIsNotNull(ctx, "ctx");
        StateListDrawable stateListDrawable = new StateListDrawable();
        GradientDrawable gradientDrawable = (GradientDrawable) AppCompatResources.getDrawable(ctx, this.mStyle.getGradientDrawable());
        GradientDrawable gradientDrawable2 = (GradientDrawable) ((gradientDrawable == null || (constantState = gradientDrawable.getConstantState()) == null || (drawableNewDrawable = constantState.newDrawable()) == null) ? null : drawableNewDrawable.mutate());
        ColorHolder.applyToOrTransparent(this.mStyle.getColor(), ctx, gradientDrawable);
        if (this.mStyle.getColorPressed() == null) {
            ColorHolder.applyToOrTransparent(this.mStyle.getColor(), ctx, gradientDrawable2);
        } else {
            ColorHolder.applyToOrTransparent(this.mStyle.getColorPressed(), ctx, gradientDrawable2);
        }
        if (this.mStyle.getCorners() != null) {
            if (gradientDrawable != null) {
                gradientDrawable.setCornerRadius(r3.asPixel(ctx));
            }
            if (gradientDrawable2 != null) {
                gradientDrawable2.setCornerRadius(r3.asPixel(ctx));
            }
        }
        stateListDrawable.addState(new int[]{R.attr.state_pressed}, gradientDrawable2);
        stateListDrawable.addState(StateSet.WILD_CARD, gradientDrawable);
        return stateListDrawable;
    }
}
