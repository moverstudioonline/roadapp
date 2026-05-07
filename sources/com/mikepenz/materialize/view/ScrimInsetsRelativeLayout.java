package com.mikepenz.materialize.view;

import android.content.Context;
import android.content.res.TypedArray;
import android.graphics.Canvas;
import android.graphics.Rect;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.Drawable;
import android.util.AttributeSet;
import android.view.View;
import android.view.ViewGroup;
import android.widget.RelativeLayout;
import androidx.core.view.OnApplyWindowInsetsListener;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.mikepenz.materialize.R;

/* JADX INFO: loaded from: classes2.dex */
public class ScrimInsetsRelativeLayout extends RelativeLayout implements IScrimInsetsLayout {
    private Drawable mInsetForeground;
    private Rect mInsets;
    private OnInsetsCallback mOnInsetsCallback;
    private boolean mSystemUIVisible;
    private Rect mTempRect;
    private boolean mTintNavigationBar;
    private boolean mTintStatusBar;

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public ViewGroup getView() {
        return this;
    }

    public ScrimInsetsRelativeLayout(Context context) {
        this(context, null);
    }

    public ScrimInsetsRelativeLayout(Context context, AttributeSet attributeSet) {
        this(context, attributeSet, 0);
    }

    public ScrimInsetsRelativeLayout(Context context, AttributeSet attributeSet, int i) {
        super(context, attributeSet, i);
        this.mTempRect = new Rect();
        this.mTintStatusBar = true;
        this.mTintNavigationBar = true;
        this.mSystemUIVisible = true;
        TypedArray typedArrayObtainStyledAttributes = context.obtainStyledAttributes(attributeSet, R.styleable.ScrimInsetsRelativeLayout, i, R.style.Widget_Materialize_ScrimInsetsRelativeLayout);
        this.mInsetForeground = typedArrayObtainStyledAttributes.getDrawable(R.styleable.ScrimInsetsRelativeLayout_sirl_insetForeground);
        typedArrayObtainStyledAttributes.recycle();
        setWillNotDraw(true);
        ViewCompat.setOnApplyWindowInsetsListener(this, new OnApplyWindowInsetsListener() { // from class: com.mikepenz.materialize.view.ScrimInsetsRelativeLayout.1
            @Override // androidx.core.view.OnApplyWindowInsetsListener
            public WindowInsetsCompat onApplyWindowInsets(View view, WindowInsetsCompat windowInsetsCompat) {
                if (ScrimInsetsRelativeLayout.this.mInsets == null) {
                    ScrimInsetsRelativeLayout.this.mInsets = new Rect();
                }
                ScrimInsetsRelativeLayout.this.mInsets.set(windowInsetsCompat.getSystemWindowInsetLeft(), windowInsetsCompat.getSystemWindowInsetTop(), windowInsetsCompat.getSystemWindowInsetRight(), windowInsetsCompat.getSystemWindowInsetBottom());
                ScrimInsetsRelativeLayout scrimInsetsRelativeLayout = ScrimInsetsRelativeLayout.this;
                scrimInsetsRelativeLayout.setWillNotDraw(scrimInsetsRelativeLayout.mInsetForeground == null);
                ViewCompat.postInvalidateOnAnimation(ScrimInsetsRelativeLayout.this);
                if (ScrimInsetsRelativeLayout.this.mOnInsetsCallback != null) {
                    ScrimInsetsRelativeLayout.this.mOnInsetsCallback.onInsetsChanged(windowInsetsCompat);
                }
                return windowInsetsCompat.consumeSystemWindowInsets();
            }
        });
    }

    @Override // android.view.View
    public void draw(Canvas canvas) {
        super.draw(canvas);
        int width = getWidth();
        int height = getHeight();
        if (this.mInsets == null || this.mInsetForeground == null) {
            return;
        }
        int iSave = canvas.save();
        canvas.translate(getScrollX(), getScrollY());
        if (!this.mSystemUIVisible) {
            this.mInsets.top = 0;
            this.mInsets.right = 0;
            this.mInsets.bottom = 0;
            this.mInsets.left = 0;
        }
        if (this.mTintStatusBar) {
            this.mTempRect.set(0, 0, width, this.mInsets.top);
            this.mInsetForeground.setBounds(this.mTempRect);
            this.mInsetForeground.draw(canvas);
        }
        if (this.mTintNavigationBar) {
            this.mTempRect.set(0, height - this.mInsets.bottom, width, height);
            this.mInsetForeground.setBounds(this.mTempRect);
            this.mInsetForeground.draw(canvas);
        }
        this.mTempRect.set(0, this.mInsets.top, this.mInsets.left, height - this.mInsets.bottom);
        this.mInsetForeground.setBounds(this.mTempRect);
        this.mInsetForeground.draw(canvas);
        this.mTempRect.set(width - this.mInsets.right, this.mInsets.top, width, height - this.mInsets.bottom);
        this.mInsetForeground.setBounds(this.mTempRect);
        this.mInsetForeground.draw(canvas);
        canvas.restoreToCount(iSave);
    }

    @Override // android.view.ViewGroup, android.view.View
    protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        Drawable drawable = this.mInsetForeground;
        if (drawable != null) {
            drawable.setCallback(this);
        }
    }

    @Override // android.view.ViewGroup, android.view.View
    protected void onDetachedFromWindow() {
        super.onDetachedFromWindow();
        Drawable drawable = this.mInsetForeground;
        if (drawable != null) {
            drawable.setCallback(null);
        }
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public Drawable getInsetForeground() {
        return this.mInsetForeground;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public void setInsetForeground(Drawable drawable) {
        this.mInsetForeground = drawable;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public void setInsetForeground(int i) {
        this.mInsetForeground = new ColorDrawable(i);
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public boolean isTintStatusBar() {
        return this.mTintStatusBar;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public void setTintStatusBar(boolean z) {
        this.mTintStatusBar = z;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public boolean isTintNavigationBar() {
        return this.mTintNavigationBar;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public void setTintNavigationBar(boolean z) {
        this.mTintNavigationBar = z;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public boolean isSystemUIVisible() {
        return this.mSystemUIVisible;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public void setSystemUIVisible(boolean z) {
        this.mSystemUIVisible = z;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public void setOnInsetsCallback(OnInsetsCallback onInsetsCallback) {
        this.mOnInsetsCallback = onInsetsCallback;
    }

    @Override // com.mikepenz.materialize.view.IScrimInsetsLayout
    public OnInsetsCallback getOnInsetsCallback() {
        return this.mOnInsetsCallback;
    }
}
