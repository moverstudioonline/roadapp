package com.mikepenz.materialize.util;

import android.app.Activity;
import android.graphics.Rect;
import android.view.View;
import android.view.ViewTreeObserver;
import android.view.inputmethod.InputMethodManager;

/* JADX INFO: loaded from: classes2.dex */
public class KeyboardUtil {
    private View contentView;
    private View decorView;
    private float initialDpDiff = -1.0f;
    ViewTreeObserver.OnGlobalLayoutListener onGlobalLayoutListener = new ViewTreeObserver.OnGlobalLayoutListener() { // from class: com.mikepenz.materialize.util.KeyboardUtil.1
        @Override // android.view.ViewTreeObserver.OnGlobalLayoutListener
        public void onGlobalLayout() {
            KeyboardUtil.this.decorView.getWindowVisibleDisplayFrame(new Rect());
            float fConvertPixelsToDp = UIUtils.convertPixelsToDp(KeyboardUtil.this.decorView.getRootView().getHeight() - (r0.bottom - r0.top), KeyboardUtil.this.decorView.getContext());
            if (KeyboardUtil.this.initialDpDiff == -1.0f) {
                KeyboardUtil.this.initialDpDiff = fConvertPixelsToDp;
            }
            if (fConvertPixelsToDp - KeyboardUtil.this.initialDpDiff > 100.0f) {
                if (KeyboardUtil.this.contentView.getPaddingBottom() == 0) {
                    KeyboardUtil.this.contentView.setPadding(0, 0, 0, (int) UIUtils.convertDpToPixel(fConvertPixelsToDp - KeyboardUtil.this.initialDpDiff, KeyboardUtil.this.decorView.getContext()));
                }
            } else if (KeyboardUtil.this.contentView.getPaddingBottom() != 0) {
                KeyboardUtil.this.contentView.setPadding(0, 0, 0, 0);
            }
        }
    };

    public KeyboardUtil(Activity activity, View view) {
        this.decorView = activity.getWindow().getDecorView();
        this.contentView = view;
        this.decorView.getViewTreeObserver().addOnGlobalLayoutListener(this.onGlobalLayoutListener);
    }

    public void enable() {
        this.decorView.getViewTreeObserver().addOnGlobalLayoutListener(this.onGlobalLayoutListener);
    }

    public void disable() {
        this.decorView.getViewTreeObserver().removeOnGlobalLayoutListener(this.onGlobalLayoutListener);
    }

    public static void hideKeyboard(Activity activity) {
        if (activity == null || activity.getCurrentFocus() == null) {
            return;
        }
        ((InputMethodManager) activity.getSystemService("input_method")).hideSoftInputFromWindow(activity.getCurrentFocus().getWindowToken(), 0);
    }
}
