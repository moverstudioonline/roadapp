package com.mikepenz.iconics.utils;

import android.content.Context;
import android.util.AttributeSet;
import android.view.Menu;
import android.view.MenuInflater;
import android.view.MenuItem;
import com.mikepenz.iconics.IconicsDrawable;
import com.mikepenz.iconics.context.IconicsAttrsApplier;
import java.util.LinkedHashMap;
import kotlin.Metadata;
import kotlin.jvm.JvmStatic;
import kotlin.jvm.internal.Intrinsics;
import kotlin.text.StringsKt;
import org.xmlpull.v1.XmlPullParser;

/* JADX INFO: compiled from: IconicsMenuInflaterUtil.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000V\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0010\u000e\n\u0002\b\u0002\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\b\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0003\bÆ\u0002\u0018\u00002\u00020\u0001B\u0007\b\u0002¢\u0006\u0002\u0010\u0002J2\u0010\u000b\u001a\u00020\f2\u0006\u0010\r\u001a\u00020\u000e2\u0006\u0010\u000f\u001a\u00020\u00102\u0006\u0010\u0011\u001a\u00020\u00122\u0006\u0010\u0013\u001a\u00020\u00142\b\b\u0002\u0010\u0015\u001a\u00020\u0016H\u0007J \u0010\u0017\u001a\u00020\f2\u0006\u0010\u000f\u001a\u00020\u00102\u0006\u0010\u0018\u001a\u00020\u00192\u0006\u0010\u0013\u001a\u00020\u0014H\u0003J0\u0010\u001a\u001a\u00020\f2\u0006\u0010\u000f\u001a\u00020\u00102\u0006\u0010\u0018\u001a\u00020\u00192\u0006\u0010\u001b\u001a\u00020\u001c2\u0006\u0010\u0013\u001a\u00020\u00142\u0006\u0010\u0015\u001a\u00020\u0016H\u0003J*\u0010\u001d\u001a\u00020\f2\u0006\u0010\u000f\u001a\u00020\u00102\u0006\u0010\u0011\u001a\u00020\u00122\u0006\u0010\u0013\u001a\u00020\u00142\b\b\u0002\u0010\u0015\u001a\u00020\u0016H\u0007J\f\u0010\u001e\u001a\u00020\u0012*\u00020\u001cH\u0003R\u0018\u0010\u0003\u001a\u00060\u0004j\u0002`\u00058BX\u0082\u0004¢\u0006\u0006\u001a\u0004\b\u0006\u0010\u0007R\u000e\u0010\b\u001a\u00020\tX\u0082T¢\u0006\u0002\n\u0000R\u000e\u0010\n\u001a\u00020\tX\u0082T¢\u0006\u0002\n\u0000¨\u0006\u001f"}, d2 = {"Lcom/mikepenz/iconics/utils/IconicsMenuInflaterUtil;", "", "()V", "EOD", "Ljava/lang/RuntimeException;", "Lkotlin/RuntimeException;", "getEOD", "()Ljava/lang/RuntimeException;", "XML_ITEM", "", "XML_MENU", "inflate", "", "inflater", "Landroid/view/MenuInflater;", "context", "Landroid/content/Context;", "menuId", "", IconicsMenuInflaterUtil.XML_MENU, "Landroid/view/Menu;", "checkSubMenus", "", "parseItem", "attrs", "Landroid/util/AttributeSet;", "parseMenu", "parser", "Lorg/xmlpull/v1/XmlPullParser;", "parseXmlAndSetIconicsDrawables", "skipToStartMenu", "iconics-core"}, k = 1, mv = {1, 1, 15})
public final class IconicsMenuInflaterUtil {
    public static final IconicsMenuInflaterUtil INSTANCE = new IconicsMenuInflaterUtil();
    private static final String XML_ITEM = "item";
    private static final String XML_MENU = "menu";

    @JvmStatic
    public static final void inflate(MenuInflater menuInflater, Context context, int i, Menu menu) {
        inflate$default(menuInflater, context, i, menu, false, 16, null);
    }

    @JvmStatic
    public static final void parseXmlAndSetIconicsDrawables(Context context, int i, Menu menu) {
        parseXmlAndSetIconicsDrawables$default(context, i, menu, false, 8, null);
    }

    private IconicsMenuInflaterUtil() {
    }

    private final RuntimeException getEOD() {
        return new RuntimeException("Unexpected end of document");
    }

    public static /* synthetic */ void inflate$default(MenuInflater menuInflater, Context context, int i, Menu menu, boolean z, int i2, Object obj) {
        if ((i2 & 16) != 0) {
            z = false;
        }
        inflate(menuInflater, context, i, menu, z);
    }

    @JvmStatic
    public static final void inflate(MenuInflater inflater, Context context, int menuId, Menu menu, boolean checkSubMenus) {
        Intrinsics.checkParameterIsNotNull(inflater, "inflater");
        Intrinsics.checkParameterIsNotNull(context, "context");
        Intrinsics.checkParameterIsNotNull(menu, "menu");
        inflater.inflate(menuId, menu);
        parseXmlAndSetIconicsDrawables(context, menuId, menu, checkSubMenus);
    }

    public static /* synthetic */ void parseXmlAndSetIconicsDrawables$default(Context context, int i, Menu menu, boolean z, int i2, Object obj) {
        if ((i2 & 8) != 0) {
            z = false;
        }
        parseXmlAndSetIconicsDrawables(context, i, menu, z);
    }

    /* JADX WARN: Removed duplicated region for block: B:12:0x0044 A[PHI: r1
      0x0044: PHI (r1v4 'it' android.content.res.XmlResourceParser) = (r1v3 'it' android.content.res.XmlResourceParser), (r1v5 'it' android.content.res.XmlResourceParser) binds: [B:15:0x0052, B:11:0x0042] A[DONT_GENERATE, DONT_INLINE]] */
    @kotlin.jvm.JvmStatic
    /*
        Code decompiled incorrectly, please refer to instructions dump.
        To view partially-correct code enable 'Show inconsistent code' option in preferences
    */
    public static final void parseXmlAndSetIconicsDrawables(android.content.Context r4, int r5, android.view.Menu r6, boolean r7) {
        /*
            java.lang.String r0 = "Error while parse menu"
            java.lang.String r1 = "context"
            kotlin.jvm.internal.Intrinsics.checkParameterIsNotNull(r4, r1)
            java.lang.String r1 = "menu"
            kotlin.jvm.internal.Intrinsics.checkParameterIsNotNull(r6, r1)
            r1 = 0
            r2 = r1
            android.content.res.XmlResourceParser r2 = (android.content.res.XmlResourceParser) r2
            r2 = 6
            android.content.res.Resources r3 = r4.getResources()     // Catch: java.lang.Throwable -> L36 java.io.IOException -> L38 org.xmlpull.v1.XmlPullParserException -> L48
            android.content.res.XmlResourceParser r1 = r3.getLayout(r5)     // Catch: java.lang.Throwable -> L36 java.io.IOException -> L38 org.xmlpull.v1.XmlPullParserException -> L48
            r5 = r1
            org.xmlpull.v1.XmlPullParser r5 = (org.xmlpull.v1.XmlPullParser) r5     // Catch: java.lang.Throwable -> L36 java.io.IOException -> L38 org.xmlpull.v1.XmlPullParserException -> L48
            android.util.AttributeSet r5 = android.util.Xml.asAttributeSet(r5)     // Catch: java.lang.Throwable -> L36 java.io.IOException -> L38 org.xmlpull.v1.XmlPullParserException -> L48
            java.lang.String r3 = "Xml.asAttributeSet(it)"
            kotlin.jvm.internal.Intrinsics.checkExpressionValueIsNotNull(r5, r3)     // Catch: java.lang.Throwable -> L36 java.io.IOException -> L38 org.xmlpull.v1.XmlPullParserException -> L48
            java.lang.String r3 = "it"
            kotlin.jvm.internal.Intrinsics.checkExpressionValueIsNotNull(r1, r3)     // Catch: java.lang.Throwable -> L36 java.io.IOException -> L38 org.xmlpull.v1.XmlPullParserException -> L48
            r3 = r1
            org.xmlpull.v1.XmlPullParser r3 = (org.xmlpull.v1.XmlPullParser) r3     // Catch: java.lang.Throwable -> L36 java.io.IOException -> L38 org.xmlpull.v1.XmlPullParserException -> L48
            parseMenu(r4, r5, r3, r6, r7)     // Catch: java.lang.Throwable -> L36 java.io.IOException -> L38 org.xmlpull.v1.XmlPullParserException -> L48
            if (r1 == 0) goto L55
            r1.close()
            return
        L36:
            r4 = move-exception
            goto L56
        L38:
            r4 = move-exception
            com.mikepenz.iconics.utils.IconicsLogger r5 = com.mikepenz.iconics.Iconics.logger     // Catch: java.lang.Throwable -> L36
            java.lang.String r6 = com.mikepenz.iconics.Iconics.TAG     // Catch: java.lang.Throwable -> L36
            java.lang.Throwable r4 = (java.lang.Throwable) r4     // Catch: java.lang.Throwable -> L36
            r5.log(r2, r6, r0, r4)     // Catch: java.lang.Throwable -> L36
            if (r1 == 0) goto L55
        L44:
            r1.close()
            goto L55
        L48:
            r4 = move-exception
            com.mikepenz.iconics.utils.IconicsLogger r5 = com.mikepenz.iconics.Iconics.logger     // Catch: java.lang.Throwable -> L36
            java.lang.String r6 = com.mikepenz.iconics.Iconics.TAG     // Catch: java.lang.Throwable -> L36
            java.lang.Throwable r4 = (java.lang.Throwable) r4     // Catch: java.lang.Throwable -> L36
            r5.log(r2, r6, r0, r4)     // Catch: java.lang.Throwable -> L36
            if (r1 == 0) goto L55
            goto L44
        L55:
            return
        L56:
            if (r1 == 0) goto L5b
            r1.close()
        L5b:
            throw r4
        */
        throw new UnsupportedOperationException("Method not decompiled: com.mikepenz.iconics.utils.IconicsMenuInflaterUtil.parseXmlAndSetIconicsDrawables(android.content.Context, int, android.view.Menu, boolean):void");
    }

    /* JADX WARN: Removed duplicated region for block: B:32:0x0066  */
    @kotlin.jvm.JvmStatic
    /*
        Code decompiled incorrectly, please refer to instructions dump.
        To view partially-correct code enable 'Show inconsistent code' option in preferences
    */
    private static final void parseMenu(android.content.Context r10, android.util.AttributeSet r11, org.xmlpull.v1.XmlPullParser r12, android.view.Menu r13, boolean r14) throws org.xmlpull.v1.XmlPullParserException, java.io.IOException {
        /*
            int r0 = skipToStartMenu(r12)
            r1 = 0
            r2 = r1
            java.lang.String r2 = (java.lang.String) r2
            r2 = 0
            r5 = r1
            r3 = 0
            r4 = 0
        Lc:
            if (r3 != 0) goto L76
            r6 = 1
            if (r0 == r6) goto L6d
            r7 = 2
            java.lang.String r8 = "menu"
            java.lang.String r9 = "parser.name"
            if (r0 == r7) goto L36
            r7 = 3
            if (r0 == r7) goto L1c
            goto L68
        L1c:
            java.lang.String r0 = r12.getName()
            kotlin.jvm.internal.Intrinsics.checkExpressionValueIsNotNull(r0, r9)
            if (r4 == 0) goto L2e
            boolean r7 = kotlin.jvm.internal.Intrinsics.areEqual(r0, r5)
            if (r7 == 0) goto L2e
            r5 = r1
            r4 = 0
            goto L68
        L2e:
            boolean r0 = kotlin.jvm.internal.Intrinsics.areEqual(r8, r0)
            if (r0 == 0) goto L68
            r3 = 1
            goto L68
        L36:
            if (r4 != 0) goto L68
            java.lang.String r0 = r12.getName()
            kotlin.jvm.internal.Intrinsics.checkExpressionValueIsNotNull(r0, r9)
            int r7 = r0.hashCode()
            r9 = 3242771(0x317b13, float:4.54409E-39)
            if (r7 == r9) goto L5a
            r9 = 3347807(0x33155f, float:4.691277E-39)
            if (r7 == r9) goto L4e
            goto L66
        L4e:
            boolean r7 = r0.equals(r8)
            if (r7 == 0) goto L66
            if (r14 == 0) goto L68
            parseMenu(r10, r11, r12, r13, r6)
            goto L68
        L5a:
            java.lang.String r7 = "item"
            boolean r7 = r0.equals(r7)
            if (r7 == 0) goto L66
            parseItem(r10, r11, r13)
            goto L68
        L66:
            r5 = r0
            r4 = 1
        L68:
            int r0 = r12.next()
            goto Lc
        L6d:
            com.mikepenz.iconics.utils.IconicsMenuInflaterUtil r10 = com.mikepenz.iconics.utils.IconicsMenuInflaterUtil.INSTANCE
            java.lang.RuntimeException r10 = r10.getEOD()
            java.lang.Throwable r10 = (java.lang.Throwable) r10
            throw r10
        L76:
            return
        */
        throw new UnsupportedOperationException("Method not decompiled: com.mikepenz.iconics.utils.IconicsMenuInflaterUtil.parseMenu(android.content.Context, android.util.AttributeSet, org.xmlpull.v1.XmlPullParser, android.view.Menu, boolean):void");
    }

    @JvmStatic
    private static final int skipToStartMenu(XmlPullParser xmlPullParser) {
        while (xmlPullParser.getEventType() != 2) {
            if (xmlPullParser.next() == 1) {
                throw INSTANCE.getEOD();
            }
        }
        if (Intrinsics.areEqual(XML_MENU, xmlPullParser.getName())) {
            return xmlPullParser.next();
        }
        throw new RuntimeException("Expected <menu> tag but got " + xmlPullParser.getName());
    }

    @JvmStatic
    private static final void parseItem(Context context, AttributeSet attrs, Menu menu) {
        String strReplace$default;
        String strRemovePrefix;
        MenuItem menuItemFindItem;
        IconicsDrawable iconicsDrawable;
        LinkedHashMap linkedHashMap = new LinkedHashMap();
        int attributeCount = attrs.getAttributeCount();
        for (int i = 0; i < attributeCount; i++) {
            String attributeName = attrs.getAttributeName(i);
            Intrinsics.checkExpressionValueIsNotNull(attributeName, "attrs.getAttributeName(it)");
            String attributeValue = attrs.getAttributeValue(i);
            Intrinsics.checkExpressionValueIsNotNull(attributeValue, "attrs.getAttributeValue(it)");
            linkedHashMap.put(attributeName, attributeValue);
        }
        String str = (String) linkedHashMap.get("id");
        if (str == null || (strReplace$default = StringsKt.replace$default(str, "@", "", false, 4, (Object) null)) == null || (strRemovePrefix = StringsKt.removePrefix(strReplace$default, (CharSequence) "+id/")) == null || (menuItemFindItem = menu.findItem(context.getResources().getIdentifier(strRemovePrefix, "id", context.getPackageName()))) == null || (iconicsDrawable = IconicsAttrsApplier.getIconicsDrawable(context, attrs)) == null) {
            return;
        }
        menuItemFindItem.setIcon(iconicsDrawable);
    }
}
