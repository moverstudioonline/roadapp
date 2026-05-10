package com.application.radriver.utils;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import java.util.List;

/* JADX INFO: loaded from: classes.dex */
public class GenericArrayAdapter<T> extends ArrayAdapter<T> {
    private final CreateViewFunction<T> createViewFunction;
    private final int resource;

    public GenericArrayAdapter(Context context, int i, List<T> list, CreateViewFunction<T> createViewFunction) {
        super(context, i, list);
        this.createViewFunction = createViewFunction;
        this.resource = i;
    }

    @Override // android.widget.ArrayAdapter, android.widget.Adapter
    public View getView(int i, View view, ViewGroup viewGroup) {
        LayoutInflater layoutInflaterFrom = LayoutInflater.from(getContext());
        if (view == null) {
            view = layoutInflaterFrom.inflate(this.resource, viewGroup, false);
        }
        return this.createViewFunction.apply(getItem(i), view);
    }
}
