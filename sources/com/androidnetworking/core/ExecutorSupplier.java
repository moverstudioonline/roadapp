package com.androidnetworking.core;

import java.util.concurrent.Executor;

/* JADX INFO: loaded from: classes.dex */
public interface ExecutorSupplier {
    ANExecutor forImmediateNetworkTasks();

    Executor forMainThreadTasks();

    ANExecutor forNetworkTasks();
}
