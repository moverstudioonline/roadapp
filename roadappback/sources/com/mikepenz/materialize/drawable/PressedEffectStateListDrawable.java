package com.mikepenz.materialize.drawable;

import android.R;
import android.graphics.PorterDuff;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.StateListDrawable;

/* JADX INFO: loaded from: classes2.dex */
public class PressedEffectStateListDrawable extends StateListDrawable {
    private int color;
    private int selectionColor;

    @Override // android.graphics.drawable.StateListDrawable, android.graphics.drawable.DrawableContainer, android.graphics.drawable.Drawable
    public boolean isStateful() {
        return true;
    }

    public PressedEffectStateListDrawable(Drawable drawable, int i, int i2) {
        Drawable drawableMutate = drawable.mutate();
        addState(new int[]{R.attr.state_selected}, drawableMutate);
        addState(new int[0], drawableMutate);
        this.color = i;
        this.selectionColor = i2;
    }

    public PressedEffectStateListDrawable(Drawable drawable, Drawable drawable2, int i, int i2) {
        Drawable drawableMutate = drawable.mutate();
        addState(new int[]{R.attr.state_selected}, drawable2.mutate());
        addState(new int[0], drawableMutate);
        this.color = i;
        this.selectionColor = i2;
    }

    @Override // android.graphics.drawable.StateListDrawable, android.graphics.drawable.DrawableContainer, android.graphics.drawable.Drawable
    protected boolean onStateChange(int[] iArr) {
        boolean z = false;
        for (int i : iArr) {
            if (i == 16842913) {
                z = true;
            }
        }
        if (z) {
            super.setColorFilter(this.selectionColor, PorterDuff.Mode.SRC_IN);
        } else {
            super.setColorFilter(this.color, PorterDuff.Mode.SRC_IN);
        }
        return super.onStateChange(iArr);
    }
}
