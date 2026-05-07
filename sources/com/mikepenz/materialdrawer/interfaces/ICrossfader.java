package com.mikepenz.materialdrawer.interfaces;

import kotlin.Metadata;

/* JADX INFO: compiled from: ICrossfader.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000\u0018\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0002\n\u0002\u0010\u0002\n\u0000\bf\u0018\u00002\u00020\u0001J\b\u0010\u0005\u001a\u00020\u0006H&R\u0012\u0010\u0002\u001a\u00020\u0003X¦\u0004¢\u0006\u0006\u001a\u0004\b\u0002\u0010\u0004¨\u0006\u0007"}, d2 = {"Lcom/mikepenz/materialdrawer/interfaces/ICrossfader;", "", "isCrossfaded", "", "()Z", "crossfade", "", "materialdrawer"}, k = 1, mv = {1, 1, 16})
public interface ICrossfader {
    void crossfade();

    boolean isCrossfaded();
}
