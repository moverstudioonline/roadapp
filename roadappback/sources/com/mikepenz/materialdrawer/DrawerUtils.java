package com.mikepenz.materialdrawer;

import android.content.Context;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.RelativeLayout;
import androidx.drawerlayout.widget.DrawerLayout;
import androidx.recyclerview.widget.RecyclerView;
import com.mikepenz.materialdrawer.model.ContainerDrawerItem;
import com.mikepenz.materialdrawer.model.interfaces.IDrawerItem;
import com.mikepenz.materialdrawer.util.DrawerUIUtils;
import com.mikepenz.materialize.util.UIUtils;
import com.mikepenz.materialize.view.ScrimInsetsRelativeLayout;
import java.util.List;
import kotlin.Metadata;
import kotlin.TypeCastException;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: DrawerUtils.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000`\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0002\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010 \n\u0002\b\u0002\n\u0002\u0010\t\n\u0000\n\u0002\u0010\b\n\u0002\b\u0006\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0006\bÀ\u0002\u0018\u00002\u00020\u0001B\u0007\b\u0002¢\u0006\u0002\u0010\u0002J\u0018\u0010\u0003\u001a\u00020\u00042\u0006\u0010\u0005\u001a\u00020\u00062\u0006\u0010\u0007\u001a\u00020\bH\u0002J\u001e\u0010\t\u001a\u00020\b2\u0006\u0010\u0005\u001a\u00020\u00062\u0006\u0010\n\u001a\u00020\u000b2\u0006\u0010\f\u001a\u00020\rJ\u001e\u0010\u000e\u001a\u00020\u00042\u0006\u0010\n\u001a\u00020\u000b2\u0006\u0010\u000f\u001a\u00020\b2\u0006\u0010\f\u001a\u00020\rJ(\u0010\u0010\u001a\b\u0012\u0002\b\u0003\u0018\u00010\u00112\u0010\u0010\u0012\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\u00110\u00132\b\u0010\u0014\u001a\u0004\u0018\u00010\u0001J&\u0010\u0010\u001a\b\u0012\u0002\b\u0003\u0018\u00010\u00112\u0010\u0010\u0012\u001a\f\u0012\b\u0012\u0006\u0012\u0002\b\u00030\u00110\u00132\u0006\u0010\u0015\u001a\u00020\u0016J\u0016\u0010\u0017\u001a\u00020\u00182\u0006\u0010\n\u001a\u00020\u000b2\u0006\u0010\u0015\u001a\u00020\u0016J\u0016\u0010\u0019\u001a\u00020\u00182\u0006\u0010\n\u001a\u00020\u000b2\u0006\u0010\u0015\u001a\u00020\u0016J\u0016\u0010\u001a\u001a\u00020\u00042\u0006\u0010\n\u001a\u00020\u000b2\u0006\u0010\f\u001a\u00020\rJ\u000e\u0010\u001b\u001a\u00020\u00042\u0006\u0010\n\u001a\u00020\u000bJ1\u0010\u001c\u001a\u00020\u00042\u0006\u0010\n\u001a\u00020\u000b2\n\u0010\u001d\u001a\u0006\u0012\u0002\b\u00030\u00112\u0006\u0010\u001e\u001a\u00020\u001f2\b\u0010 \u001a\u0004\u0018\u00010!¢\u0006\u0002\u0010\"J\u001c\u0010#\u001a\u0004\u0018\u00010$2\u0006\u0010\n\u001a\u00020\u000b2\b\u0010%\u001a\u0004\u0018\u00010$H\u0007J\u000e\u0010&\u001a\u00020\u00042\u0006\u0010\n\u001a\u00020\u000bJ%\u0010'\u001a\u00020\u00042\u0006\u0010\n\u001a\u00020\u000b2\u0006\u0010(\u001a\u00020\u00182\b\u0010 \u001a\u0004\u0018\u00010!¢\u0006\u0002\u0010)¨\u0006*"}, d2 = {"Lcom/mikepenz/materialdrawer/DrawerUtils;", "", "()V", "addStickyFooterDivider", "", "ctx", "Landroid/content/Context;", "footerView", "Landroid/view/ViewGroup;", "buildStickyDrawerItemFooter", "drawer", "Lcom/mikepenz/materialdrawer/DrawerBuilder;", "onClickListener", "Landroid/view/View$OnClickListener;", "fillStickyDrawerItemFooter", "container", "getDrawerItem", "Lcom/mikepenz/materialdrawer/model/interfaces/IDrawerItem;", "drawerItems", "", "tag", "identifier", "", "getPositionByIdentifier", "", "getStickyFooterPositionByIdentifier", "handleFooterView", "handleHeaderView", "onFooterDrawerItemClick", "drawerItem", "v", "Landroid/view/View;", "fireOnClick", "", "(Lcom/mikepenz/materialdrawer/DrawerBuilder;Lcom/mikepenz/materialdrawer/model/interfaces/IDrawerItem;Landroid/view/View;Ljava/lang/Boolean;)V", "processDrawerLayoutParams", "Landroidx/drawerlayout/widget/DrawerLayout$LayoutParams;", "params", "rebuildStickyFooterView", "setStickyFooterSelection", "_position", "(Lcom/mikepenz/materialdrawer/DrawerBuilder;ILjava/lang/Boolean;)V", "materialdrawer"}, k = 1, mv = {1, 1, 16})
public final class DrawerUtils {
    public static final DrawerUtils INSTANCE = new DrawerUtils();

    private DrawerUtils() {
    }

    /* JADX WARN: Removed duplicated region for block: B:30:0x007e  */
    /*
        Code decompiled incorrectly, please refer to instructions dump.
        To view partially-correct code enable 'Show inconsistent code' option in preferences
    */
    public final void onFooterDrawerItemClick(com.mikepenz.materialdrawer.DrawerBuilder r6, com.mikepenz.materialdrawer.model.interfaces.IDrawerItem<?> r7, android.view.View r8, java.lang.Boolean r9) {
        /*
            r5 = this;
            java.lang.String r0 = "drawer"
            kotlin.jvm.internal.Intrinsics.checkParameterIsNotNull(r6, r0)
            java.lang.String r0 = "drawerItem"
            kotlin.jvm.internal.Intrinsics.checkParameterIsNotNull(r7, r0)
            java.lang.String r0 = "v"
            kotlin.jvm.internal.Intrinsics.checkParameterIsNotNull(r8, r0)
            boolean r0 = r7 instanceof com.mikepenz.materialdrawer.model.interfaces.Selectable
            r1 = 0
            if (r0 == 0) goto L1a
            boolean r0 = r7.getIsSelectable()
            if (r0 == 0) goto L5d
        L1a:
            r6.resetStickyFooterSelection$materialdrawer()
            r0 = 1
            r8.setActivated(r0)
            r8.setSelected(r0)
            com.mikepenz.fastadapter.select.SelectExtension r0 = r6.getSelectExtension$materialdrawer()
            r0.deselect()
            android.view.ViewGroup r0 = r6.getMStickyFooterView()
            if (r0 == 0) goto L5d
            android.view.ViewGroup r0 = r6.getMStickyFooterView()
            boolean r0 = r0 instanceof android.widget.LinearLayout
            if (r0 == 0) goto L5d
            android.view.ViewGroup r0 = r6.getMStickyFooterView()
            if (r0 == 0) goto L55
            android.widget.LinearLayout r0 = (android.widget.LinearLayout) r0
            int r2 = r0.getChildCount()
            r3 = 0
        L46:
            if (r3 >= r2) goto L5d
            android.view.View r4 = r0.getChildAt(r3)
            if (r4 != r8) goto L52
            r6.setMCurrentStickyFooterSelection$materialdrawer(r3)
            goto L5d
        L52:
            int r3 = r3 + 1
            goto L46
        L55:
            kotlin.TypeCastException r6 = new kotlin.TypeCastException
            java.lang.String r7 = "null cannot be cast to non-null type android.widget.LinearLayout"
            r6.<init>(r7)
            throw r6
        L5d:
            if (r9 == 0) goto L97
            boolean r9 = r9.booleanValue()
            if (r9 == 0) goto L92
            boolean r9 = r7 instanceof com.mikepenz.materialdrawer.model.AbstractDrawerItem
            r0 = -1
            if (r9 == 0) goto L7e
            r9 = r7
            com.mikepenz.materialdrawer.model.AbstractDrawerItem r9 = (com.mikepenz.materialdrawer.model.AbstractDrawerItem) r9
            com.mikepenz.materialdrawer.Drawer$OnDrawerItemClickListener r2 = r9.getOnDrawerItemClickListener()
            if (r2 == 0) goto L7e
            com.mikepenz.materialdrawer.Drawer$OnDrawerItemClickListener r9 = r9.getOnDrawerItemClickListener()
            if (r9 == 0) goto L7e
            boolean r9 = r9.onItemClick(r8, r0, r7)
            goto L7f
        L7e:
            r9 = 0
        L7f:
            com.mikepenz.materialdrawer.Drawer$OnDrawerItemClickListener r2 = r6.getMOnDrawerItemClickListener()
            if (r2 == 0) goto L91
            com.mikepenz.materialdrawer.Drawer$OnDrawerItemClickListener r9 = r6.getMOnDrawerItemClickListener()
            if (r9 == 0) goto L92
            boolean r7 = r9.onItemClick(r8, r0, r7)
            r1 = r7
            goto L92
        L91:
            r1 = r9
        L92:
            if (r1 != 0) goto L97
            r6.closeDrawerDelayed$materialdrawer()
        L97:
            return
        */
        throw new UnsupportedOperationException("Method not decompiled: com.mikepenz.materialdrawer.DrawerUtils.onFooterDrawerItemClick(com.mikepenz.materialdrawer.DrawerBuilder, com.mikepenz.materialdrawer.model.interfaces.IDrawerItem, android.view.View, java.lang.Boolean):void");
    }

    public final void setStickyFooterSelection(DrawerBuilder drawer, int _position, Boolean fireOnClick) {
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        if (_position <= -1 || drawer.getMStickyFooterView() == null || !(drawer.getMStickyFooterView() instanceof LinearLayout)) {
            return;
        }
        ViewGroup mStickyFooterView = drawer.getMStickyFooterView();
        if (mStickyFooterView == null) {
            throw new TypeCastException("null cannot be cast to non-null type android.widget.LinearLayout");
        }
        LinearLayout linearLayout = (LinearLayout) mStickyFooterView;
        if (drawer.getMStickyFooterDivider()) {
            _position++;
        }
        if (linearLayout.getChildCount() <= _position || _position < 0) {
            return;
        }
        Object tag = linearLayout.getChildAt(_position).getTag(R.id.material_drawer_item);
        if (tag == null) {
            throw new TypeCastException("null cannot be cast to non-null type com.mikepenz.materialdrawer.model.interfaces.IDrawerItem<*>");
        }
        View childAt = linearLayout.getChildAt(_position);
        Intrinsics.checkExpressionValueIsNotNull(childAt, "footer.getChildAt(position)");
        onFooterDrawerItemClick(drawer, (IDrawerItem) tag, childAt, fireOnClick);
    }

    public final int getPositionByIdentifier(DrawerBuilder drawer, long identifier) {
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        if (identifier == -1) {
            return -1;
        }
        int globalSize = drawer.getAdapter$materialdrawer().getGlobalSize();
        for (int i = 0; i < globalSize; i++) {
            IDrawerItem iDrawerItem = (IDrawerItem) drawer.getAdapter$materialdrawer().getItem(i);
            if (iDrawerItem != null && iDrawerItem.getIdentifier() == identifier) {
                return i;
            }
        }
        return -1;
    }

    public final IDrawerItem<?> getDrawerItem(List<? extends IDrawerItem<?>> drawerItems, long identifier) {
        Intrinsics.checkParameterIsNotNull(drawerItems, "drawerItems");
        if (identifier == -1) {
            return null;
        }
        for (IDrawerItem<?> iDrawerItem : drawerItems) {
            if (iDrawerItem.getIdentifier() == identifier) {
                return iDrawerItem;
            }
        }
        return null;
    }

    public final IDrawerItem<?> getDrawerItem(List<? extends IDrawerItem<?>> drawerItems, Object tag) {
        Intrinsics.checkParameterIsNotNull(drawerItems, "drawerItems");
        if (tag == null) {
            return null;
        }
        for (IDrawerItem<?> iDrawerItem : drawerItems) {
            if (Intrinsics.areEqual(tag, iDrawerItem.getTag())) {
                return iDrawerItem;
            }
        }
        return null;
    }

    public final int getStickyFooterPositionByIdentifier(DrawerBuilder drawer, long identifier) {
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        if (identifier == -1 || drawer.getMStickyFooterView() == null || !(drawer.getMStickyFooterView() instanceof LinearLayout)) {
            return -1;
        }
        ViewGroup mStickyFooterView = drawer.getMStickyFooterView();
        if (mStickyFooterView == null) {
            throw new TypeCastException("null cannot be cast to non-null type android.widget.LinearLayout");
        }
        LinearLayout linearLayout = (LinearLayout) mStickyFooterView;
        int childCount = linearLayout.getChildCount();
        int i = 0;
        for (int i2 = 0; i2 < childCount; i2++) {
            Object tag = linearLayout.getChildAt(i2).getTag(R.id.material_drawer_item);
            if (tag == null && drawer.getMStickyFooterDivider()) {
                i++;
            }
            if (tag != null && (tag instanceof IDrawerItem) && ((IDrawerItem) tag).getIdentifier() == identifier) {
                return i2 - i;
            }
        }
        return -1;
    }

    public final void handleHeaderView(DrawerBuilder drawer) {
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        AccountHeader mAccountHeader = drawer.getMAccountHeader();
        if (mAccountHeader != null) {
            if (drawer.getMAccountHeaderSticky()) {
                drawer.setMStickyHeaderView$materialdrawer(mAccountHeader.getView());
            } else {
                drawer.setMHeaderView$materialdrawer(mAccountHeader.getView());
                drawer.setMHeaderDivider$materialdrawer(mAccountHeader.getAccountHeaderBuilder().getDividerBelowHeader());
                drawer.setMHeaderPadding$materialdrawer(mAccountHeader.getAccountHeaderBuilder().getPaddingBelowHeader());
            }
        }
        View mStickyHeaderView = drawer.getMStickyHeaderView();
        if (mStickyHeaderView != null) {
            RelativeLayout.LayoutParams layoutParams = new RelativeLayout.LayoutParams(-1, -2);
            layoutParams.addRule(10, 1);
            mStickyHeaderView.setId(R.id.material_drawer_sticky_header);
            drawer.getMSliderLayout$materialdrawer().addView(mStickyHeaderView, 0, layoutParams);
            ViewGroup.LayoutParams layoutParams2 = drawer.getMRecyclerView$materialdrawer().getLayoutParams();
            if (layoutParams2 == null) {
                throw new TypeCastException("null cannot be cast to non-null type android.widget.RelativeLayout.LayoutParams");
            }
            RelativeLayout.LayoutParams layoutParams3 = (RelativeLayout.LayoutParams) layoutParams2;
            layoutParams3.addRule(3, R.id.material_drawer_sticky_header);
            drawer.getMRecyclerView$materialdrawer().setLayoutParams(layoutParams3);
            mStickyHeaderView.setBackgroundColor(UIUtils.getThemeColorFromAttrOrRes(drawer.getMActivity(), R.attr.material_drawer_background, R.color.material_drawer_background));
            if (drawer.getMStickyHeaderShadow()) {
                mStickyHeaderView.setElevation(UIUtils.convertDpToPixel(4.0f, drawer.getMActivity()));
            }
            drawer.getMRecyclerView$materialdrawer().setPadding(0, 0, 0, 0);
        }
        View mHeaderView = drawer.getMHeaderView();
        if (mHeaderView != null) {
            if (drawer.getMHeaderPadding()) {
                drawer.getHeaderAdapter$materialdrawer().add(new ContainerDrawerItem().withView(mHeaderView).withHeight(drawer.getMHeiderHeight()).withDivider(drawer.getMHeaderDivider()).withViewPosition(ContainerDrawerItem.Position.TOP));
            } else {
                drawer.getHeaderAdapter$materialdrawer().add(new ContainerDrawerItem().withView(mHeaderView).withHeight(drawer.getMHeiderHeight()).withDivider(drawer.getMHeaderDivider()).withViewPosition(ContainerDrawerItem.Position.NONE));
            }
            drawer.getMRecyclerView$materialdrawer().setPadding(drawer.getMRecyclerView$materialdrawer().getPaddingLeft(), 0, drawer.getMRecyclerView$materialdrawer().getPaddingRight(), drawer.getMRecyclerView$materialdrawer().getPaddingBottom());
        }
    }

    public final void rebuildStickyFooterView(final DrawerBuilder drawer) {
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        ViewGroup mStickyFooterView = drawer.getMStickyFooterView();
        if (mStickyFooterView != null) {
            mStickyFooterView.removeAllViews();
            if (drawer.getMStickyFooterDivider()) {
                DrawerUtils drawerUtils = INSTANCE;
                Context context = mStickyFooterView.getContext();
                Intrinsics.checkExpressionValueIsNotNull(context, "it.context");
                drawerUtils.addStickyFooterDivider(context, mStickyFooterView);
            }
            INSTANCE.fillStickyDrawerItemFooter(drawer, mStickyFooterView, new View.OnClickListener() { // from class: com.mikepenz.materialdrawer.DrawerUtils$rebuildStickyFooterView$$inlined$let$lambda$1
                @Override // android.view.View.OnClickListener
                public final void onClick(View v) {
                    Object tag = v.getTag(R.id.material_drawer_item);
                    if (tag == null) {
                        throw new TypeCastException("null cannot be cast to non-null type com.mikepenz.materialdrawer.model.interfaces.IDrawerItem<*>");
                    }
                    DrawerUtils drawerUtils2 = DrawerUtils.INSTANCE;
                    DrawerBuilder drawerBuilder = drawer;
                    Intrinsics.checkExpressionValueIsNotNull(v, "v");
                    drawerUtils2.onFooterDrawerItemClick(drawerBuilder, (IDrawerItem) tag, v, true);
                }
            });
            mStickyFooterView.setVisibility(0);
        } else {
            INSTANCE.handleFooterView(drawer, new View.OnClickListener() { // from class: com.mikepenz.materialdrawer.DrawerUtils$rebuildStickyFooterView$$inlined$run$lambda$1
                @Override // android.view.View.OnClickListener
                public final void onClick(View v) {
                    Object tag = v.getTag(R.id.material_drawer_item);
                    if (tag == null) {
                        throw new TypeCastException("null cannot be cast to non-null type com.mikepenz.materialdrawer.model.interfaces.IDrawerItem<*>");
                    }
                    DrawerUtils drawerUtils2 = DrawerUtils.INSTANCE;
                    DrawerBuilder drawerBuilder = drawer;
                    Intrinsics.checkExpressionValueIsNotNull(v, "v");
                    drawerUtils2.onFooterDrawerItemClick(drawerBuilder, (IDrawerItem) tag, v, true);
                }
            });
        }
        setStickyFooterSelection(drawer, drawer.getMCurrentStickyFooterSelection(), false);
    }

    public final void handleFooterView(DrawerBuilder drawer, View.OnClickListener onClickListener) {
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        Intrinsics.checkParameterIsNotNull(onClickListener, "onClickListener");
        Context ctx = drawer.getMSliderLayout$materialdrawer().getContext();
        if (drawer.getMStickyDrawerItems$materialdrawer().size() > 0) {
            DrawerUtils drawerUtils = INSTANCE;
            Intrinsics.checkExpressionValueIsNotNull(ctx, "ctx");
            drawer.setMStickyFooterView$materialdrawer(drawerUtils.buildStickyDrawerItemFooter(ctx, drawer, onClickListener));
        }
        ViewGroup mStickyFooterView = drawer.getMStickyFooterView();
        if (mStickyFooterView != null) {
            RelativeLayout.LayoutParams layoutParams = new RelativeLayout.LayoutParams(-1, -2);
            layoutParams.addRule(12, 1);
            mStickyFooterView.setId(R.id.material_drawer_sticky_footer);
            drawer.getMSliderLayout$materialdrawer().addView(mStickyFooterView, layoutParams);
            if (drawer.getMTranslucentNavigationBar() || drawer.getMFullscreen()) {
                mStickyFooterView.setPadding(0, 0, 0, UIUtils.getNavigationBarHeight(ctx));
            }
            ViewGroup.LayoutParams layoutParams2 = drawer.getMRecyclerView$materialdrawer().getLayoutParams();
            if (layoutParams2 == null) {
                throw new TypeCastException("null cannot be cast to non-null type android.widget.RelativeLayout.LayoutParams");
            }
            RelativeLayout.LayoutParams layoutParams3 = (RelativeLayout.LayoutParams) layoutParams2;
            layoutParams3.addRule(2, R.id.material_drawer_sticky_footer);
            drawer.getMRecyclerView$materialdrawer().setLayoutParams(layoutParams3);
            if (drawer.getMStickyFooterShadow()) {
                View view = new View(ctx);
                view.setBackgroundResource(R.drawable.material_drawer_shadow_top);
                ScrimInsetsRelativeLayout mSliderLayout$materialdrawer = drawer.getMSliderLayout$materialdrawer();
                Intrinsics.checkExpressionValueIsNotNull(ctx, "ctx");
                mSliderLayout$materialdrawer.addView(view, -1, ctx.getResources().getDimensionPixelSize(R.dimen.material_drawer_sticky_footer_elevation));
                ViewGroup.LayoutParams layoutParams4 = view.getLayoutParams();
                if (layoutParams4 == null) {
                    throw new TypeCastException("null cannot be cast to non-null type android.widget.RelativeLayout.LayoutParams");
                }
                RelativeLayout.LayoutParams layoutParams5 = (RelativeLayout.LayoutParams) layoutParams4;
                layoutParams5.addRule(2, R.id.material_drawer_sticky_footer);
                view.setLayoutParams(layoutParams5);
                drawer.setMStickyFooterShadowView$materialdrawer(view);
            }
            RecyclerView mRecyclerView$materialdrawer = drawer.getMRecyclerView$materialdrawer();
            int paddingLeft = drawer.getMRecyclerView$materialdrawer().getPaddingLeft();
            int paddingTop = drawer.getMRecyclerView$materialdrawer().getPaddingTop();
            int paddingRight = drawer.getMRecyclerView$materialdrawer().getPaddingRight();
            Intrinsics.checkExpressionValueIsNotNull(ctx, "ctx");
            mRecyclerView$materialdrawer.setPadding(paddingLeft, paddingTop, paddingRight, ctx.getResources().getDimensionPixelSize(R.dimen.material_drawer_padding));
        }
        View mFooterView = drawer.getMFooterView();
        if (mFooterView != null) {
            if (drawer.getMFooterDivider()) {
                drawer.getFooterAdapter$materialdrawer().add(new ContainerDrawerItem().withView(mFooterView).withViewPosition(ContainerDrawerItem.Position.BOTTOM));
            } else {
                drawer.getFooterAdapter$materialdrawer().add(new ContainerDrawerItem().withView(mFooterView).withViewPosition(ContainerDrawerItem.Position.NONE));
            }
        }
    }

    public final ViewGroup buildStickyDrawerItemFooter(Context ctx, DrawerBuilder drawer, View.OnClickListener onClickListener) {
        Intrinsics.checkParameterIsNotNull(ctx, "ctx");
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        Intrinsics.checkParameterIsNotNull(onClickListener, "onClickListener");
        LinearLayout linearLayout = new LinearLayout(ctx);
        linearLayout.setLayoutParams(new LinearLayout.LayoutParams(-1, -2));
        linearLayout.setOrientation(1);
        linearLayout.setBackgroundColor(UIUtils.getThemeColorFromAttrOrRes(ctx, R.attr.material_drawer_background, R.color.material_drawer_background));
        if (drawer.getMStickyFooterDivider()) {
            addStickyFooterDivider(ctx, linearLayout);
        }
        LinearLayout linearLayout2 = linearLayout;
        fillStickyDrawerItemFooter(drawer, linearLayout2, onClickListener);
        return linearLayout2;
    }

    private final void addStickyFooterDivider(Context ctx, ViewGroup footerView) {
        LinearLayout linearLayout = new LinearLayout(ctx);
        LinearLayout.LayoutParams layoutParams = new LinearLayout.LayoutParams(-1, -2);
        linearLayout.setMinimumHeight((int) UIUtils.convertDpToPixel(1.0f, ctx));
        linearLayout.setOrientation(1);
        linearLayout.setBackgroundColor(UIUtils.getThemeColorFromAttrOrRes(ctx, R.attr.material_drawer_divider, R.color.material_drawer_divider));
        footerView.addView(linearLayout, layoutParams);
    }

    public final void fillStickyDrawerItemFooter(DrawerBuilder drawer, ViewGroup container, View.OnClickListener onClickListener) {
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        Intrinsics.checkParameterIsNotNull(container, "container");
        Intrinsics.checkParameterIsNotNull(onClickListener, "onClickListener");
        for (IDrawerItem<?> iDrawerItem : drawer.getMStickyDrawerItems$materialdrawer()) {
            Context context = container.getContext();
            Intrinsics.checkExpressionValueIsNotNull(context, "container.context");
            View viewGenerateView = iDrawerItem.generateView(context, container);
            viewGenerateView.setTag(iDrawerItem);
            if (iDrawerItem.getIsEnabled()) {
                viewGenerateView.setOnClickListener(onClickListener);
            }
            container.addView(viewGenerateView);
            DrawerUIUtils.INSTANCE.setDrawerVerticalPadding(viewGenerateView);
        }
        container.setPadding(0, 0, 0, 0);
    }

    public final DrawerLayout.LayoutParams processDrawerLayoutParams(DrawerBuilder drawer, DrawerLayout.LayoutParams params) {
        Intrinsics.checkParameterIsNotNull(drawer, "drawer");
        if (params != null) {
            Context ctx = drawer.getMDrawerLayout$materialdrawer().getContext();
            if (drawer.getMDrawerGravity() == 5 || drawer.getMDrawerGravity() == 8388613) {
                params.rightMargin = 0;
                params.setMarginEnd(0);
                Intrinsics.checkExpressionValueIsNotNull(ctx, "ctx");
                params.leftMargin = ctx.getResources().getDimensionPixelSize(R.dimen.material_drawer_margin);
                params.setMarginEnd(ctx.getResources().getDimensionPixelSize(R.dimen.material_drawer_margin));
            }
            if (drawer.getMDrawerWidth() > -1) {
                params.width = drawer.getMDrawerWidth();
                return params;
            }
            DrawerUIUtils drawerUIUtils = DrawerUIUtils.INSTANCE;
            Intrinsics.checkExpressionValueIsNotNull(ctx, "ctx");
            params.width = drawerUIUtils.getOptimalDrawerWidth(ctx);
        }
        return params;
    }
}
