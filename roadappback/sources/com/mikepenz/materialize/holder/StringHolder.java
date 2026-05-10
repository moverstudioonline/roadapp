package com.mikepenz.materialize.holder;

import android.content.Context;
import android.widget.TextView;

/* JADX INFO: loaded from: classes2.dex */
public class StringHolder {
    private CharSequence mText;
    private int mTextRes;

    public StringHolder(CharSequence charSequence) {
        this.mTextRes = -1;
        this.mText = charSequence;
    }

    public StringHolder(String str) {
        this.mTextRes = -1;
        this.mText = str;
    }

    public StringHolder(int i) {
        this.mTextRes = i;
    }

    public CharSequence getText() {
        return this.mText;
    }

    public void setText(String str) {
        this.mText = str;
    }

    public int getTextRes() {
        return this.mTextRes;
    }

    public void setTextRes(int i) {
        this.mTextRes = i;
    }

    public void applyTo(TextView textView) {
        CharSequence charSequence = this.mText;
        if (charSequence != null) {
            textView.setText(charSequence);
            return;
        }
        int i = this.mTextRes;
        if (i != -1) {
            textView.setText(i);
        } else {
            textView.setText("");
        }
    }

    public boolean applyToOrHide(TextView textView) {
        CharSequence charSequence = this.mText;
        if (charSequence != null) {
            textView.setText(charSequence);
            textView.setVisibility(0);
            return true;
        }
        int i = this.mTextRes;
        if (i != -1) {
            textView.setText(i);
            textView.setVisibility(0);
            return true;
        }
        textView.setVisibility(8);
        return false;
    }

    public String getText(Context context) {
        CharSequence charSequence = this.mText;
        if (charSequence != null) {
            return charSequence.toString();
        }
        int i = this.mTextRes;
        if (i != -1) {
            return context.getString(i);
        }
        return null;
    }

    public static void applyTo(StringHolder stringHolder, TextView textView) {
        if (stringHolder == null || textView == null) {
            return;
        }
        stringHolder.applyTo(textView);
    }

    public static boolean applyToOrHide(StringHolder stringHolder, TextView textView) {
        if (stringHolder != null && textView != null) {
            return stringHolder.applyToOrHide(textView);
        }
        if (textView != null) {
            textView.setVisibility(8);
        }
        return false;
    }

    public String toString() {
        CharSequence charSequence = this.mText;
        if (charSequence != null) {
            return charSequence.toString();
        }
        if (this.mTextRes != -1) {
            return "StringRes:" + this.mTextRes;
        }
        return "";
    }
}
