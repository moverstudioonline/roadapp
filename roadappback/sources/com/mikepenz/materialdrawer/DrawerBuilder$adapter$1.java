package com.mikepenz.materialdrawer;

import com.mikepenz.fastadapter.FastAdapter;
import kotlin.Metadata;
import kotlin.jvm.internal.MutablePropertyReference0;
import kotlin.jvm.internal.Reflection;
import kotlin.reflect.KDeclarationContainer;

/* JADX INFO: compiled from: DrawerBuilder.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, k = 3, mv = {1, 1, 16})
final /* synthetic */ class DrawerBuilder$adapter$1 extends MutablePropertyReference0 {
    DrawerBuilder$adapter$1(DrawerBuilder drawerBuilder) {
        super(drawerBuilder);
    }

    @Override // kotlin.jvm.internal.CallableReference, kotlin.reflect.KCallable
    public String getName() {
        return "_adapter";
    }

    @Override // kotlin.jvm.internal.CallableReference
    public KDeclarationContainer getOwner() {
        return Reflection.getOrCreateKotlinClass(DrawerBuilder.class);
    }

    @Override // kotlin.jvm.internal.CallableReference
    public String getSignature() {
        return "get_adapter$materialdrawer()Lcom/mikepenz/fastadapter/FastAdapter;";
    }

    @Override // kotlin.reflect.KProperty0
    public Object get() {
        return ((DrawerBuilder) this.receiver).get_adapter$materialdrawer();
    }

    @Override // kotlin.reflect.KMutableProperty0
    public void set(Object obj) {
        ((DrawerBuilder) this.receiver).set_adapter$materialdrawer((FastAdapter) obj);
    }
}
