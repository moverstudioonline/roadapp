package com.application.radriver.models;

/* JADX INFO: loaded from: classes.dex */
public class CurrentState {
    private boolean free;
    private boolean working;

    public CurrentState(boolean z, boolean z2) {
        this.working = z;
        this.free = z2;
    }

    public boolean isWorking() {
        return this.working;
    }

    public boolean isFree() {
        return this.free;
    }
}
