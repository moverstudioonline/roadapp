package com.mikepenz.materialdrawer.model;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.drawable.Drawable;
import android.view.View;
import androidx.constraintlayout.core.motion.utils.TypedValues;
import com.mikepenz.materialdrawer.holder.ColorHolder;
import com.mikepenz.materialdrawer.holder.ImageHolder;
import com.mikepenz.materialdrawer.holder.StringHolder;
import com.mikepenz.materialdrawer.model.BaseViewHolder;
import com.mikepenz.materialdrawer.util.DrawerUIUtils;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: BaseDescribeableDrawerItem.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000:\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0010\u0002\n\u0002\b\u0003\n\u0002\u0010\b\n\u0000\n\u0002\u0010\u000e\n\u0002\b\u0006\b&\u0018\u0000*\u0004\b\u0000\u0010\u0001*\b\b\u0001\u0010\u0002*\u00020\u00032\u000e\u0012\u0004\u0012\u0002H\u0001\u0012\u0004\u0012\u0002H\u00020\u0004B\u0005¢\u0006\u0002\u0010\u0005J\u0010\u0010\u0012\u001a\u00020\u00132\u0006\u0010\u0014\u001a\u00020\u0003H\u0004J\u0015\u0010\u0015\u001a\u00028\u00002\b\b\u0001\u0010\u0016\u001a\u00020\u0017¢\u0006\u0002\u0010\u0018J\u0013\u0010\u0015\u001a\u00028\u00002\u0006\u0010\u0006\u001a\u00020\u0019¢\u0006\u0002\u0010\u001aJ\u0015\u0010\u001b\u001a\u00028\u00002\b\b\u0001\u0010\u001c\u001a\u00020\u0017¢\u0006\u0002\u0010\u0018J\u0015\u0010\u001d\u001a\u00028\u00002\b\b\u0001\u0010\u001e\u001a\u00020\u0017¢\u0006\u0002\u0010\u0018R\u001c\u0010\u0006\u001a\u0004\u0018\u00010\u0007X\u0086\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b\b\u0010\t\"\u0004\b\n\u0010\u000bR\u001c\u0010\f\u001a\u0004\u0018\u00010\rX\u0086\u000e¢\u0006\u000e\n\u0000\u001a\u0004\b\u000e\u0010\u000f\"\u0004\b\u0010\u0010\u0011¨\u0006\u001f"}, d2 = {"Lcom/mikepenz/materialdrawer/model/BaseDescribeableDrawerItem;", "T", "VH", "Lcom/mikepenz/materialdrawer/model/BaseViewHolder;", "Lcom/mikepenz/materialdrawer/model/BaseDrawerItem;", "()V", "description", "Lcom/mikepenz/materialdrawer/holder/StringHolder;", "getDescription", "()Lcom/mikepenz/materialdrawer/holder/StringHolder;", "setDescription", "(Lcom/mikepenz/materialdrawer/holder/StringHolder;)V", "descriptionTextColor", "Lcom/mikepenz/materialdrawer/holder/ColorHolder;", "getDescriptionTextColor", "()Lcom/mikepenz/materialdrawer/holder/ColorHolder;", "setDescriptionTextColor", "(Lcom/mikepenz/materialdrawer/holder/ColorHolder;)V", "bindViewHelper", "", "viewHolder", "withDescription", "descriptionRes", "", "(I)Ljava/lang/Object;", "", "(Ljava/lang/String;)Ljava/lang/Object;", "withDescriptionTextColor", TypedValues.Custom.S_COLOR, "withDescriptionTextColorRes", "colorRes", "materialdrawer"}, k = 1, mv = {1, 1, 16})
public abstract class BaseDescribeableDrawerItem<T, VH extends BaseViewHolder> extends BaseDrawerItem<T, VH> {
    private StringHolder description;
    private ColorHolder descriptionTextColor;

    public final StringHolder getDescription() {
        return this.description;
    }

    public final void setDescription(StringHolder stringHolder) {
        this.description = stringHolder;
    }

    public final ColorHolder getDescriptionTextColor() {
        return this.descriptionTextColor;
    }

    public final void setDescriptionTextColor(ColorHolder colorHolder) {
        this.descriptionTextColor = colorHolder;
    }

    public final T withDescription(String description) {
        Intrinsics.checkParameterIsNotNull(description, "description");
        this.description = new StringHolder(description);
        return this;
    }

    public final T withDescription(int descriptionRes) {
        this.description = new StringHolder(descriptionRes);
        return this;
    }

    public final T withDescriptionTextColor(int color) {
        this.descriptionTextColor = ColorHolder.INSTANCE.fromColor(color);
        return this;
    }

    public final T withDescriptionTextColorRes(int colorRes) {
        this.descriptionTextColor = ColorHolder.INSTANCE.fromColorRes(colorRes);
        return this;
    }

    /* JADX WARN: Multi-variable type inference failed */
    /* JADX WARN: Type inference fix 'apply assigned field type' failed
    java.lang.UnsupportedOperationException: ArgType.getObject(), call class: class jadx.core.dex.instructions.args.ArgType$UnknownArg
    	at jadx.core.dex.instructions.args.ArgType.getObject(ArgType.java:593)
    	at jadx.core.dex.attributes.nodes.ClassTypeVarsAttr.getTypeVarsMapFor(ClassTypeVarsAttr.java:35)
    	at jadx.core.dex.nodes.utils.TypeUtils.replaceClassGenerics(TypeUtils.java:177)
    	at jadx.core.dex.visitors.typeinference.FixTypesVisitor.insertExplicitUseCast(FixTypesVisitor.java:397)
    	at jadx.core.dex.visitors.typeinference.FixTypesVisitor.tryFieldTypeWithNewCasts(FixTypesVisitor.java:359)
    	at jadx.core.dex.visitors.typeinference.FixTypesVisitor.applyFieldType(FixTypesVisitor.java:309)
    	at jadx.core.dex.visitors.typeinference.FixTypesVisitor.visit(FixTypesVisitor.java:94)
     */
    protected final void bindViewHelper(BaseViewHolder viewHolder) {
        Intrinsics.checkParameterIsNotNull(viewHolder, "viewHolder");
        View view = viewHolder.itemView;
        Intrinsics.checkExpressionValueIsNotNull(view, "viewHolder.itemView");
        Context ctx = view.getContext();
        View view2 = viewHolder.itemView;
        Intrinsics.checkExpressionValueIsNotNull(view2, "viewHolder.itemView");
        view2.setId(hashCode());
        View view3 = viewHolder.itemView;
        Intrinsics.checkExpressionValueIsNotNull(view3, "viewHolder.itemView");
        view3.setSelected(getIsSelected());
        View view4 = viewHolder.itemView;
        Intrinsics.checkExpressionValueIsNotNull(view4, "viewHolder.itemView");
        view4.setEnabled(getIsEnabled());
        Intrinsics.checkExpressionValueIsNotNull(ctx, "ctx");
        int selectedColor = getSelectedColor(ctx);
        ColorStateList textColorStateList = getTextColorStateList(getColor(ctx), getSelectedTextColor(ctx));
        int iconColor = getIconColor(ctx);
        int selectedIconColor = getSelectedIconColor(ctx);
        DrawerUIUtils.INSTANCE.themeDrawerItem(ctx, viewHolder.getView(), selectedColor, getIsSelectedBackgroundAnimated(), getShapeAppearanceModel(ctx));
        StringHolder.INSTANCE.applyTo(getName(), viewHolder.getName());
        StringHolder.INSTANCE.applyToOrHide(this.description, viewHolder.getDescription());
        viewHolder.getName().setTextColor(textColorStateList);
        ColorHolder colorHolder = this.descriptionTextColor;
        if (colorHolder != null) {
            colorHolder.applyToOr(viewHolder.getDescription(), textColorStateList);
        }
        if (getTypeface() != null) {
            viewHolder.getName().setTypeface(getTypeface());
            viewHolder.getDescription().setTypeface(getTypeface());
        }
        Drawable drawableDecideIcon = ImageHolder.INSTANCE.decideIcon(getIcon(), ctx, iconColor, getIsIconTinted(), 1);
        if (drawableDecideIcon != 0) {
            ImageHolder.INSTANCE.applyMultiIconTo(drawableDecideIcon, iconColor, ImageHolder.INSTANCE.decideIcon(getSelectedIcon(), ctx, selectedIconColor, getIsIconTinted(), 1), selectedIconColor, getIsIconTinted(), viewHolder.getIcon());
        } else {
            ImageHolder.INSTANCE.applyDecidedIconOrSetGone((ImageHolder) drawableDecideIcon, viewHolder.getIcon(), iconColor, getIsIconTinted(), 1);
        }
        DrawerUIUtils.INSTANCE.setDrawerVerticalPadding(viewHolder.getView(), getLevel());
    }
}
