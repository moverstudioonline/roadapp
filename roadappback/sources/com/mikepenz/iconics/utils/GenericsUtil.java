package com.mikepenz.iconics.utils;

import android.content.Context;
import androidx.constraintlayout.core.motion.utils.TypedValues;
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.Iterator;
import kotlin.Metadata;
import kotlin.TypeCastException;
import kotlin.collections.CollectionsKt;
import kotlin.jvm.JvmStatic;
import kotlin.jvm.internal.Intrinsics;
import kotlin.text.StringsKt;

/* JADX INFO: compiled from: GenericsUtil.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000.\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0002\n\u0002\u0010\u0011\n\u0002\u0010\u000e\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0002\bÆ\u0002\u0018\u00002\u00020\u0001B\u0007\b\u0002¢\u0006\u0002\u0010\u0002J\u001d\u0010\u0003\u001a\n\u0012\u0006\b\u0001\u0012\u00020\u00050\u00042\u0006\u0010\u0006\u001a\u00020\u0007H\u0007¢\u0006\u0002\u0010\bJ)\u0010\u0003\u001a\b\u0012\u0004\u0012\u00020\u00050\u00042\u0006\u0010\u0006\u001a\u00020\u00072\f\u0010\t\u001a\b\u0012\u0004\u0012\u00020\n0\u0004H\u0003¢\u0006\u0002\u0010\u000bJ\u001d\u0010\f\u001a\n\u0012\u0006\b\u0001\u0012\u00020\u00050\u00042\u0006\u0010\u0006\u001a\u00020\u0007H\u0007¢\u0006\u0002\u0010\bJ)\u0010\f\u001a\b\u0012\u0004\u0012\u00020\u00050\u00042\u0006\u0010\u0006\u001a\u00020\u00072\f\u0010\t\u001a\b\u0012\u0004\u0012\u00020\n0\u0004H\u0003¢\u0006\u0002\u0010\u000bJ\u0018\u0010\r\u001a\u00020\u00052\u0006\u0010\u0006\u001a\u00020\u00072\u0006\u0010\u000e\u001a\u00020\u0005H\u0003J\u0016\u0010\u000f\u001a\b\u0012\u0002\b\u0003\u0018\u00010\u00102\u0006\u0010\u0011\u001a\u00020\u0005H\u0003¨\u0006\u0012"}, d2 = {"Lcom/mikepenz/iconics/utils/GenericsUtil;", "", "()V", "getDefinedFonts", "", "", "ctx", "Landroid/content/Context;", "(Landroid/content/Context;)[Ljava/lang/String;", "fields", "Ljava/lang/reflect/Field;", "(Landroid/content/Context;[Ljava/lang/reflect/Field;)[Ljava/lang/String;", "getDefinedProcessors", "getStringResourceByName", "resourceName", "resolveRClass", "Ljava/lang/Class;", "packageName", "iconics-core"}, k = 1, mv = {1, 1, 15})
public final class GenericsUtil {
    public static final GenericsUtil INSTANCE = new GenericsUtil();

    private GenericsUtil() {
    }

    @JvmStatic
    public static final String[] getDefinedFonts(Context ctx) {
        String[] definedFonts;
        Intrinsics.checkParameterIsNotNull(ctx, "ctx");
        String packageName = ctx.getPackageName();
        Intrinsics.checkExpressionValueIsNotNull(packageName, "ctx.packageName");
        Class<?> clsResolveRClass = resolveRClass(packageName);
        if (clsResolveRClass != null) {
            Field[] fields = clsResolveRClass.getFields();
            Intrinsics.checkExpressionValueIsNotNull(fields, "it.fields");
            definedFonts = getDefinedFonts(ctx, fields);
        } else {
            definedFonts = null;
        }
        return definedFonts != null ? definedFonts : new String[0];
    }

    @JvmStatic
    public static final String[] getDefinedProcessors(Context ctx) {
        String[] definedProcessors;
        Intrinsics.checkParameterIsNotNull(ctx, "ctx");
        String packageName = ctx.getPackageName();
        Intrinsics.checkExpressionValueIsNotNull(packageName, "ctx.packageName");
        Class<?> clsResolveRClass = resolveRClass(packageName);
        if (clsResolveRClass != null) {
            Field[] fields = clsResolveRClass.getFields();
            Intrinsics.checkExpressionValueIsNotNull(fields, "it.fields");
            definedProcessors = getDefinedProcessors(ctx, fields);
        } else {
            definedProcessors = null;
        }
        return definedProcessors != null ? definedProcessors : new String[0];
    }

    @JvmStatic
    private static final Class<?> resolveRClass(String packageName) {
        do {
            try {
                return Class.forName(packageName + ".R$string");
            } catch (ClassNotFoundException unused) {
                packageName = StringsKt.substringBeforeLast(packageName, '.', "");
            }
        } while (!StringsKt.isBlank(packageName));
        return null;
    }

    @JvmStatic
    private static final String getStringResourceByName(Context ctx, String resourceName) {
        int identifier = ctx.getResources().getIdentifier(resourceName, TypedValues.Custom.S_STRING, ctx.getPackageName());
        if (identifier == 0) {
            return "";
        }
        String string = ctx.getString(identifier);
        Intrinsics.checkExpressionValueIsNotNull(string, "ctx.getString(resId)");
        return string;
    }

    @JvmStatic
    private static final String[] getDefinedFonts(Context ctx, Field[] fields) {
        ArrayList arrayList = new ArrayList();
        for (Field field : fields) {
            String name = field.getName();
            Intrinsics.checkExpressionValueIsNotNull(name, "it.name");
            if (StringsKt.contains$default((CharSequence) name, (CharSequence) "define_font_", false, 2, (Object) null)) {
                arrayList.add(field);
            }
        }
        ArrayList arrayList2 = arrayList;
        ArrayList arrayList3 = new ArrayList(CollectionsKt.collectionSizeOrDefault(arrayList2, 10));
        Iterator it = arrayList2.iterator();
        while (it.hasNext()) {
            String name2 = ((Field) it.next()).getName();
            Intrinsics.checkExpressionValueIsNotNull(name2, "it.name");
            arrayList3.add(getStringResourceByName(ctx, name2));
        }
        Object[] array = arrayList3.toArray(new String[0]);
        if (array != null) {
            return (String[]) array;
        }
        throw new TypeCastException("null cannot be cast to non-null type kotlin.Array<T>");
    }

    @JvmStatic
    private static final String[] getDefinedProcessors(Context ctx, Field[] fields) {
        ArrayList arrayList = new ArrayList();
        for (Field field : fields) {
            String name = field.getName();
            Intrinsics.checkExpressionValueIsNotNull(name, "it.name");
            if (StringsKt.contains$default((CharSequence) name, (CharSequence) "define_processor_", false, 2, (Object) null)) {
                arrayList.add(field);
            }
        }
        ArrayList arrayList2 = arrayList;
        ArrayList arrayList3 = new ArrayList(CollectionsKt.collectionSizeOrDefault(arrayList2, 10));
        Iterator it = arrayList2.iterator();
        while (it.hasNext()) {
            String name2 = ((Field) it.next()).getName();
            Intrinsics.checkExpressionValueIsNotNull(name2, "it.name");
            arrayList3.add(getStringResourceByName(ctx, name2));
        }
        Object[] array = arrayList3.toArray(new String[0]);
        if (array != null) {
            return (String[]) array;
        }
        throw new TypeCastException("null cannot be cast to non-null type kotlin.Array<T>");
    }
}
