package com.mikepenz.materialdrawer.util;

import android.content.Context;
import android.view.View;
import android.widget.LinearLayout;
import com.mikepenz.materialdrawer.R;
import com.mikepenz.materialdrawer.model.interfaces.IDrawerItem;
import com.mikepenz.materialize.util.UIUtils;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import kotlin.Metadata;
import kotlin.TypeCastException;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: DrawerItemViewHelper.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u00008\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0010\u000b\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0004\n\u0002\u0010\u0011\n\u0002\b\u0005\b\u0016\u0018\u00002\u00020\u0001:\u0001\u0016B\r\u0012\u0006\u0010\u0002\u001a\u00020\u0003¢\u0006\u0002\u0010\u0004J\u0006\u0010\f\u001a\u00020\rJ\u000e\u0010\u000e\u001a\u00020\u00002\u0006\u0010\u000f\u001a\u00020\u0006J\u0018\u0010\u0010\u001a\u00020\u00002\u0010\u0010\u0011\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\t0\bJ'\u0010\u0010\u001a\u00020\u00002\u001a\u0010\u0011\u001a\u000e\u0012\n\b\u0001\u0012\u0006\u0012\u0002\b\u00030\t0\u0012\"\u0006\u0012\u0002\b\u00030\t¢\u0006\u0002\u0010\u0013J\u000e\u0010\u0014\u001a\u00020\u00002\u0006\u0010\u0015\u001a\u00020\u000bR\u000e\u0010\u0002\u001a\u00020\u0003X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u0005\u001a\u00020\u0006X\u0082\u000e¢\u0006\u0002\n\u0000R\u0018\u0010\u0007\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\t0\bX\u0082\u000e¢\u0006\u0002\n\u0000R\u0010\u0010\n\u001a\u0004\u0018\u00010\u000bX\u0082\u000e¢\u0006\u0002\n\u0000¨\u0006\u0017"}, d2 = {"Lcom/mikepenz/materialdrawer/util/DrawerItemViewHelper;", "", "mContext", "Landroid/content/Context;", "(Landroid/content/Context;)V", "mDivider", "", "mDrawerItems", "Ljava/util/ArrayList;", "Lcom/mikepenz/materialdrawer/model/interfaces/IDrawerItem;", "mOnDrawerItemClickListener", "Lcom/mikepenz/materialdrawer/util/DrawerItemViewHelper$OnDrawerItemClickListener;", "build", "Landroid/view/View;", "withDivider", "divider", "withDrawerItems", "drawerItems", "", "([Lcom/mikepenz/materialdrawer/model/interfaces/IDrawerItem;)Lcom/mikepenz/materialdrawer/util/DrawerItemViewHelper;", "withOnDrawerItemClickListener", "onDrawerItemClickListener", "OnDrawerItemClickListener", "materialdrawer"}, k = 1, mv = {1, 1, 16})
public class DrawerItemViewHelper {
    private final Context mContext;
    private boolean mDivider;
    private ArrayList<IDrawerItem<?>> mDrawerItems;
    private OnDrawerItemClickListener mOnDrawerItemClickListener;

    /* JADX INFO: compiled from: DrawerItemViewHelper.kt */
    @Metadata(bv = {1, 0, 3}, d1 = {"\u0000\u001c\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\bf\u0018\u00002\u00020\u0001J\u001c\u0010\u0002\u001a\u00020\u00032\u0006\u0010\u0004\u001a\u00020\u00052\n\u0010\u0006\u001a\u0006\u0012\u0002\b\u00030\u0007H&¨\u0006\b"}, d2 = {"Lcom/mikepenz/materialdrawer/util/DrawerItemViewHelper$OnDrawerItemClickListener;", "", "onItemClick", "", "view", "Landroid/view/View;", "drawerItem", "Lcom/mikepenz/materialdrawer/model/interfaces/IDrawerItem;", "materialdrawer"}, k = 1, mv = {1, 1, 16})
    public interface OnDrawerItemClickListener {
        void onItemClick(View view, IDrawerItem<?> drawerItem);
    }

    public DrawerItemViewHelper(Context mContext) {
        Intrinsics.checkParameterIsNotNull(mContext, "mContext");
        this.mContext = mContext;
        this.mDrawerItems = new ArrayList<>();
        this.mDivider = true;
    }

    public final DrawerItemViewHelper withDrawerItems(ArrayList<IDrawerItem<?>> drawerItems) {
        Intrinsics.checkParameterIsNotNull(drawerItems, "drawerItems");
        this.mDrawerItems = drawerItems;
        return this;
    }

    public final DrawerItemViewHelper withDrawerItems(IDrawerItem<?>... drawerItems) {
        Intrinsics.checkParameterIsNotNull(drawerItems, "drawerItems");
        Collections.addAll(this.mDrawerItems, (IDrawerItem[]) Arrays.copyOf(drawerItems, drawerItems.length));
        return this;
    }

    public final DrawerItemViewHelper withDivider(boolean divider) {
        this.mDivider = divider;
        return this;
    }

    public final DrawerItemViewHelper withOnDrawerItemClickListener(OnDrawerItemClickListener onDrawerItemClickListener) {
        Intrinsics.checkParameterIsNotNull(onDrawerItemClickListener, "onDrawerItemClickListener");
        this.mOnDrawerItemClickListener = onDrawerItemClickListener;
        return this;
    }

    public final View build() {
        LinearLayout linearLayout = new LinearLayout(this.mContext);
        linearLayout.setLayoutParams(new LinearLayout.LayoutParams(-1, -2));
        linearLayout.setOrientation(1);
        if (this.mDivider) {
            LinearLayout linearLayout2 = new LinearLayout(this.mContext);
            linearLayout2.setLayoutParams(new LinearLayout.LayoutParams(-1, -2));
            linearLayout2.setMinimumHeight((int) UIUtils.convertDpToPixel(1.0f, this.mContext));
            linearLayout2.setOrientation(1);
            linearLayout2.setBackgroundColor(UIUtils.getThemeColorFromAttrOrRes(this.mContext, R.attr.material_drawer_divider, R.color.material_drawer_divider));
            linearLayout.addView(linearLayout2);
        }
        for (IDrawerItem<?> iDrawerItem : this.mDrawerItems) {
            View viewGenerateView = iDrawerItem.generateView(this.mContext);
            viewGenerateView.setTag(iDrawerItem);
            if (iDrawerItem.getIsEnabled()) {
                viewGenerateView.setBackgroundResource(UIUtils.getSelectableBackgroundRes(this.mContext));
                viewGenerateView.setOnClickListener(new View.OnClickListener() { // from class: com.mikepenz.materialdrawer.util.DrawerItemViewHelper.build.1
                    @Override // android.view.View.OnClickListener
                    public final void onClick(View v) {
                        OnDrawerItemClickListener onDrawerItemClickListener = DrawerItemViewHelper.this.mOnDrawerItemClickListener;
                        if (onDrawerItemClickListener != null) {
                            Intrinsics.checkExpressionValueIsNotNull(v, "v");
                            Object tag = v.getTag(R.id.material_drawer_item);
                            if (tag == null) {
                                throw new TypeCastException("null cannot be cast to non-null type com.mikepenz.materialdrawer.model.interfaces.IDrawerItem<*>");
                            }
                            onDrawerItemClickListener.onItemClick(v, (IDrawerItem) tag);
                        }
                    }
                });
            }
            linearLayout.addView(viewGenerateView);
        }
        return linearLayout;
    }
}
